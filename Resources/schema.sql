-- 文华殿 v1：单机、单论文。只对空数据库执行一次。每个连接须另开 foreign_keys。
PRAGMA foreign_keys = ON;
PRAGMA synchronous = FULL;
BEGIN;
CREATE TABLE workspace(
  id INTEGER PRIMARY KEY CHECK(id=1),
  project_id TEXT NOT NULL UNIQUE,
  rev INTEGER NOT NULL DEFAULT 0 CHECK(rev>=0),
  quiet INTEGER NOT NULL DEFAULT 0 CHECK(quiet IN(0,1)),
  show_progress INTEGER NOT NULL DEFAULT 1 CHECK(show_progress IN(0,1)),
  growth_enabled INTEGER NOT NULL DEFAULT 1 CHECK(growth_enabled IN(0,1)),
  next_step TEXT NOT NULL DEFAULT '' CHECK(length(next_step)<=120)
);
INSERT INTO workspace(id,project_id) VALUES(1,lower(hex(randomblob(16))));
-- 每次继续都新开一段，所有时间均为 UTC 整秒，左闭右开。
CREATE TABLE span(
  id TEXT PRIMARY KEY NOT NULL,
  activity TEXT NOT NULL CHECK(activity IN('read','listen','think','write','check','discuss','other')),
  source TEXT NOT NULL CHECK(source IN('timer','manual')),
  start_s INTEGER NOT NULL,
  end_s INTEGER NOT NULL CHECK(end_s>=start_s),
  state TEXT NOT NULL CHECK(state IN('running','pending','confirmed','void')),
  used_s INTEGER,
  CHECK((state='confirmed' AND used_s IS NOT NULL AND used_s BETWEEN 1 AND end_s-start_s)
     OR (state<>'confirmed' AND used_s IS NULL))
);
CREATE UNIQUE INDEX one_timer ON span(state) WHERE state='running';
CREATE TRIGGER no_overlap_new BEFORE INSERT ON span WHEN NEW.state<>'void' BEGIN
 SELECT RAISE(ABORT,'OVERLAP') WHERE EXISTS(
   SELECT 1 FROM span s WHERE s.state<>'void' AND s.start_s<NEW.end_s AND NEW.start_s<s.end_s);
END;
CREATE TRIGGER no_overlap_edit BEFORE UPDATE OF start_s,end_s,state ON span WHEN NEW.state<>'void' BEGIN
 SELECT RAISE(ABORT,'OVERLAP') WHERE EXISTS(
   SELECT 1 FROM span s WHERE s.id<>OLD.id AND s.state<>'void' AND s.start_s<NEW.end_s AND NEW.start_s<s.end_s);
END;
CREATE VIEW progress AS
 SELECT t AS seconds, CAST(t/1800 AS INTEGER) AS completed, t%1800 AS remainder
 FROM (SELECT coalesce(sum(used_s),0) t FROM span WHERE state='confirmed');
-- 每个半小时一个固定序号。图案由序号决定，发放后不因研究返工撤回。
CREATE TABLE craft(
  n INTEGER PRIMARY KEY CHECK(n>0),
  granted_s INTEGER NOT NULL
);
CREATE TABLE note(
  id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN('Q','R','G')),
  code TEXT NOT NULL CHECK((kind='Q' AND code IN('Q1','Q2','Q3','Q4'))
    OR (kind='R' AND code IN('R1','R2','R3'))
    OR (kind='G' AND code IN('G1','G2','G3'))),
  fact_key TEXT NOT NULL UNIQUE,
  origin TEXT NOT NULL CHECK(origin IN('user','joint','observed')),
  fact TEXT NOT NULL CHECK(length(trim(fact)) BETWEEN 1 AND 100),
  value_text TEXT NOT NULL CHECK(length(trim(value_text)) BETWEEN 1 AND 100),
  status TEXT NOT NULL CHECK(status IN('valid','revisit','superseded')),
  created_s INTEGER NOT NULL, updated_s INTEGER NOT NULL
);
CREATE TABLE question(
  id TEXT PRIMARY KEY NOT NULL,
  body TEXT NOT NULL CHECK(length(trim(body)) BETWEEN 1 AND 120),
  resolved INTEGER NOT NULL DEFAULT 0 CHECK(resolved IN(0,1))
);
-- 物品字典见规格书。陈设只保存当前选择，收起即删该行。
CREATE TABLE display(
  slot TEXT PRIMARY KEY NOT NULL CHECK(slot IN('desk','window','wall','side','screen')),
  item TEXT NOT NULL UNIQUE,
  variant INTEGER NOT NULL DEFAULT 1 CHECK(variant>0)
);
-- 只记录去重所需的技术信息，不能缓存正文或完整响应。
CREATE TABLE receipt(
  op TEXT PRIMARY KEY NOT NULL,
  digest TEXT NOT NULL,
  rev INTEGER NOT NULL UNIQUE,
  committed_s INTEGER NOT NULL
);
PRAGMA user_version=1;
COMMIT;
