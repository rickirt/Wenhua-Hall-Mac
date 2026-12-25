import sys,os,fcntl,threading,queue,json,time,shutil,unicodedata
from pathlib import Path
os.umask(0o077)
sys.path.insert(0,str(Path(__file__).resolve().parent))
from store import Store,uid,check,now,txt
from bridge import root,variants,timer_modes,fields,note_fields
def emit(obj):print(json.dumps(obj,ensure_ascii=False,separators=(',',':')),flush=True)
root.mkdir(mode=0o700,parents=True,exist_ok=True)
lock=(root/'instance').open('a')
try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
except OSError:emit({'duplicate':True});sys.exit()
folder=root/'联动';folder.mkdir(exist_ok=True)
for file in folder.glob('*'):
 if file.suffix in ('.in','.out','.tmp','.part'):file.unlink()
alive=folder/'alive'
db=Store.__new__(Store);fault='';pending=None
try:db.__init__(root)
except Exception as e:fault=str(e)
CHAT_IDLE=600
WORD_INTERVAL=600
next_word=None
chat_span=session=deadline=None
def update(**extra):
 global chat_span,session,deadline,next_word
 if fault:emit(dict(fault=fault,backups=db.copies(),**extra));return
 state=db.read('ui');r=state['running']
 if r and r['id']==chat_span:r['chat_timer']=True
 else:chat_span=session=deadline=None
 if r:
  elapsed=r['elapsed']
  if (next_word is not None and elapsed>=WORD_INTERVAL and db.anchor+elapsed>=next_word
      and elapsed%WORD_INTERVAL<2 and not state['quiet']
      and (deadline is None or time.monotonic()<deadline)):
   extra['study_word']=True
  next_word=db.anchor+(elapsed//WORD_INTERVAL+1)*WORD_INTERVAL
 else:next_word=None
 emit(dict(state=state,**extra))
def expire_chat():
 if deadline is None or time.monotonic()<deadline or fault:return
 r=db.run()
 if r and r['id']==chat_span:
  db.tick(True,until=deadline)
  update(idle_pause=True)
def goal_key(raw):
 # Old clients used object-action-stage. Do not count a changed stage as another goal.
 key=''.join(unicodedata.normalize('NFKC',raw).casefold().split())
 if '|' not in key and key.count('-')>=2:key=key.rsplit('-',2)[0]
 return key

goal_seen=False
def new_notes(notes):
 check(type(notes)==list and len(notes)<=40)
 # One summary per goal. Only an explicit switch can open a second goal.
 summaries=[];continuing=goal_seen
 for n in notes:
  check(type(n)==dict and n.keys()-{'new_goal'}==note_fields.keys())
  check(type(n.get('new_goal',False))==bool)
  check(n['code'] in note_fields['code']['enum'] and n['origin'] in note_fields['origin']['enum'])
  raw=txt(n['fact_key'],95);fact=txt(n['fact']);value=txt(n['value_text'])
  if n.get('new_goal'):continuing=False
  if continuing:continue
  entry=dict(action='record',code=n['code'],origin=n['origin'],fact_key='chat:'+raw,fact=fact,value_text=value)
  if not summaries or n.get('new_goal'):summaries.append(entry)
  elif entry['code'].startswith('R') or summaries[-1]['code'].startswith('Q'):summaries[-1]=entry
 if not summaries:return []
 keys={goal_key(k[5:]) for k, in db.db.execute("select fact_key from note where fact_key like 'chat:%'")}
 actions=[];facts=set()
 for entry in summaries:
  key=goal_key(entry['fact_key'][5:]);fact=entry['fact']
  if key in keys or fact in facts or db.one('select 1 from note where fact=?',fact):continue
  keys.add(key);facts.add(fact);actions.append(entry)
 return actions
def timer(args):
 global chat_span,session,deadline,goal_seen
 mode=args.get('mode')
 check(mode in timer_modes['enum'],'请在需要计时的聊天中明确说「启动文华殿」。')
 r=db.run();actions=[];receipt={}
 if mode=='启动文华殿':
  activity=args.get('activity','discuss')
  check(set(args)<={'mode','activity'} and activity in fields['activity']['enum'])
  if not r:actions.append(dict(action='start',activity=activity))
 elif mode in ('touch','pause'):
  check(set(args)-{'notes'}=={'mode','session'} and r and r['id']==chat_span and args['session']==session,'本次聊天计时已失效，请勿自动重启。')
  if mode=='touch':deadline=time.monotonic()+CHAT_IDLE
  if 'notes' in args:
   # Invalid notes must not block a pause or change confirmed time.
   try:
    entries=new_notes(args['notes'])
    check(len(entries)+(mode=='pause')<=40)
    actions.extend(entries);receipt['saved']=len(entries)
   except ValueError:receipt['notes_error']='题记未保存，请检查类别和字数。'
  if mode=='pause':actions.append(dict(action='pause',span_id=chat_span))
 else:check(set(args)=={'mode'})
 if actions:
  w=db.one('select project_id,rev from workspace')
  result=db.apply(dict(project_id=w['project_id'],expected_rev=w['rev'],op=uid(),actions=actions))
  r=result['running']
  if mode=='启动文华殿':
   goal_seen=False
   chat_span=r['id'];session=uid();deadline=db.anchor+CHAT_IDLE
   receipt['session']=session
  update(reward=result['new_items'])
 if 'saved' in receipt and args['notes']:goal_seen=True
 if mode=='touch':return dict(state='chat',**receipt)
 return dict(changed=bool(actions),state=('chat' if r['id']==chat_span else 'manual') if r else 'stopped',activity=r['activity'] if r else None,**receipt)
def remote(name,args):
 global pending
 check(not fault,'存档不可用。请在本机检查备份。')
 if name=='wenhua_timer':return timer(args)
 if name=='wenhua_read':
  check(args.get('scope')!='ui');return db.read(**args)
 check(args['project_id']==db.read()['project_id'],'PROJECT_CHANGED')
 if name=='wenhua_review':
  check(args['target'] in ('span','note','question','display','backup'))
  update(review=args);return {'opened':True}
 check(name=='wenhua_apply')
 for a in args['actions']:
  check(any(a.get('action') in v['properties']['action']['enum'] and set(v['required'])<=set(a)<=set(v['properties']) for v in variants))
 if any(a.get('action')=='record' and a.get('code','').startswith('G') for a in args['actions']):
  check(db.read()['growth_enabled'],'成长记录已关闭')
  check(len(args['actions'])==1,'成长题记请单独提交')
  check(set(args)=={'op','project_id','expected_rev','actions'},'参数不完整')
  if not db.one('select 1 from receipt where op=?',args['op']):
   check(args['expected_rev']==db.read()['rev'],'STALE')
   check(not pending or pending==args,'已有一条等待确认')
   pending=args;update(growth=args['actions'][0]);return {'committed':False,'pending_confirmation':True}
 result=db.apply(args)
 if not result.get('replay'):update(reward=result['new_items'])
 return result
def local(x):
 global fault,pending
 k=x['cmd']
 if k=='restore':
  check(not getattr(db,'run',None) or fault or not db.run(),'请先暂停')
  db.preview(x['name'],True);fault='';pending=None
 elif fault and k=='preview':update(preview=db.preview(x['name']),name=x['name']);return
 elif fault:raise ValueError(fault)
 elif k=='growth':
  check(pending,'没有待确认题记');a=pending;pending=None
  if x['allow']:
   a['expected_rev']=db.read()['rev'];check(db.read()['project_id']==a['project_id'],'PROJECT_CHANGED')
   result=db.apply(a,True);update(reward=result['new_items']);return
 elif k=='apply':
  result=db.apply(x['request'],True);update(reward=result['new_items'],ok=True);return
 elif k=='sleep':db.tick(True)
 elif k=='export':db.backup('手动-'+str(now())+'.sqlite')
 elif k=='purge':
  name='清理后-'+str(now())+'.sqlite';db.backup(name)
  for file in db.copies():
   if file!=name:(db.bak/file).unlink()
 elif k=='preview':update(preview=db.preview(x['name']),name=x['name']);return
 elif k=='refresh':db.tick()
 elif k=='visit':
  if db.visit():update(login=True)
  return
 elif k=='connected':pass
 update()
q=queue.Queue()
def listen():
 for line in sys.stdin:q.put(line)
 q.put('{"cmd":"quit"}')
threading.Thread(target=listen,daemon=True).start()
update(login=not fault and db.logged_in);last=time.monotonic();beat=0
while True:
 try:
  t=time.monotonic()
  if t-beat>1:
   alive.touch();beat=t
   for req in folder.glob('*.out'):
    if time.time()-req.stat().st_mtime>30:req.unlink(missing_ok=True)
  expire_chat()
  if t-last>=15 or (next_word is not None and t>=next_word):
   last=t
   if not fault and db.run():db.tick();update()
  for req in folder.glob('*.in'):
   try:
    args=json.loads(req.read_text());req.unlink();expire_chat();r=remote(args['name'],args['args'])
   except Exception as e:
    req.unlink(missing_ok=True);r={'error':str(e)}
   tmp=req.with_suffix('.part');tmp.write_text(json.dumps(r));tmp.replace(req.with_suffix('.out'))
  try:cmd=json.loads(q.get(timeout=.26))
  except queue.Empty:continue
  expire_chat()
  if cmd['cmd']=='quit':
   if not fault:db.tick(True)
   break
  local(cmd)
 except Exception as e:
  emit({'error':str(e) or '操作未完成'})
alive.unlink(missing_ok=True)
