import re
import sqlite3 as sql, os, time, json, hashlib, uuid, shutil, datetime as dt
from pathlib import Path
def uid():return uuid.uuid4().hex
def now():return int(time.time())
def check(ok,msg='参数不正确'):
 if not ok:raise ValueError(msg)
def txt(s,n=100):
 check(type(s)==str and 0<len(s.strip())<=n,'请检查内容和字数')
 return s.strip()
def num(x):
 check(type(x)==int and x>=0,'INVALID_TIME')
 return x
def day(t):return dt.datetime.fromtimestamp(t).strftime('%Y-%m-%d')
slots=dict(zip('T1 T2 T3 T4 T5 T6 Q1 Q2 Q3 Q4 R1 R2 R3 G1 G2 G3'.split(),'screen side window wall desk side desk desk desk desk side screen wall window window window'.split()))
def piece(n):return 'T%d/%d'%((n-1)%6+1,(n-1)//6+1)
def today(rows):
 t=now();start=int(dt.datetime.fromtimestamp(t).replace(hour=0,minute=0,second=0,microsecond=0).timestamp())
 return sum(r['used_s']*(r['end_s']-max(start,r['start_s']))//(r['end_s']-r['start_s']) for r in rows if r['used_s'] and r['end_s']>start)
class Store:
 def __init__(self,root):
  self.root=Path(root); self.path=self.root/'wenhua.sqlite';self.bak=self.root/'备份';self.bak.mkdir(exist_ok=True)
  self.marker=self.root/'.created';self.warn=''
  self.open()
 def open(self):
  fresh=not self.path.exists()
  check(not fresh or not (self.marker.exists() or self.copies()),'存档缺失，请从备份恢复')
  self.db=sql.connect(self.path);self.db.execute('pragma trusted_schema=off');self.db.row_factory=sql.Row
  if fresh:self.db.executescript(Path(__file__).with_name('schema.sql').read_text())
  self.db.execute('pragma synchronous=FULL');self.db.execute('pragma secure_delete=ON')
  self.validate(self.db);self.marker.touch()
  if self.db.execute('pragma user_version').fetchone()[0]==1:
   if not fresh:self.backup('官阶更新前-'+uid()+'.sqlite')
   self.db.executescript("""
    BEGIN IMMEDIATE;
    CREATE TABLE visit(local_day TEXT PRIMARY KEY);
    ALTER TABLE note ADD COLUMN award TEXT NOT NULL DEFAULT 'item' CHECK(award IN ('item','xp','both'));
    UPDATE note SET award='both' WHERE fact_key LIKE 'chat:%' AND kind IN ('Q','R');
    PRAGMA user_version=2;
    COMMIT;
   """)
  with self.db:
   if self.run():
    self.db.execute("update span set state=case when end_s>start_s then 'pending' else 'void' end where state='running'")
    self.db.execute('update workspace set rev=rev+1')
    self.warn='上次计时中断，已保留到最后检查点，可补记漏掉的时间。'
  self.logged_in=self.visit()
 def visit(self):
  with self.db:
   return self.db.execute('insert or ignore into visit values(?)',(day(now()),)).rowcount==1
 def validate(self,d):
  version=d.execute('pragma user_version').fetchone()[0]
  check(version in (1,2) and d.execute('pragma integrity_check').fetchone()[0]=='ok','存档版本或完整性异常')
  if version==2:
   d.execute('select local_day from visit limit 1')
   d.execute('select award from note limit 1')
  check(not d.execute("select 1 from sqlite_master where type='trigger' and name not in ('no_overlap_new','no_overlap_edit')").fetchone(),'文件格式错误')
  for table in ('question','note','span'):
   check(all(re.fullmatch('[0-9a-f]{32}',row[0]) for row in d.execute('select id from '+table)),'不支持的记录标识')
  w=d.execute('select project_id,rev from workspace where id=1').fetchone();check(w,'缺少项目信息')
  t=d.execute('select seconds from progress').fetchone()[0]
  for k,i,v in d.execute('select slot,item,variant from display'):
   i=i[1:] if i.startswith('W') else i
   check(slots.get(i)==k,'陈设异常')
   if i[0]=='T':check(d.execute('select 1 from craft where n=?',((v-1)*6+int(i[1]),)).fetchone(),'藏品缺失')
   else:check(d.execute('select 1 from note where code=?'+(" and award!='xp'" if version==2 else ''),(i,)).fetchone(),'题记缺失')
  return dict(project=w[0],seconds=t,count=d.execute('select count(*) from craft').fetchone()[0])
 def copies(self):return sorted([x.name for x in self.bak.glob('*.sqlite')],reverse=True)
 def backup(self,name):
  dest=self.bak/name;tmp=dest.with_suffix('.part')
  tmp.unlink(missing_ok=True);d=sql.connect(tmp)
  try:self.db.backup(d); self.validate(d)
  finally:d.close()
  os.replace(tmp,dest)
 def daily(self):
  name=day(now())+'.sqlite'
  if not (self.bak/name).exists():
   self.backup(name)
   for f in sorted(self.bak.glob('????-??-??.sqlite'),reverse=True)[7:]:f.unlink()
 def run_safe(self):
  try:self.validate(self.db);return True
  except Exception:return False
 def preview(self,name,restore=False):
  check(name in self.copies(),'未找到备份')
  path=self.bak/name
  d=sql.connect(path.as_uri()+'?mode=ro',uri=True)
  try:summary=self.validate(d)
  finally:d.close()
  if not restore:return summary
  try:self.backup('恢复前-'+str(now())+'.sqlite')
  except Exception:
   check(not self.path.exists() or not self.path.stat().st_size or not self.run_safe(),'当前存档备份失败，已停止恢复')
   if self.path.exists():shutil.copyfile(self.path,self.bak/('异常原档-'+uid()+'.bin'))
  self.db.close();tmp=self.path.with_suffix('.tmp');shutil.copyfile(path,tmp)
  d=sql.connect(tmp)
  with d:d.execute('update workspace set project_id=?,rev=rev+1',(uid(),))
  d.close();os.replace(tmp,self.path);self.warn='已恢复，请重新读取项目。';self.open()
 def rows(self,q,*a):return [dict(r) for r in self.db.execute(q,a)]
 def one(self,q,*a):return next(iter(self.rows(q,*a)),None)
 def run(self):return self.one("select * from span where state='running'")
 def tick(self,stop=False,until=None):
  r=self.run()
  if not r:return
  t=r['start_s']+int(time.monotonic()-self.anchor)
  if abs(now()-t)>5:
   t=r['end_s'];stop=True;self.warn='系统时间发生变化，已停在最后检查点。'
  elif until is not None:t=min(t,r['start_s']+int(until-self.anchor))
  with self.db:
   self.db.execute('update span set end_s=?,state=? where id=?',(t,('pending' if t>r['start_s'] else 'void') if stop else 'running',r['id']))
   if stop:self.db.execute('update workspace set rev=rev+1')
 def read(self,scope='resume',cursor=0,include_growth=False,id=None):
  w=self.one('select * from workspace');w.update(self.one('select * from progress'));running=self.run()
  if running:running['elapsed']=int(time.monotonic()-self.anchor)
  w.update(running=running,pending=self.one("select count(*) n from span where state='pending'")['n'],now=now(),local_time=dt.datetime.now().astimezone().isoformat(timespec='seconds'))
  queries={'time':"select * from span where state<>'void'",'notes':"select * from note where 1",'questions':"select * from question where resolved=0",'collection':'select * from craft where 1'}
  if scope in ['ui','resume']:
   w['notes']=self.rows("select * from note where status='valid' and kind!='G' order by updated_s desc,rowid desc limit 2")
   w['open_count']=self.one('select count(*) n from question where resolved=0')['n']; w['questions']=self.rows('select * from question where resolved=0 order by rowid limit 1')
   if scope=='ui':
    for k,q in queries.items():w[k]=self.rows(q+' order by rowid desc')
    w['xp']=sum(n['award']!='item' and n['status']=='valid' for n in w['notes'])
    w['visits']=self.one('select count(*) n from visit')['n']
    w['gold']=w['visits']+w['seconds']//3600
    w.update(display=self.rows('select * from display'),backups=self.copies(),warning=self.warn,today=today(w['time']))
   return w
  check(scope in queries);q=queries[scope];args=[]
  if scope=='notes' and not (include_growth and w['growth_enabled']):q+=" and kind!='G'"
  if scope=='collection':w['display']=self.rows('select * from display' + ('' if include_growth and w['growth_enabled'] else " where item not like 'G%' and item not like 'WG%'"))
  if id:q+=' and '+('n' if scope=='collection' else 'id')+'=?';args.append(id)
  cursor=num(cursor);w['items']=self.rows(q+' order by rowid desc limit 21 offset ?',*args,cursor);w['next_cursor']=cursor+20 if len(w['items'])>20 else None;w['items']=w['items'][:20]
  return w
 def apply(self,p,local=False):
  check(set(p)=={'project_id','op','expected_rev','actions'})
  op=txt(p['op']);acts=p['actions'];check(type(acts)==list and 0<len(acts)<=40)
  dig=hashlib.sha256(json.dumps(p,sort_keys=True).encode()).hexdigest()
  w=self.one('select * from workspace');check(p['project_id']==w['project_id'],'PROJECT_CHANGED')
  old=self.one('select * from receipt where op=?',op)
  if old:
   check(old['digest']==dig,'OP_CONFLICT')
   return dict(committed=True,replay=True,new_items=[],committed_rev=old['rev'],**self.read())
  check(num(p['expected_rev'])==w['rev'],'STALE')
  grants=[];ids=[];t=now();e=self.db.execute
  with self.db:
   e('begin immediate')
   for a in acts:
    k=a['action'];ID=a.get('id');act=a.get('activity')
    if k in ('start','backfill'):check(act in ['listen','read','think','write','check','discuss','other'])
    if k=='start':
     r=self.run()
     if r:ids.append(r['id']);continue
     ID=uid();e("insert into span values(?,?,'timer',?,?,'running',NULL)",(ID,act,t,t));self.anchor=time.monotonic()
    elif k in ('pause','finish','confirm'):
     if k!='confirm':
      r=self.run();check(r and r['id']==a['span_id'],'STALLED_TIMER')
      end=r['start_s']+int(time.monotonic()-self.anchor);check(abs(end-t)<=5,'CHECK_CLOCK')
      pick=[r['id']];e("update span set end_s=?,state='pending' where id=?",(end,pick[0]))
      if k=='pause' or 'deduct_s' not in a:
       if end==r['start_s']:e("update span set state='void' where id=?",(pick[0],))
       ids.extend(pick);continue
     else:pick=a['span_ids']
     check(type(pick)==list and pick and len(set(pick))==len(pick));ded=num(a['deduct_s'])
     spans=[self.one("select * from span where state='pending' and id=?",j) for j in pick];check(all(spans),'ALREADY_SETTLED')
     for r in sorted(spans,key=lambda r:-r['start_s']):
      dur=r['end_s']-r['start_s'];val=max(0,dur-ded);ded=max(0,ded-dur)
      e("update span set state=?,used_s=? where id=?",('confirmed' if val else 'void',val or None,r['id']))
     check(not ded,'INVALID_TIME');ids.extend(pick);continue
    elif k=='backfill':
     l,h,u=[num(a[x]) for x in ('start_s','end_s','used_s')];check(l<h<=t and 0<u<=h-l,'INVALID_TIME')
     r=self.run();check(not r or h<=r['start_s'],'OVERLAP')
     ID=uid();e("insert into span values(?,?,'manual',?,?,'confirmed',?)",(ID,act,l,h,u))
    elif k=='record':
     c=a['code'];check(c in slots and c[0]!='T');key=txt(a['fact_key']);f=txt(a['fact']);v=txt(a['value_text']);origin=a['origin']
     if c[0]=='G':check(local and w['growth_enabled'],'NEED_REVIEW')
     prior=self.one('select * from note where fact_key=? or (fact=? and code=?)',key,f,c)
     if prior:
      check(prior['fact']==f and prior['code']==c and prior['value_text']==v,'NEED_REVIEW')
      ids.append(prior['id']);continue
     award='item' if local else 'xp'
     if award=='item' and not self.one("select 1 from note where code=? and award!='xp'",c):grants.append(c)
     ID=uid();e("insert into note values(?,?,?,?,?,?,?,'valid',?,?,?)",(ID,c[0],c,key,origin,f,v,t,t,award))
    elif k=='revise':
     r=self.one('select * from note where id=?',ID);check(r and (local or r['kind']!='G'),'NEED_REVIEW')
     e('update note set status=?,fact=?,value_text=?,updated_s=? where id=?',(a['status'],txt(a.get('fact',r['fact'])),txt(a.get('value_text',r['value_text'])),t,ID))
    elif k=='bookmark':
     step=a.get('next_step')
     if step is not None:e('update workspace set next_step=?',(txt(step,120) if step else '',))
     for q in a.get('add',[]):
      q=txt(q,120)
      if not self.one('select id from question where resolved=0 and body=?',q):
       ID=uid();e('insert into question values(?,?,0)',(ID,q))
     for j in a.get('resolve',[]):check(e('update question set resolved=1 where id=?',(j,)).rowcount)
    elif k=='quiet':
     check(type(a['enabled'])==bool);e('update workspace set quiet=?',(a['enabled'],))
    elif not local:raise ValueError('本机操作')
    elif k=='adjust':
     u=num(a['used_s']);check(e("update span set state=?,used_s=? where id=? and state in ('pending','confirmed') and end_s-start_s>=?",('confirmed' if u else 'void',u or None,ID,u)).rowcount,'INVALID_TIME')
    elif k=='set':
     check(a['key'] in ('growth_enabled','show_progress'));e('update workspace set '+a['key']+'=?',(int(a['enabled']),))
    elif k=='delete':
     r=self.one('select code,fact from note where id=?',ID);q=self.one('select body from question where id=?',ID);check(q or r)
     e('delete from question where id=?',(ID,));e('delete from note where id=?',(ID,))
     if r and not self.one("select 1 from note where code=? and award!='xp'",r['code']):e('delete from display where item in (?,?)',(r['code'],'W'+r['code']))
     if a.get('clear_step'):e("update workspace set next_step=''")
    elif k=='place':
     slot=a['slot'];c=a.get('item');i=num(a.get('variant',1));check(slot in slots.values())
     if not c:e('delete from display where slot=?',(slot,))
     else:
      item=c
      if c.startswith('W'):
       check(i==1);c=c[1:]
      check(slots.get(c)==slot)
      if c[0]=='T':check(self.one('select 1 from craft where n=?',(i-1)*6+int(c[1])))
      else:check(i==1 and self.one("select 1 from note where code=? and award!='xp'",c))
      e('insert or replace into display values(?,?,?)',(slot,item,i))
    else:raise ValueError('未知操作')
    if ID:ids.append(ID)
   prog=self.one('select * from progress')
   high=self.one('select coalesce(max(n),0) n from craft')['n']
   for n in range(high+1,prog['completed']+1):
    e('insert into craft values(?,?)',(n,t));grants.append(piece(n))
   e('update workspace set rev=rev+1');e('insert into receipt values(?,?,?,?)',(op,dig,w['rev']+1,t))
  try:self.daily()
  except Exception:self.warn='已保存。自动备份失败，请检查磁盘空间。'
  return dict(committed=True,replay=False,ids=ids,new_items=grants,**self.read())
