"""Synthetic legacy, daily gold, corrections and task eligibility."""
import sqlite3,sys,tempfile
from pathlib import Path
root=Path(sys.argv[1]).resolve()
sys.path.insert(0,str(root))
import store
from store import Store,uid
def apply(*actions,local=False):
 w=db.read()
 return db.apply(dict(project_id=w['project_id'],expected_rev=w['rev'],op=uid(),actions=list(actions)),local)
def totals():
 w=db.read('ui')
 return w['xp'],w['visits'],w['gold']
with tempfile.TemporaryDirectory() as folder:
 old=sqlite3.connect(Path(folder)/'wenhua.sqlite')
 old.executescript((root/'schema.sql').read_text())
 old.execute("insert into note values(?,'R','R1','chat:旧任务','joint','示例','示例','valid',1,1)",(uid(),))
 old.execute("insert into display values('side','R1',1)")
 old.commit();old.close()
 store.now=lambda:1700000000
 db=Store(folder)
 assert db.logged_in and not db.visit() and totals()==(1,1,1)
 assert db.read('ui')['display'][0]['item']=='R1'
 backup=db.copies()[0]
 assert db.preview(backup)['seconds']==0
 def fill(n):
  t=store.now()
  return apply(dict(action='backfill',activity='read',start_s=t-n,end_s=t,used_s=n))
 fill(1799)
 db.db.close();db=Store(folder)
 assert not db.logged_in and totals()==(1,1,1)
 store.now=lambda:1700086400
 assert db.visit() and not db.visit() and totals()==(1,2,2)
 sid=fill(1801)['ids'][0]
 assert totals()==(1,2,3)
 for n,g in [(1800,2),(1801,3)]:
  apply(dict(action='adjust',id=sid,used_s=n),local=True)
  assert totals()==(1,2,g)
 task=dict(action='record',code='Q2',fact_key='chat:验收',origin='joint',fact='验收',value_text='完成')
 result=apply(task);assert not result['new_items'] and totals()==(2,2,3)
 apply(task);assert totals()==(2,2,3)
 for c in ['Q2','WQ2']:
  try:apply(dict(action='place',item=c,slot='desk'),local=True)
  except ValueError:pass
  else:raise AssertionError('Task unlocked art')
 nid=result['ids'][0]
 for status,xp in [('valid',2),('superseded',1),('valid',2)]:
  apply(dict(action='revise',id=nid,status=status,fact='修订'),local=True)
  assert totals()==(xp,2,3)
 db.backup('two.sqlite')
 apply(dict(action='delete',id=nid),local=True)
 assert totals()==(1,2,3)
 db.preview('two.sqlite',True);assert totals()==(2,2,3)
 db.preview(backup,True);assert totals()==(1,1,1)
 db.db.close()
print('Legacy migration, visit, gold, adjustments, XP, locked art, two restore formats OK')
