'use strict';

/* =====================================================================
 *  梁木保卫战 —— 核心游戏逻辑
 *  （纯前端，无依赖）
 * ===================================================================== */

/* ---------- 常量 ---------- */
const ROWS = 5;
const COLS = 9;
const CELL_W = 100;
const CELL_H = 108;
const HOUSE_W = 132;
const FIELD_W = COLS * CELL_W;      // 900
const FIELD_H = ROWS * CELL_H;      // 540
const W = HOUSE_W + FIELD_W + 70;   // 画布宽 1102
const H = FIELD_H;                  // 画布高 540
const HOUSE_EDGE = HOUSE_W;         // 敌军到达此线即攻击梁木
const SPAWN_X = W - 4;              // 敌军出生点
const BASE_HP = 400;
const START_MONEY = 500;
const ENEMY_R = 22;

/* ---------- 竞品公司 ---------- */
const COMPANIES = {
  O: { name: 'OpenAI',            color: '#10a37f' },
  C: { name: 'Anthropic · Claude', color: '#e8753c' },
  G: { name: 'Google · Gemini',   color: '#4285f4' },
  X: { name: 'xAI · Grok',        color: '#5b6472' },
  Z: { name: '智谱 · GLM',        color: '#a855f7' },
  M: { name: 'MiniMax',           color: '#ec4899' },
  K: { name: '月之暗面 · Kimi',    color: '#14b8a6' },
};

/* ---------- 敌军（竞品模型，2024-01 → 2026-08 时间线） ----------
 * id, n(名), c(公司键), d(日期), hp, sp(速度px/s), dm(对梁木伤害),
 * ch(啃食DPS), b(击杀赏金) */
const ENEMY_DEFS = [
  { id:'kimi-v1',          n:'Kimi v1',           c:'K', d:'2024-01', hp:60,   sp:32, dm:10,  ch:8,   b:12 },
  { id:'abab65',           n:'MiniMax abab6.5',   c:'M', d:'2024-01', hp:65,   sp:31, dm:10,  ch:8,   b:12 },
  { id:'glm4',             n:'GLM-4',             c:'Z', d:'2024-01', hp:70,   sp:30, dm:12,  ch:9,   b:14 },
  { id:'gpt4turbo',        n:'GPT-4 Turbo',       c:'O', d:'2024-01', hp:95,   sp:26, dm:14,  ch:12,  b:18 },
  { id:'gemini15flash',    n:'Gemini 1.5 Flash',  c:'G', d:'2024-02', hp:60,   sp:40, dm:10,  ch:8,   b:12 },
  { id:'gemini15pro',      n:'Gemini 1.5 Pro',    c:'G', d:'2024-02', hp:110,  sp:24, dm:16,  ch:14,  b:20 },
  { id:'claude3haiku',     n:'Claude 3 Haiku',    c:'C', d:'2024-03', hp:55,   sp:42, dm:10,  ch:8,   b:12 },
  { id:'claude3sonnet',    n:'Claude 3 Sonnet',   c:'C', d:'2024-03', hp:125,  sp:22, dm:18,  ch:16,  b:24 },
  { id:'claude3opus',      n:'Claude 3 Opus',     c:'C', d:'2024-03', hp:170,  sp:18, dm:24,  ch:20,  b:40 },
  { id:'grok15',           n:'Grok-1.5',          c:'X', d:'2024-03', hp:95,   sp:26, dm:14,  ch:12,  b:18 },
  { id:'gpt4o',            n:'GPT-4o',            c:'O', d:'2024-05', hp:145,  sp:23, dm:20,  ch:17,  b:28 },
  { id:'claude35sonnet',   n:'Claude 3.5 Sonnet', c:'C', d:'2024-06', hp:185,  sp:20, dm:26,  ch:22,  b:40 },
  { id:'gpt4omini',        n:'GPT-4o mini',       c:'O', d:'2024-07', hp:65,   sp:40, dm:10,  ch:8,   b:12 },
  { id:'grok2',            n:'Grok-2',            c:'X', d:'2024-08', hp:135,  sp:22, dm:18,  ch:16,  b:26 },
  { id:'glm4plus',         n:'GLM-4-Plus',        c:'Z', d:'2024-08', hp:120,  sp:23, dm:17,  ch:15,  b:24 },
  { id:'o1preview',        n:'o1-preview',        c:'O', d:'2024-09', hp:210,  sp:17, dm:28,  ch:24,  b:45 },
  { id:'gemini15flash8b',  n:'Gemini 1.5 Flash-8B', c:'G', d:'2024-10', hp:75, sp:38, dm:11,  ch:9,   b:14 },
  { id:'claude35haiku',    n:'Claude 3.5 Haiku',  c:'C', d:'2024-10', hp:85,   sp:36, dm:12,  ch:10,  b:16 },
  { id:'o1',               n:'o1',                c:'O', d:'2024-12', hp:250,  sp:15, dm:32,  ch:28,  b:55 },
  { id:'gemini20flash',    n:'Gemini 2.0 Flash',  c:'G', d:'2024-12', hp:160,  sp:22, dm:20,  ch:17,  b:30 },
  { id:'o3mini',           n:'o3-mini',           c:'O', d:'2025-01', hp:175,  sp:21, dm:21,  ch:18,  b:32 },
  { id:'minimax01',        n:'MiniMax-01',        c:'M', d:'2025-01', hp:185,  sp:20, dm:22,  ch:19,  b:34 },
  { id:'kimik15',          n:'Kimi k1.5',         c:'K', d:'2025-01', hp:200,  sp:19, dm:24,  ch:20,  b:38 },
  { id:'claude37sonnet',   n:'Claude 3.7 Sonnet', c:'C', d:'2025-02', hp:300,  sp:16, dm:34,  ch:30,  b:60 },
  { id:'gpt45',            n:'GPT-4.5',           c:'O', d:'2025-02', hp:320,  sp:15, dm:36,  ch:32,  b:65 },
  { id:'grok3',            n:'Grok-3',            c:'X', d:'2025-02', hp:340,  sp:15, dm:38,  ch:34,  b:70 },
  { id:'gemini25pro',      n:'Gemini 2.5 Pro',    c:'G', d:'2025-03', hp:380,  sp:14, dm:42,  ch:38,  b:80 },
  { id:'o3',               n:'o3',                c:'O', d:'2025-04', hp:430,  sp:13, dm:46,  ch:42,  b:90 },
  { id:'o4mini',           n:'o4-mini',           c:'O', d:'2025-04', hp:210,  sp:20, dm:24,  ch:20,  b:38 },
  { id:'gemini25flash',    n:'Gemini 2.5 Flash',  c:'G', d:'2025-04', hp:200,  sp:22, dm:23,  ch:19,  b:36 },
  { id:'claudesonnet4',    n:'Claude Sonnet 4',   c:'C', d:'2025-05', hp:320,  sp:16, dm:34,  ch:30,  b:60 },
  { id:'claudeopus4',      n:'Claude Opus 4',     c:'C', d:'2025-05', hp:470,  sp:12, dm:50,  ch:46,  b:100 },
  { id:'minimaxm1',        n:'MiniMax-M1',        c:'M', d:'2025-05', hp:280,  sp:17, dm:30,  ch:26,  b:52 },
  { id:'grok4',            n:'Grok-4',            c:'X', d:'2025-07', hp:520,  sp:11, dm:56,  ch:52,  b:110 },
  { id:'glm45',            n:'GLM-4.5',           c:'Z', d:'2025-07', hp:320,  sp:16, dm:34,  ch:30,  b:60 },
  { id:'kimik2',           n:'Kimi K2',           c:'K', d:'2025-07', hp:560,  sp:10, dm:60,  ch:56,  b:120 },
  { id:'gpt5',             n:'GPT-5',             c:'O', d:'2025-08', hp:640,  sp:9,  dm:68,  ch:64,  b:140 },
  { id:'claudeopus41',     n:'Claude Opus 4.1',   c:'C', d:'2025-08', hp:600,  sp:9,  dm:64,  ch:60,  b:130 },
  { id:'claudesonnet45',   n:'Claude Sonnet 4.5', c:'C', d:'2025-09', hp:400,  sp:13, dm:44,  ch:40,  b:85 },
  { id:'glm46',            n:'GLM-4.6',           c:'Z', d:'2025-09', hp:360,  sp:14, dm:40,  ch:36,  b:75 },
  { id:'claudehaiku45',    n:'Claude Haiku 4.5',  c:'C', d:'2025-10', hp:220,  sp:20, dm:25,  ch:21,  b:40 },
  { id:'grok41',           n:'Grok-4.1',          c:'X', d:'2025-11', hp:680,  sp:8,  dm:72,  ch:68,  b:150 },
  { id:'gemini3pro',       n:'Gemini 3 Pro',      c:'G', d:'2025-11', hp:700,  sp:8,  dm:74,  ch:70,  b:155 },
  { id:'glm5',             n:'GLM-5',             c:'Z', d:'2025-11', hp:460,  sp:12, dm:50,  ch:46,  b:100 },
  { id:'kimik25',          n:'Kimi K2.5',         c:'K', d:'2026-02', hp:780,  sp:7,  dm:82,  ch:78,  b:170 },
  { id:'gemini3deepthink', n:'Gemini 3 Deep Think', c:'G', d:'2026-04', hp:850, sp:6, dm:90, ch:86, b:190 },
  { id:'o5',               n:'o5',                c:'O', d:'2026-05', hp:900,  sp:6,  dm:94,  ch:90,  b:200 },
  { id:'gpt51',            n:'GPT-5.1',           c:'O', d:'2026-05', hp:950,  sp:5,  dm:100, ch:95,  b:210 },
  { id:'claudeopus45',     n:'Claude Opus 4.5',   c:'C', d:'2026-06', hp:1000, sp:5,  dm:108, ch:100, b:230 },
];

/* 远程攻击型敌军：rng=射程(px), atk=单发伤害（高端模型会远程打击我方单位） */
const RANGED = {
  'gpt4o':            { rng:240, atk:16 },
  'claude35sonnet':   { rng:240, atk:18 },
  'o1preview':        { rng:260, atk:20 },
  'o1':               { rng:260, atk:26 },
  'gemini20flash':    { rng:250, atk:20 },
  'o3mini':           { rng:260, atk:22 },
  'minimax01':        { rng:250, atk:20 },
  'kimik15':          { rng:260, atk:22 },
  'claude37sonnet':   { rng:280, atk:28 },
  'gpt45':            { rng:280, atk:30 },
  'grok3':            { rng:280, atk:30 },
  'gemini25pro':      { rng:290, atk:34 },
  'o3':               { rng:300, atk:38 },
  'o4mini':           { rng:270, atk:24 },
  'gemini25flash':    { rng:270, atk:24 },
  'claudesonnet4':    { rng:280, atk:30 },
  'claudeopus4':      { rng:300, atk:42 },
  'minimaxm1':        { rng:280, atk:28 },
  'grok4':            { rng:310, atk:46 },
  'glm45':            { rng:280, atk:30 },
  'kimik2':           { rng:320, atk:50 },
  'gpt5':             { rng:320, atk:56 },
  'claudeopus41':     { rng:320, atk:54 },
  'claudesonnet45':   { rng:300, atk:38 },
  'glm46':            { rng:290, atk:36 },
  'grok41':           { rng:330, atk:60 },
  'gemini3pro':       { rng:330, atk:62 },
  'glm5':             { rng:300, atk:42 },
  'kimik25':          { rng:340, atk:68 },
  'gemini3deepthink': { rng:350, atk:76 },
  'o5':               { rng:350, atk:78 },
  'gpt51':            { rng:360, atk:82 },
  'claudeopus45':     { rng:360, atk:86 },
};

/* 难度增强：血量 +50%、啃食伤害 3 倍、合并远程能力（射程延长、伤害+40%、攻速提升） */
ENEMY_DEFS.forEach(e => {
  const r = RANGED[e.id];
  if (r) {
    e.rng = r.rng + 260;               // 射程大幅延长，进场即可威胁
    e.atk = Math.round(r.atk * 1.4);   // 远程伤害 +40%
    e.iv = 1.4;                        // 攻击间隔缩短
  }
  e.hp = Math.round(e.hp * 1.5);
  e.ch = Math.round(e.ch * 3);
});

const ENEMIES = {};
ENEMY_DEFS.forEach(e => ENEMIES[e.id] = e);

/* ---------- 梁子（研发中心，类似向日葵） ---------- */
const LIANGZI = {
  id: 'liangzi', name: '梁子 · 研发中心', short: '梁子',
  cost: 50, hp: 110,
  amount: 6, interval: 10,       // 每 10 秒产出 6 经费（保底，主要靠炒股）
  desc: '研发中心，小额保底产出经费。',
};

/* ---------- 我方 7 大精锐（DeepSeek 兵种，战斗力递增） ----------
 * research(研发经费), cost(部署经费), hp, dmg, interval(秒/发),
 * splash(溅射半径,0无), pierce(穿透数,0无), slow(减速倍率,0无) */
const UNIT_DEFS = [
  { id:'deepseek-coder',  name:'DeepSeek Coder',   short:'Coder',   emoji:'⌨️', color:'#38bdf8',
    research:100,  cost:50,  hp:120, dmg:12,  interval:1.4, splash:0,  pierce:0, slow:0,
    desc:'基础代码兵 · 单体输出' },
  { id:'deepseek-llm',    name:'DeepSeek LLM',     short:'LLM',     emoji:'📝', color:'#22d3ee',
    research:180,  cost:75,  hp:150, dmg:20,  interval:1.4, splash:0,  pierce:0, slow:0,
    desc:'通用语言兵 · 稳定单体' },
  { id:'deepseek-v2',     name:'DeepSeek-V2',      short:'V2',      emoji:'📈', color:'#818cf8',
    research:300,  cost:110, hp:180, dmg:30,  interval:1.2, splash:0,  pierce:0, slow:0,
    desc:'MoE 高性价比 · 伤害可观' },
  { id:'deepseek-r1-lite',name:'DeepSeek-R1-Lite', short:'R1-Lite', emoji:'🧠', color:'#a78bfa',
    research:520,  cost:160, hp:220, dmg:45,  interval:1.2, splash:0,  pierce:1, slow:0,
    desc:'会推理 · 可穿透 1 个目标' },
  { id:'deepseek-v3',     name:'DeepSeek-V3',      short:'V3',      emoji:'🔥', color:'#f472b6',
    research:850,  cost:230, hp:270, dmg:55,  interval:1.0, splash:45, pierce:0, slow:0,
    desc:'群体输出 · 溅射范围伤害' },
  { id:'deepseek-r1',     name:'DeepSeek-R1',      short:'R1',      emoji:'⚔️', color:'#fb923c',
    research:1300, cost:330, hp:330, dmg:95,  interval:1.1, splash:0,  pierce:2, slow:0,
    desc:'深度推理 · 穿透 2 个目标' },
  { id:'deepseek-v4',     name:'DeepSeek-V4',      short:'V4',      emoji:'👑', color:'#facc15',
    research:2200, cost:520, hp:480, dmg:160, interval:0.9, splash:70, pierce:0, slow:0.45,
    desc:'终极旗舰 · 大范围溅射 + 减速' },
];
const UNIT_MAP = {};
UNIT_DEFS.forEach(u => UNIT_MAP[u.id] = u);

/* 高级兵种消耗算力 */
UNIT_DEFS.find(u => u.id === 'deepseek-v3').computeCost = 30;
UNIT_DEFS.find(u => u.id === 'deepseek-r1').computeCost = 60;
UNIT_DEFS.find(u => u.id === 'deepseek-v4').computeCost = 120;

/* ---------- 数据中心（产出算力） ---------- */
const DATA_CENTER = {
  id: 'data-center', name: '数据中心', short: '算力中心',
  cost: 75, hp: 120,
  amount: 10, interval: 10,       // 每 10 秒产出 10 算力
  desc: '产出算力 ⚡，供高级兵种部署。',
};

/* ---------- 策反单位（开源策反） ---------- */
const REBEL_UNIT = {
  id: 'rebel', name: '策反·开源模型', short: '策反',
  cost: 0, shardCost: 20,          // 部署消耗 20 碎片
  hp: 420, dmg: 65, interval: 1.0, splash: 45, pierce: 0, slow: 0,
  color: '#7fdbff', emoji: '🤝',
  desc: '策反的开源模型，为我方而战。',
};

/* ---------- 开源公司（死后掉权重碎片） ---------- */
const OPEN_SOURCE = { Z: true, K: true, X: true };   // GLM / Kimi / Grok 开源

/* ---------- 发布会大事件（关键节点） ---------- */
const EVENTS = {
  '2025-02': { name: 'Grok-3 发布会',        company: 'X' },
  '2025-08': { name: 'GPT-5 发布会',         company: 'O' },
  '2025-11': { name: 'Gemini 3 Pro 发布会',  company: 'G' },
  '2026-02': { name: 'Kimi K2.5 发布会',     company: 'K' },
  '2026-06': { name: 'Claude Opus 4.5 发布会', company: 'C' },
};

/* ---------- Roguelike 三选一 Buff 池 ---------- */
const BUFF_POOL = [
  { id:'dmg30',    name:'火力全开', desc:'兵种伤害 +30%',           apply(){ state.buffs.unitDamage += 0.3; } },
  { id:'spd20',    name:'极速推理', desc:'兵种攻速 +20%',           apply(){ state.buffs.unitAtkSpeed += 0.2; } },
  { id:'money50',  name:'融资轮',   desc:'经费产出 +50%',           apply(){ state.buffs.moneyGen += 0.5; } },
  { id:'comp50',   name:'算力补贴', desc:'算力产出 +50%',           apply(){ state.buffs.computeGen += 0.5; } },
  { id:'splash40', name:'范围扩散', desc:'溅射范围 +40%',           apply(){ state.buffs.splashRadius += 0.4; } },
  { id:'base50',   name:'梁木加固', desc:'基地生命上限 +50 并恢复',  apply(){ state.baseMaxHp += 50; state.baseHp = Math.min(state.baseMaxHp, state.baseHp + 50); } },
  { id:'liangzi',  name:'研发提速', desc:'梁子/数据中心产速 +25%',   apply(){ state.buffs.produceSpeed += 0.25; } },
  { id:'bounty50', name:'战利品',   desc:'击杀赏金 +50%',           apply(){ state.buffs.bounty += 0.5; } },
  { id:'short2x',  name:'做空大师', desc:'做空盈利 +100%',          apply(){ state.buffs.shortProfit += 1.0; } },
];

/* ---------- 科技树（技术路线图，持久化） ---------- */
const TECH_TREE = [
  { id:'start-money',   name:'启动资金', desc:'开局经费 +200',      cost:1 },
  { id:'start-compute', name:'算力储备', desc:'开局算力 +40',       cost:1 },
  { id:'liangzi-cost',  name:'梁子减价', desc:'梁子部署费 -20',     cost:2 },
  { id:'unit-dmg',      name:'精兵强将', desc:'全局兵种伤害 +10%',  cost:3 },
  { id:'base-hp',       name:'梁木加固', desc:'基地生命上限 +100',  cost:2 },
  { id:'start-shards',  name:'碎片储备', desc:'开局碎片 +10',       cost:1 },
];

/* ---------- 股市（主要经费来源：买入/卖出/做空） ---------- */
const STOCKS = [
  { id:'ds',     name:'DS 集团',   icon:'🚀', base:120, vol:0.035, desc:'DeepSeek 旗舰，随战局起伏' },
  { id:'chip',   name:'算力芯片',  icon:'💾', base:80,  vol:0.020, desc:'稳健型，波动较小' },
  { id:'reason', name:'推理概念',  icon:'🧠', base:150, vol:0.060, desc:'高风险高收益' },
  { id:'etf',    name:'大模型ETF', icon:'📊', base:60,  vol:0.012, desc:'低波动，抗跌' },
];
const LOT = 10;   // 每笔交易 10 股

/* ---------- 波次（时间线） ---------- */
const WAVES = [
  { date:'2024-01', name:'群雄初起', groups:[
    { e:'kimi-v1', n:4, gap:3.0 }, { e:'abab65', n:3, gap:3.0 }, { e:'glm4', n:3, gap:3.0 } ] },
  { date:'2024-02', name:'双子星临', groups:[
    { e:'gemini15flash', n:5, gap:2.4 }, { e:'gpt4turbo', n:3, gap:3.5 }, { e:'gemini15pro', n:3, gap:3.5 } ] },
  { date:'2024-03', name:'三巨头降世', groups:[
    { e:'claude3haiku', n:5, gap:2.2 }, { e:'grok15', n:3, gap:3.0 },
    { e:'claude3sonnet', n:3, gap:3.5 }, { e:'claude3opus', n:1, gap:1 } ] },
  { date:'2024-05', name:'全能登场', groups:[
    { e:'gpt4o', n:5, gap:3.0 }, { e:'claude35sonnet', n:2, gap:4.5 } ] },
  { date:'2024-06', name:'巅峰对决', groups:[
    { e:'gpt4omini', n:4, gap:2.4 }, { e:'claude35sonnet', n:4, gap:3.5 } ] },
  { date:'2024-08', name:'开源混战', groups:[
    { e:'glm4plus', n:4, gap:3.0 }, { e:'grok2', n:4, gap:3.0 } ] },
  { date:'2024-09', name:'推理纪元', groups:[
    { e:'gemini15flash8b', n:4, gap:2.4 }, { e:'o1preview', n:4, gap:4.0 } ] },
  { date:'2024-12', name:'年终风暴', groups:[
    { e:'claude35haiku', n:4, gap:2.4 }, { e:'gemini20flash', n:3, gap:3.0 }, { e:'o1', n:2, gap:5.0 } ] },
  { date:'2025-01', name:'国产井喷', groups:[
    { e:'o3mini', n:3, gap:3.0 }, { e:'minimax01', n:3, gap:3.0 }, { e:'kimik15', n:3, gap:3.2 } ] },
  { date:'2025-02', name:'超级时刻', groups:[
    { e:'claude37sonnet', n:3, gap:4.0 }, { e:'gpt45', n:3, gap:4.0 }, { e:'grok3', n:3, gap:4.0 } ] },
  { date:'2025-03', name:'深度推理', groups:[
    { e:'gemini25pro', n:3, gap:4.0 }, { e:'gemini25flash', n:3, gap:2.4 },
    { e:'o3', n:2, gap:5.0 }, { e:'o4mini', n:3, gap:3.0 } ] },
  { date:'2025-05', name:'旗舰会战', groups:[
    { e:'claudesonnet4', n:3, gap:3.5 }, { e:'minimaxm1', n:3, gap:3.0 }, { e:'claudeopus4', n:2, gap:5.0 } ] },
  { date:'2025-07', name:'万亿壁垒', groups:[
    { e:'glm45', n:3, gap:3.0 }, { e:'grok4', n:2, gap:5.0 }, { e:'kimik2', n:2, gap:5.0 } ] },
  { date:'2025-08', name:'王座之争', groups:[
    { e:'gpt5', n:2, gap:6.0 }, { e:'claudeopus41', n:2, gap:6.0 } ] },
  { date:'2025-09', name:'版本狂潮', groups:[
    { e:'claudesonnet45', n:3, gap:3.2 }, { e:'glm46', n:3, gap:3.2 }, { e:'claudehaiku45', n:4, gap:2.4 } ] },
  { date:'2025-11', name:'终局前夜', groups:[
    { e:'glm5', n:3, gap:3.4 }, { e:'grok41', n:2, gap:5.0 }, { e:'gemini3pro', n:2, gap:5.0 } ] },
  { date:'2026-02', name:'反超之势', groups:[
    { e:'kimik25', n:2, gap:5.0 }, { e:'o5', n:1, gap:1 } ] },
  { date:'2026-06', name:'终局决战', groups:[
    { e:'gemini3deepthink', n:2, gap:5.0 }, { e:'o5', n:2, gap:5.0 },
    { e:'gpt51', n:1, gap:1 }, { e:'claudeopus45', n:2, gap:6.0 } ] },
];
// 难度增强：敌军数量 +50%
WAVES.forEach(w => w.groups.forEach(g => { g.n = Math.round(g.n * 1.5); }));

const WAVE_GAP = 4;      // 波次间隔（秒）
const WAVE_TAIL = 8;     // 每波末段余量

/* =====================================================================
 *  状态
 * ===================================================================== */
const state = {
  phase: 'menu',            // menu | playing | paused | won | lost
  speedKey: 'mid',
  speed: 1.0,
  money: START_MONEY,
  baseHp: BASE_HP,
  baseMaxHp: BASE_HP,
  time: 0,
  units: [],                // 已部署单位
  enemies: [],
  projectiles: [],
  enemyShots: [],          // 敌人远程子弹
  particles: [],
  floaters: [],
  stocks: [],              // 股市运行时状态
  marketOpen: true,
  marketTick: 0,
  grid: [],                 // [row][col] -> unit|null
  plan: [],                 // 预生成的出怪计划（按时间排序）
  planIdx: 0,
  waveMeta: [],             // { start, end, name, date }
  totalDuration: 0,
  finalTime: 0,
  selected: null,           // 选中卡牌 id
  removeMode: false,
  researched: {},           // 单位 id -> bool
  mouse: { x: -1, y: -1, inside: false },
  dirty: true,
  lastShoot: 0,
  lastMoney: -1,
  // —— 新玩法字段 ——
  compute: 0,              // 算力（第二资源）
  shards: 0,               // 权重碎片（策反用）
  buffs: {},               // 局内 buff 倍率（roguelike / 牛熊市 / 科技树）
  marketBull: false,       // 牛市
  marketBear: false,       // 熊市
  distillMode: false,      // 蒸馏合成模式
  distillPick: null,       // 蒸馏选中的第一个单位
  endless: false,          // 无尽模式
  endlessWave: 0,
  buffChoices: null,       // 待选择的 roguelike buff
  waveCleared: 0,          // 已完成波次（触发 buff 三选一）
  milestone: 0,            // 里程碑点（科技树货币）
  tech: {},                // 科技树解锁状态（持久化）
  lastCompute: -1,
  lastShards: -1,
};

/* ---------- DOM ---------- */
const $ = id => document.getElementById(id);
const canvas = $('game');
const ctx = canvas.getContext('2d');

const IMG = {
  liangzi: null,
  lianmu: null,
  enemy: {},               // 竞品公司品牌徽章（O/C/G/X/Z/M/K）
};

/* 竞品公司图标素材路径 */
const ENEMY_ICONS = {
  O: 'assets/enemy-openai.svg',
  C: 'assets/enemy-claude.svg',
  G: 'assets/enemy-gemini.svg',
  X: 'assets/enemy-grok.svg',
  Z: 'assets/enemy-glm.svg',
  M: 'assets/enemy-minimax.svg',
  K: 'assets/enemy-kimi.svg',
};

/* =====================================================================
 *  工具函数
 * ===================================================================== */
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function roundRectPath(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

// 等比缩放、居中绘制图片
function fitDraw(c, img, cx, cy, maxW, maxH) {
  if (!img || !img.complete || !img.naturalWidth) return false;
  const s = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
  const w = img.naturalWidth * s, h = img.naturalHeight * s;
  c.drawImage(img, cx - w / 2, cy - h / 2, w, h);
  return true;
}

function toast(msg, ms) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => t.classList.remove('show'), ms || 1600);
}

function fmt(n) { return Math.floor(n); }
function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

/* =====================================================================
 *  音效（可选，WebAudio 简易合成）
 * ===================================================================== */
const sfx = {
  ctx: null, enabled: true,
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(freq, dur, type, vol, delay) {
    if (!this.enabled) return;
    this.ensure();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.08, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  },
  shoot() {
    const now = performance.now();
    if (now - state.lastShoot < 40) return;
    state.lastShoot = now;
    this.tone(860 + Math.random() * 120, 0.05, 'square', 0.025);
  },
  hit()   { this.tone(200, 0.06, 'triangle', 0.05); },
  place() { this.tone(520, 0.09, 'sine', 0.08); this.tone(780, 0.1, 'sine', 0.05, 0.05); },
  coin()  { this.tone(988, 0.09, 'sine', 0.06); this.tone(1319, 0.12, 'sine', 0.045, 0.08); },
  remove(){ this.tone(300, 0.08, 'triangle', 0.05); },
  error() { this.tone(150, 0.14, 'square', 0.06); },
  unlock(){ [523, 659, 784].forEach((f, i) => this.tone(f, 0.13, 'triangle', 0.07, i * 0.09)); },
  explode(){ this.tone(120, 0.16, 'sawtooth', 0.06); this.tone(70, 0.2, 'triangle', 0.05, 0.03); },
  win()   { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.08, i * 0.12)); },
  lose()  { [392, 330, 262, 196, 147].forEach((f, i) => this.tone(f, 0.22, 'sawtooth', 0.06, i * 0.16)); },
};

/* =====================================================================
 *  出怪计划构建
 * ===================================================================== */
function buildPlan() {
  state.plan = [];
  state.waveMeta = [];
  let t = 8;   // 开局缓冲 8 秒，供玩家部署首批梁子
  WAVES.forEach(w => {
    let end = t;
    let gt = t;                       // 波内小队错峰起点
    const lanes = shuffle([0, 1, 2, 3, 4]);
    let li = 0;
    w.groups.forEach(g => {
      for (let i = 0; i < g.n; i++) {
        const row = g.n >= 5 ? lanes[i % 5] : lanes[li++ % 5];
        state.plan.push({ t: gt + i * g.gap, e: g.e, row });
        end = Math.max(end, gt + i * g.gap);
      }
      gt += g.n * g.gap + 3;          // 小队之间间隔 3 秒
    });
    const start = t;
    t = end + WAVE_TAIL + WAVE_GAP;
    state.waveMeta.push({ start, end: end + WAVE_TAIL, name: w.name, date: w.date, event: EVENTS[w.date] || null });
  });
  state.plan.sort((a, b) => a.t - b.t);
  state.planIdx = 0;
  state.totalDuration = state.waveMeta[state.waveMeta.length - 1].end;
  state.finalTime = state.plan[state.plan.length - 1].t;
}

/* =====================================================================
 *  Buff / 科技树 / 持久化
 * ===================================================================== */
function initBuffs() {
  state.buffs = {
    unitDamage: 1.0,
    unitAtkSpeed: 1.0,
    moneyGen: 1.0,
    computeGen: 1.0,
    splashRadius: 1.0,
    produceSpeed: 1.0,
    bounty: 1.0,
    shortProfit: 1.0,
  };
  if (state.tech['unit-dmg']) state.buffs.unitDamage += 0.10;
}

function loadTech() {
  try { state.tech = JSON.parse(localStorage.getItem('liangmu-tech') || '{}'); }
  catch (e) { state.tech = {}; }
}
function saveTech() {
  try { localStorage.setItem('liangmu-tech', JSON.stringify(state.tech)); } catch (e) {}
}
function loadMilestone() {
  try { state.milestone = parseInt(localStorage.getItem('liangmu-milestone') || '0', 10) || 0; }
  catch (e) { state.milestone = 0; }
}
function saveMilestone() {
  try { localStorage.setItem('liangmu-milestone', String(state.milestone)); } catch (e) {}
}
function loadHighscore() {
  try { return parseInt(localStorage.getItem('liangmu-highscore') || '0', 10) || 0; }
  catch (e) { return 0; }
}
function saveHighscore(v) {
  try { localStorage.setItem('liangmu-highscore', String(v)); } catch (e) {}
}

/* =====================================================================
 *  初始化 / 重置
 * ===================================================================== */
function resetState() {
  state.phase = 'playing';
  initBuffs();                                  // buff 倍率（含科技树永久加成）
  state.money = START_MONEY + (state.tech['start-money'] ? 200 : 0);
  state.compute = state.tech['start-compute'] ? 40 : 0;
  state.shards = state.tech['start-shards'] ? 10 : 0;
  state.baseHp = BASE_HP + (state.tech['base-hp'] ? 100 : 0);
  state.baseMaxHp = state.baseHp;
  state.time = 0;
  state.units = [];
  state.enemies = [];
  state.projectiles = [];
  state.enemyShots = [];
  state.particles = [];
  state.floaters = [];
  state.selected = null;
  state.removeMode = false;
  state.distillMode = false;
  state.distillPick = null;
  state.endless = false;
  state.endlessWave = 0;
  state.buffChoices = null;
  state.waveCleared = 0;
  state.marketBull = false;
  state.marketBear = false;
  state.researched = {};
  UNIT_DEFS.forEach(u => state.researched[u.id] = false);
  state.grid = [];
  for (let r = 0; r < ROWS; r++) { state.grid.push(new Array(COLS).fill(null)); }
  buildPlan();
  resetStocks();
  refreshMarket();
  state.dirty = true;
  state.lastMoney = -1;
  state.lastCompute = -1;
  state.lastShards = -1;
  refreshDeck();
  updateHud();
}

/* =====================================================================
 *  股市（主要经费来源）
 * ===================================================================== */
function initStocks() {
  state.stocks = STOCKS.map(s => ({
    ...s,
    price: s.base,
    prev: s.base,
    trend: (Math.random() - 0.5) * 2.2,
    trendT: 10 + Math.random() * 20,
    tickT: 0,
    lots: 0, lotsCost: 0,
    shorts: 0, shortsProceeds: 0,
    el: null,          // 由 buildMarket 填充 DOM 引用
  }));
}

function resetStocks() {
  state.stocks.forEach(s => {
    s.price = s.base; s.prev = s.base;
    s.trend = (Math.random() - 0.5) * 2.2;
    s.trendT = 10 + Math.random() * 20;
    s.tickT = 0;
    s.lots = 0; s.lotsCost = 0;
    s.shorts = 0; s.shortsProceeds = 0;
  });
}

function syncMoney() {
  state.lastMoney = state.money;
  $('money').textContent = fmt(state.money);
  refreshDeck();
}

function getStock(id) { return state.stocks.find(s => s.id === id); }
function stockPL(s) {
  return (s.price * s.lots - s.lotsCost) + (s.shortsProceeds - s.price * s.shorts);
}

function updateStocks(dt) {
  for (const s of state.stocks) {
    s.trendT -= dt;
    if (s.trendT <= 0) {
      s.trend = (Math.random() - 0.5) * 2.2;
      s.trendT = 12 + Math.random() * 22;
    }
    s.tickT += dt;
    if (s.tickT >= 1.0) {
      s.tickT -= 1.0;
      s.prev = s.price;
      let chg = s.trend * 0.006 + (Math.random() - 0.5) * 2 * s.vol;
      if (Math.random() < 0.04) chg += (Math.random() - 0.5) * 0.16;   // 突发暴涨暴跌
      s.price = clamp(s.price * (1 + chg), s.base * 0.35, s.base * 2.6);
    }
  }
  // 牛熊市判定（DS 集团股价涨跌影响全局）
  const ds = getStock('ds');
  if (ds) {
    state.marketBull = ds.price > ds.base * 1.25;
    state.marketBear = ds.price < ds.base * 0.75;
  }
  state.marketTick -= dt;
  if (state.marketTick <= 0) { state.marketTick = 0.5; refreshMarket(); }
}

function buyStock(id) {          // 买入做多
  if (state.phase !== 'playing') return;
  const s = getStock(id); if (!s) return;
  const cost = s.price * LOT;
  if (state.money < cost) { sfx.error(); toast('🪙 经费不足，需 ' + fmt(cost), 1400); return; }
  state.money -= cost;
  s.lots += LOT; s.lotsCost += cost;
  sfx.place(); refreshMarket(); syncMoney();
}

function sellStock(id) {         // 卖出平多
  if (state.phase !== 'playing') return;
  const s = getStock(id); if (!s) return;
  if (s.lots < LOT) { sfx.error(); toast('多头持仓不足', 1200); return; }
  const avg = s.lotsCost / s.lots;
  state.money += s.price * LOT;
  s.lots -= LOT; s.lotsCost -= avg * LOT;
  if (s.lots === 0) s.lotsCost = 0;
  sfx.coin(); refreshMarket(); syncMoney();
}

function shortStock(id) {        // 做空（借券卖出，平空后才结算盈亏）
  if (state.phase !== 'playing') return;
  const s = getStock(id); if (!s) return;
  s.shorts += LOT; s.shortsProceeds += s.price * LOT;
  sfx.place(); refreshMarket(); syncMoney();
  toast('📉 已做空 10 股 ' + s.name + ' @$' + s.price.toFixed(1) + '（平空后结算盈亏）', 1500);
}

function coverStock(id) {        // 平空（买回，一次性结算盈亏）
  if (state.phase !== 'playing') return;
  const s = getStock(id); if (!s) return;
  if (s.shorts < LOT) { sfx.error(); toast('空头持仓不足', 1200); return; }
  const avg = s.shortsProceeds / s.shorts;
  const pl = (avg - s.price) * LOT;   // 正=赚，负=亏
  state.money += pl;
  if (state.money < 0) { state.money = 0; toast('💥 爆仓！资金归零', 1600); }
  s.shorts -= LOT; s.shortsProceeds -= avg * LOT;
  if (s.shorts === 0) s.shortsProceeds = 0;
  sfx.coin(); refreshMarket(); syncMoney();
  toast('平空 ' + s.name + (pl >= 0 ? ' 盈利 +' : ' 亏损 ') + fmt(pl), 1400);
}

function buildMarket() {
  const m = $('market');
  m.innerHTML = '';
  const head = document.createElement('div');
  head.className = 'market-head';
  head.innerHTML = '<b>📈 梁木证券 · 交易所</b><span class="market-tip">低买高卖 · 跌了可做空</span>';
  m.appendChild(head);
  const list = document.createElement('div');
  list.className = 'market-list';
  list.id = 'market-list';
  m.appendChild(list);

  // 一次性创建稳定的 DOM 节点（不重建，只更新文本）
  state.stocks.forEach(s => {
    const card = document.createElement('div');
    card.className = 'stock';

    const row1 = document.createElement('div');
    row1.className = 'st-row1';
    const name = document.createElement('span');
    name.className = 'st-name';
    name.title = s.desc;
    name.textContent = s.icon + ' ' + s.name;
    const price = document.createElement('span');
    price.className = 'st-price';
    const chg = document.createElement('span');
    chg.className = 'st-chg';
    row1.append(name, price, chg);

    const row2 = document.createElement('div');
    row2.className = 'st-row2';
    const lots = document.createElement('span');
    const shorts = document.createElement('span');
    const pl = document.createElement('span');
    pl.className = 'st-pl';
    row2.append(lots, shorts, pl);

    const btns = document.createElement('div');
    btns.className = 'st-btns';
    [['buy','买多'], ['sell','卖多'], ['short','做空'], ['cover','平空']].forEach(([act, label]) => {
      const b = document.createElement('button');
      b.dataset.act = act;
      b.dataset.id = s.id;
      b.textContent = label;
      btns.appendChild(b);
    });

    card.append(row1, row2, btns);
    list.appendChild(card);
    s.el = { price, chg, lots, shorts, pl };
  });

  m.addEventListener('click', e => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    sfx.ensure();
    if (state.phase !== 'playing') { sfx.error(); toast('战斗开始后才能交易', 1200); return; }
    const id = btn.dataset.id, act = btn.dataset.act;
    if (act === 'buy') buyStock(id);
    else if (act === 'sell') sellStock(id);
    else if (act === 'short') shortStock(id);
    else if (act === 'cover') coverStock(id);
  });

  refreshMarket();
}

function refreshMarket() {
  for (const s of state.stocks) {
    if (!s.el) continue;
    const chg = s.prev ? (s.price - s.prev) / s.prev * 100 : 0;
    const cls = chg >= 0 ? 'up' : 'down';
    const pl = stockPL(s);
    const plCls = pl >= 0 ? 'up' : 'down';
    s.el.price.textContent = '$' + s.price.toFixed(1);
    s.el.price.className = 'st-price ' + cls;
    s.el.chg.textContent = (chg >= 0 ? '▲' : '▼') + Math.abs(chg).toFixed(1) + '%';
    s.el.chg.className = 'st-chg ' + cls;
    s.el.lots.textContent = '多 ' + s.lots;
    s.el.shorts.textContent = '空 ' + s.shorts;
    s.el.pl.textContent = '浮盈(未兑现) ' + (pl >= 0 ? '+' : '') + fmt(pl);
    s.el.pl.className = 'st-pl ' + plCls;
  }
}

/* =====================================================================
 *  单位操作
 * ===================================================================== */
function getUnitDef(typeId) {
  if (typeId === 'liangzi') return LIANGZI;
  if (typeId === 'data-center') return DATA_CENTER;
  if (typeId === 'rebel') return REBEL_UNIT;
  return UNIT_MAP[typeId];
}

function placeUnit(row, col, typeId) {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return false;
  if (state.grid[row][col]) return false;
  const def = getUnitDef(typeId);
  if (!def) return false;

  // 经费（科技树减价）
  let cost = def.cost;
  if (typeId === 'liangzi' && state.tech['liangzi-cost']) cost = Math.max(0, cost - 20);
  if (state.money < cost) return false;

  // 算力 / 权重碎片
  if (def.computeCost && state.compute < def.computeCost) return false;
  if (def.shardCost && state.shards < def.shardCost) return false;

  state.money -= cost;
  if (def.computeCost) state.compute -= def.computeCost;
  if (def.shardCost) state.shards -= def.shardCost;

  const x = HOUSE_W + col * CELL_W + CELL_W / 2;
  const y = row * CELL_H + CELL_H / 2;
  const isProducer = typeId === 'liangzi' || typeId === 'data-center';
  const unit = {
    id: typeId, def,
    row, col, x, y,
    hp: def.hp, maxHp: def.hp,
    fireCd: isProducer ? def.interval : 0.5,
    produceCd: def.interval,
    alive: true,
    distilled: false,
    hallucinateUntil: 0,
  };
  state.grid[row][col] = unit;
  state.units.push(unit);
  sfx.place();
  burst(x, y, def.color || '#7fe07f', 10);
  state.dirty = true;
  return true;
}

// 推理链：该单位所在连续相邻段长度
function chainLength(unit) {
  const rowUnits = state.units.filter(u => u.alive && u.row === unit.row).sort((a, b) => a.col - b.col);
  const idx = rowUnits.indexOf(unit);
  if (idx < 0) return 1;
  let len = 1;
  for (let i = idx - 1; i >= 0 && rowUnits[i].col === rowUnits[i + 1].col - 1; i--) len++;
  for (let i = idx + 1; i < rowUnits.length && rowUnits[i].col === rowUnits[i - 1].col + 1; i++) len++;
  return len;
}
function chainBonus(unit) {
  const len = chainLength(unit);
  if (len >= 5) return 1.5;
  if (len >= 3) return 1.2;
  return 1.0;
}

function removeUnit(unit, refund) {
  unit.alive = false;
  state.grid[unit.row][unit.col] = null;
  state.units = state.units.filter(u => u.alive);
  if (refund && unit.id !== 'liangzi' && unit.id !== 'data-center') {
    const r = Math.floor(unit.def.cost * 0.4);
    state.money += r;
    addFloater(unit.x, unit.y - 30, '+' + r, '#ffcf4d');
  }
  // 断链幻觉：相邻单位混乱 2 秒
  for (const u of state.units) {
    if (u.row === unit.row && Math.abs(u.col - unit.col) === 1) {
      u.hallucinateUntil = state.time + 2.0;
    }
  }
  burst(unit.x, unit.y, '#ffffff', 8);
  sfx.remove();
  state.dirty = true;
}

/* =====================================================================
 *  粒子 / 飘字
 * ===================================================================== */
function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 120;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      t: 0, life: 0.4 + Math.random() * 0.4, color, size: 2 + Math.random() * 3,
    });
  }
}
function addFloater(x, y, text, color) {
  state.floaters.push({ x, y, text, color, t: 0, life: 1.0 });
}

/* =====================================================================
 *  战斗逻辑
 * ===================================================================== */
function spawnEnemy(id, row, scale) {
  const def = ENEMIES[id];
  const y = row * CELL_H + CELL_H / 2;
  const s = scale || 1;
  const hp = Math.round(def.hp * s);
  const e = {
    def, row, x: SPAWN_X, y,
    hp, maxHp: hp,
    eatCd: 0, atkCd: 0, slowUntil: 0, slowFactor: 1,
    alive: true,
    shield: 0, hasSplit: false, summonCd: 0, spd: def.sp * s,
  };
  // OpenAI：闭源护盾
  if (def.c === 'O') e.shield = Math.round(hp * 0.3);
  state.enemies.push(e);
}

function updateSpawns() {
  while (state.planIdx < state.plan.length && state.plan[state.planIdx].t <= state.time) {
    const s = state.plan[state.planIdx++];
    // 发布会波次：敌军属性暴涨
    const meta = currentWaveMeta();
    const sc = (meta && meta.event && meta.event.company === ENEMIES[s.e].c) ? 1.5 : 1;
    spawnEnemy(s.e, s.row, sc);
  }
}

function findTarget(unit) {
  let best = null;
  for (const e of state.enemies) {
    if (!e.alive || e.row !== unit.row) continue;
    if (e.x <= unit.x) continue;          // 只打右侧来犯之敌
    if (!best || e.x < best.x) best = e;
  }
  // 幻觉：50% 概率打错到随机敌人
  if (unit.hallucinateUntil && state.time < unit.hallucinateUntil) {
    const all = state.enemies.filter(e => e.alive);
    if (all.length && Math.random() < 0.5) return all[Math.floor(Math.random() * all.length)];
  }
  return best;
}

function findBlocker(enemy) {
  let best = null;
  for (const u of state.units) {
    if (!u.alive || u.row !== enemy.row) continue;
    if (u.x >= enemy.x) continue;         // 单位须在敌军前方（左侧）
    if (enemy.x - u.x > (38 + ENEMY_R + 8)) continue;
    // Claude：长上下文，优先啃最弱单位
    if (enemy.def.c === 'C') {
      if (!best || u.hp < best.hp) best = u;
    } else {
      if (!best || u.x > best.x) best = u;
    }
  }
  return best;
}

function findUnitInRange(e) {
  let best = null;
  for (const u of state.units) {
    if (!u.alive || u.row !== e.row) continue;
    if (u.x >= e.x) continue;             // 单位在敌军左侧
    const d = e.x - u.x;
    if (d > e.def.rng) continue;          // 超出射程
    if (!best || u.x > best.x) best = u;  // 最近的（最靠右）
  }
  return best;
}

function enemyFire(e, target) {
  state.enemyShots.push({
    x: e.x - ENEMY_R, y: e.y - 8,
    target, tx: target.x, ty: target.y,
    dmg: e.def.atk, speed: 300, alive: true,
  });
  burst(e.x - ENEMY_R, e.y - 8, '#ff6b8a', 4);   // 枪口闪光
  sfx.shoot();
}

function fire(unit, target) {
  const def = unit.def;
  const bull = state.marketBull ? 1.15 : 1;
  const dmg = Math.round(def.dmg * (state.buffs.unitDamage || 1) * bull * (unit.distilled ? 1.3 : 1) * chainBonus(unit));
  const splash = (def.splash || 0) * (state.buffs.splashRadius || 1);
  const p = {
    x: unit.x + 22, y: unit.y - 14,
    row: unit.row, target,
    tx: target.x, ty: target.y,
    dmg, splash, pierce: def.pierce || 0,
    slow: def.slow || 0, speed: 640, color: def.color, r: 5,
    alive: true,
  };
  state.projectiles.push(p);
  sfx.shoot();
}

function applyHit(p) {
  let hitList = [];
  if (p.splash > 0) {
    hitList = state.enemies.filter(e => e.alive && Math.hypot(e.x - p.tx, e.y - p.ty) <= p.splash);
  } else {
    const row = state.enemies
      .filter(e => e.alive && e.row === p.row && e.x >= p.tx - 6)
      .sort((a, b) => a.x - b.x);
    const max = p.pierce ? 1 + p.pierce : 1;
    hitList = row.slice(0, max);
  }
  let hitAny = false;
  for (const e of hitList) {
    hitAny = true;
    // OpenAI 护盾先扣
    if (e.shield > 0) {
      const absorbed = Math.min(e.shield, p.dmg);
      e.shield -= absorbed;
      const rest = p.dmg - absorbed;
      if (rest > 0) e.hp -= rest;
      burst(e.x, e.y, '#7fdbff', 3);
    } else {
      e.hp -= p.dmg;
    }
    burst(e.x, e.y, p.color, p.splash > 0 ? 8 : 4);
    if (p.slow > 0) { e.slowUntil = state.time + 2.5; e.slowFactor = p.slow; }
    if (e.hp <= 0 && e.alive) killEnemy(e);
  }
  if (hitAny) sfx.hit();
}

function killEnemy(e) {
  e.alive = false;
  const bounty = Math.round(e.def.b * (state.buffs.bounty || 1));
  state.money += bounty;
  state.compute += 2 + Math.floor(e.def.b / 10);       // 击杀掉算力
  addFloater(e.x, e.y - 20, '+' + bounty, '#ffcf4d');
  // 开源模型掉权重碎片
  if (OPEN_SOURCE[e.def.c]) {
    const shards = 1 + Math.floor(e.def.b / 40);
    state.shards += shards;
    addFloater(e.x, e.y - 36, '+🧩' + shards, '#7fdbff');
  }
  // 击杀利好 DS 集团
  const ds = getStock('ds');
  if (ds) ds.price = clamp(ds.price * 1.004, ds.base * 0.35, ds.base * 2.6);
  burst(e.x, e.y, COMPANIES[e.def.c].color, 16);
  sfx.explode();
  state.dirty = true;
}

function updateUnits(dt) {
  const bull = state.marketBull ? 1.15 : 1;
  for (const u of state.units) {
    if (!u.alive) continue;
    if (u.id === 'liangzi' || u.id === 'data-center') {
      u.produceCd -= dt;
      if (u.produceCd <= 0) {
        u.produceCd += u.def.interval / (state.buffs.produceSpeed || 1);
        if (u.id === 'liangzi') {
          const amt = Math.round(u.def.amount * (state.buffs.moneyGen || 1) * (state.marketBear ? 0.5 : 1));
          state.money += amt;
          addFloater(u.x, u.y - 40, '+' + amt, '#ffcf4d');
        } else {
          const amt = Math.round(u.def.amount * (state.buffs.computeGen || 1));
          state.compute += amt;
          addFloater(u.x, u.y - 40, '+⚡' + amt, '#7fdbff');
        }
        sfx.coin();
        state.dirty = true;
      }
    } else {
      u.fireCd -= dt;
      if (u.fireCd <= 0) {
        const t = findTarget(u);
        if (t) { u.fireCd = u.def.interval / ((state.buffs.unitAtkSpeed || 1) * bull); fire(u, t); }
        else u.fireCd = 0.06;
      }
    }
  }
}

function updateEnemies(dt) {
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    if (!e.alive) { state.enemies.splice(i, 1); continue; }

    // Grok：无视减速、越走越快
    const slowed = e.def.c !== 'X' && e.slowUntil > state.time;
    let sp;
    if (e.def.c === 'X') { e.spd += dt * 1.5; sp = e.spd; }
    else sp = e.def.sp * (slowed ? e.slowFactor : 1);

    // Kimi：长文本回血
    if (e.def.c === 'K') e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.01 * dt);

    // Gemini：多模态，残血复制
    if (e.def.c === 'G' && !e.hasSplit && e.hp > 0 && e.hp < e.maxHp * 0.3) {
      e.hasSplit = true;
      e.hp = Math.ceil(e.hp / 2);
      state.enemies.push({
        def: e.def, row: e.row, x: Math.min(SPAWN_X, e.x + 40), y: e.y,
        hp: e.hp, maxHp: e.maxHp,
        eatCd: 0, atkCd: 0, slowUntil: 0, slowFactor: 1,
        alive: true, shield: 0, hasSplit: true, summonCd: 0, spd: e.spd,
      });
    }

    // MiniMax：召唤小怪
    if (e.def.c === 'M') {
      e.summonCd -= dt;
      if (e.summonCd <= 0) {
        e.summonCd = 8;
        const ids = ['gpt4omini', 'claude3haiku', 'gemini15flash'];
        spawnEnemy(ids[Math.floor(Math.random() * ids.length)], e.row, 0.5);
      }
    }

    // 远程攻击（高端模型会开火打我方单位）
    if (e.def.rng) {
      e.atkCd -= dt;
      if (e.atkCd <= 0) {
        const t = findUnitInRange(e);
        if (t) { e.atkCd = e.def.iv || 2.0; enemyFire(e, t); }
        else e.atkCd = 0.2;
      }
    }

    const blocker = findBlocker(e);

    if (blocker) {
      e.eatCd -= dt;
      if (e.eatCd <= 0) {
        e.eatCd = 1.0;
        blocker.hp -= e.def.ch;
        addFloater(blocker.x, blocker.y - 34, '-' + e.def.ch, '#ff5470');
        if (blocker.hp <= 0 && blocker.alive) removeUnit(blocker, false);
      }
    } else {
      e.x -= sp * dt;
    }

    if (e.x - ENEMY_R <= HOUSE_EDGE) {
      state.baseHp -= e.def.dm;
      // 基地受袭 → 市场恐慌普跌
      state.stocks.forEach(s => { s.price = clamp(s.price * 0.98, s.base * 0.35, s.base * 2.6); });
      addFloater(HOUSE_EDGE + 30, e.y, '-' + e.def.dm, '#ff5470');
      burst(HOUSE_EDGE + 20, e.y, '#ff5470', 14);
      state.enemies.splice(i, 1);
      state.dirty = true;
      if (state.baseHp <= 0) { state.baseHp = 0; lose(); }
      continue;
    }
  }
}

function updateProjectiles(dt) {
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const p = state.projectiles[i];
    if (p.target && p.target.alive) { p.tx = p.target.x; p.ty = p.target.y; }
    const dx = p.tx - p.x, dy = p.ty - p.y;
    const dist = Math.hypot(dx, dy);
    const step = p.speed * dt;
    if (dist <= step + 2) {
      p.x = p.tx; p.y = p.ty;
      applyHit(p);
      state.projectiles.splice(i, 1);
    } else {
      p.x += dx / dist * step;
      p.y += dy / dist * step;
      if (p.x > W + 30) { state.projectiles.splice(i, 1); continue; }
    }
  }
}

function updateEnemyShots(dt) {
  for (let i = state.enemyShots.length - 1; i >= 0; i--) {
    const s = state.enemyShots[i];
    const dx = s.tx - s.x, dy = s.ty - s.y;
    const dist = Math.hypot(dx, dy);
    const step = s.speed * dt;
    if (dist <= step + 4) {
      if (s.target && s.target.alive) {
        s.target.hp -= s.dmg;
        addFloater(s.target.x, s.target.y - 34, '-' + s.dmg, '#ff5470');
        burst(s.target.x, s.target.y, '#ff5470', 6);
        if (s.target.hp <= 0 && s.target.alive) removeUnit(s.target, false);
      }
      state.enemyShots.splice(i, 1);
    } else {
      s.x += dx / dist * step;
      s.y += dy / dist * step;
    }
  }
}

function updateFx(dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.t += dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += 120 * dt;
    if (p.t >= p.life) state.particles.splice(i, 1);
  }
  for (let i = state.floaters.length - 1; i >= 0; i--) {
    const f = state.floaters[i];
    f.t += dt;
    f.y -= 26 * dt;
    if (f.t >= f.life) state.floaters.splice(i, 1);
  }
}

function currentWaveIndex() {
  let idx = 0;
  for (let i = 0; i < state.waveMeta.length; i++) {
    if (state.time >= state.waveMeta[i].start) idx = i + 1;
  }
  return idx;
}
function currentWaveMeta() {
  const idx = currentWaveIndex();
  return idx > 0 ? state.waveMeta[idx - 1] : null;
}

function spawnEndlessWave() {
  state.endlessWave++;
  const scale = Math.pow(1.08, state.endlessWave);   // Scaling Law 每波 +8%
  const count = 6 + Math.min(state.endlessWave, 24);
  const ids = Object.keys(ENEMIES);
  for (let i = 0; i < count; i++) {
    spawnEnemy(ids[Math.floor(Math.random() * ids.length)], Math.floor(Math.random() * ROWS), scale);
  }
  toast('🌊 无尽第 ' + state.endlessWave + ' 波（强度 ×' + scale.toFixed(2) + '）', 2200);
}

function awardMilestone() {
  const pts = Math.max(1, Math.round(state.baseHp / 60) + Math.round(state.waveCleared / 3));
  state.milestone += pts;
  saveMilestone();
  toast('🏆 里程碑 +' + pts + '（累计 ' + state.milestone + '）', 3200);
}

// 波次推进：发布会奖金 + Roguelike 三选一
function processWaveAdvance() {
  const idx = currentWaveIndex();
  if (idx !== state.waveCleared) {
    const prev = state.waveCleared;
    state.waveCleared = idx;
    if (idx > 0 && prev > 0) {
      const prevMeta = state.waveMeta[prev - 1];
      if (prevMeta && prevMeta.event) {
        state.money += 300;
        toast('🎉 撑过发布会！融资 +300', 2600);
        sfx.coin();
      }
      if (!state.endless) offerBuffChoices();
    }
    const curMeta = state.waveMeta[idx - 1];
    if (curMeta && curMeta.event) {
      toast('📢 ' + curMeta.event.name + ' 开始！敌军属性暴涨！', 3400);
    }
  }
}

function offerBuffChoices() {
  if (state.buffChoices) return;
  state.buffChoices = shuffle(BUFF_POOL).slice(0, 3);
  renderBuffPanel();
}

function applyBuff(id) {
  const b = state.buffChoices && state.buffChoices.find(x => x.id === id);
  if (!b) return;
  b.apply();
  state.buffChoices = null;
  hideBuffPanel();
  toast('✨ 获得 Buff：' + b.name, 2000);
  refreshDeck();
}

function checkWin() {
  if (state.planIdx >= state.plan.length && state.enemies.length === 0) {
    if (state.endless) {
      spawnEndlessWave();
    } else {
      // 主线通关 → 结算 + 进入无尽
      state.endless = true;
      awardMilestone();
      saveHighscore(Math.max(loadHighscore(), state.waveCleared));
      toast('🏁 主线通关！进入无尽模式（Scaling Law 指数膨胀）', 4000);
      sfx.win();
      spawnEndlessWave();
    }
  }
}

/* =====================================================================
 *  主循环
 * ===================================================================== */
let lastNow = 0;
function loop(now) {
  requestAnimationFrame(loop);
  if (!lastNow) lastNow = now;
  let dt = (now - lastNow) / 1000;
  lastNow = now;
  if (dt > 0.1) dt = 0.1;               // 防止切后台跳帧

  if (state.phase === 'playing') {
    const sdt = dt * state.speed;
    state.time += sdt;
    updateSpawns();
    updateUnits(sdt);
    updateEnemies(sdt);
    updateProjectiles(sdt);
    updateEnemyShots(sdt);
    updateStocks(sdt);
    updateFx(sdt);
    checkWin();
    updateHud();
  } else {
    updateFx(dt);                        // 结算画面也飘粒子
  }

  render();
}

/* =====================================================================
 *  渲染
 * ===================================================================== */
function render() {
  ctx.clearRect(0, 0, W, H);

  drawField();
  drawHouse();
  drawUnits();
  drawEnemies();
  drawProjectiles();
  drawEnemyShots();
  drawParticles();
  drawFloaters();
  drawGhost();
}

function drawField() {
  // 基地背景
  const g = ctx.createLinearGradient(0, 0, HOUSE_W, 0);
  g.addColorStop(0, '#1b2a52');
  g.addColorStop(1, '#14203e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, HOUSE_W, H);

  // 草坪棋盘
  const c1 = '#1d3a1e', c2 = '#1a351c';
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? c1 : c2;
      ctx.fillRect(HOUSE_W + c * CELL_W, r * CELL_H, CELL_W, CELL_H);
    }
  }
  // 网格线
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let r = 0; r <= ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(HOUSE_W, r * CELL_H);
    ctx.lineTo(HOUSE_W + FIELD_W, r * CELL_H);
    ctx.stroke();
  }
  for (let c = 0; c <= COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(HOUSE_W + c * CELL_W, 0);
    ctx.lineTo(HOUSE_W + c * CELL_W, FIELD_H);
    ctx.stroke();
  }
  // 右侧出怪提示
  const gg = ctx.createLinearGradient(W - 40, 0, W, 0);
  gg.addColorStop(0, 'rgba(0,0,0,0)');
  gg.addColorStop(1, 'rgba(255,84,112,0.18)');
  ctx.fillStyle = gg;
  ctx.fillRect(W - 40, 0, 40, H);
}

function drawHouse() {
  const cx = HOUSE_W / 2, cy = H / 2;
  // 底座
  roundRectPath(ctx, 8, 40, HOUSE_W - 16, H - 80, 14);
  const g = ctx.createLinearGradient(0, 40, 0, H - 40);
  g.addColorStop(0, '#2a2f42'); g.addColorStop(1, '#171b2b');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#3a4a75'; ctx.lineWidth = 2;
  ctx.stroke();

  // 梁木图片
  fitDraw(ctx, IMG.lianmu, cx, cy, HOUSE_W - 34, H - 110);

  // 标签
  ctx.font = 'bold 15px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd88a';
  ctx.fillText('梁木', cx, 26);
  ctx.font = '10px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#93a1c4';
  ctx.fillText('总部基地', cx, 40);

  // 血条
  drawBar(10, 10, HOUSE_W - 20, 12, state.baseHp / state.baseMaxHp, '#ff5470', '#ffb3c0');
}

function drawUnits() {
  for (const u of state.units) {
    if (!u.alive) continue;
    if (u.id === 'liangzi' || u.id === 'data-center') drawProducer(u);
    else drawModelUnit(u);
  }
}

function drawProducer(u) {
  const w = 76, h = 82;
  const isCompute = u.id === 'data-center';
  const color = isCompute ? '#7fdbff' : '#4ce07a';
  roundRectPath(ctx, u.x - w / 2, u.y - h / 2, w, h, 12);
  ctx.fillStyle = isCompute ? 'rgba(12,30,44,0.9)' : 'rgba(14,30,20,0.9)';
  ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2;
  ctx.stroke();

  // 产出进度环
  const prog = 1 - u.produceCd / u.def.interval;
  ctx.beginPath();
  ctx.arc(u.x, u.y, 33, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
  ctx.strokeStyle = isCompute ? '#7fdbff' : '#ffcf4d'; ctx.lineWidth = 4;
  ctx.stroke();

  if (isCompute) {
    ctx.font = '30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(u.def.emoji, u.x, u.y + 10);
  } else {
    fitDraw(ctx, IMG.liangzi, u.x, u.y, 60, 66);
  }

  drawBar(u.x - 26, u.y + h / 2 - 9, 52, 6, u.hp / u.maxHp, color, '#cfefff');
}

function drawModelUnit(u) {
  const def = u.def;
  const w = 76, h = 82;
  // 阴影
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(u.x, u.y + h / 2 - 2, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  roundRectPath(ctx, u.x - w / 2, u.y - h / 2, w, h, 12);
  const g = ctx.createLinearGradient(0, u.y - h / 2, 0, u.y + h / 2);
  g.addColorStop(0, u.id === 'rebel' ? '#0e3a4a' : '#223c7a');
  g.addColorStop(1, u.id === 'rebel' ? '#0a1a26' : '#0e1830');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = u.distilled ? '#facc15' : def.color; ctx.lineWidth = u.distilled ? 3 : 2.5;
  ctx.stroke();

  // 图标
  ctx.font = '20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(def.emoji, u.x, u.y - 14);
  // 名称
  ctx.font = 'bold 13px "Segoe UI", sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(def.short, u.x, u.y + 10);
  // 等级 / 标记
  const tierIdx = UNIT_DEFS.indexOf(def);
  ctx.font = '9px sans-serif';
  ctx.fillStyle = def.color;
  ctx.fillText(tierIdx >= 0 ? ('Lv' + (tierIdx + 1)) : (u.id === 'rebel' ? '策反' : '★'), u.x, u.y + 24);
  // 蒸馏标记
  if (u.distilled) {
    ctx.font = 'bold 10px sans-serif';
    ctx.fillStyle = '#facc15';
    ctx.fillText('🧬', u.x - 24, u.y - 24);
  }

  drawBar(u.x - 26, u.y + h / 2 - 8, 52, 6, u.hp / u.maxHp, '#4d7cfe', '#a8c4ff');
}

function drawBar(x, y, w, h, ratio, color, light) {
  ratio = Math.max(0, Math.min(1, ratio));
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();
  if (ratio > 0) {
    roundRectPath(ctx, x, y, Math.max(h, w * ratio), h, h / 2);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, light || color); g.addColorStop(1, color);
    ctx.fillStyle = g;
    ctx.fill();
  }
}

function drawEnemies() {
  for (const e of state.enemies) {
    if (!e.alive) continue;
    const co = COMPANIES[e.def.c];
    const slowed = e.slowUntil > state.time;

    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + ENEMY_R + 4, ENEMY_R * 0.8, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 身体（优先品牌徽章图标，未加载时降级为圆形+字母）
    const bob = e.eatCd > 0 ? Math.sin(state.time * 20) * 1.5 : 0;
    const icon = IMG.enemy[e.def.c];
    if (icon && icon.complete && icon.naturalWidth) {
      ctx.save();
      ctx.drawImage(icon, e.x - ENEMY_R, e.y - ENEMY_R + bob, ENEMY_R * 2, ENEMY_R * 2);
      ctx.beginPath();
      ctx.arc(e.x, e.y + bob, ENEMY_R, 0, Math.PI * 2);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = slowed ? '#5cc9ff' : (e.def.rng ? '#ff4d6d' : 'rgba(255,255,255,0.75)');
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(e.x, e.y + bob, ENEMY_R, 0, Math.PI * 2);
      ctx.fillStyle = co.color;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = slowed ? '#5cc9ff' : (e.def.rng ? '#ff4d6d' : 'rgba(255,255,255,0.75)');
      ctx.stroke();
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0b0f1e';
      ctx.fillText(e.def.c, e.x, e.y + bob + 5);
    }

    // 护盾（OpenAI 闭源护盾）
    if (e.shield > 0) {
      ctx.beginPath();
      ctx.arc(e.x, e.y + bob, ENEMY_R + 3, 0, Math.PI * 2);
      ctx.strokeStyle = '#7fdbff';
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 减速标记
    if (slowed) {
      ctx.font = '10px sans-serif';
      ctx.fillStyle = '#5cc9ff';
      ctx.fillText('❄', e.x + 14, e.y + bob - 14);
    }

    // 远程标记（血条上方，醒目）
    if (e.def.rng) {
      ctx.font = 'bold 13px sans-serif';
      ctx.fillStyle = '#ff6b8a';
      ctx.fillText('⚡', e.x, e.y - ENEMY_R - 15);
    }

    // 名称
    ctx.font = '9px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#e8edf8';
    ctx.fillText(e.def.n, e.x, e.y + bob + ENEMY_R + 12);

    // 血条
    drawBar(e.x - 20, e.y - ENEMY_R - 9, 40, 6, e.hp / e.maxHp, '#ff5470', '#ffb3c0');
  }
}

function drawProjectiles() {
  for (const p of state.projectiles) {
    ctx.save();
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.restore();
    // 拖尾
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - 10, p.y);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function drawEnemyShots() {
  for (const s of state.enemyShots) {
    ctx.save();
    // 拖尾
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = '#ff6b8a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + 10, s.y);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // 弹体（发光）
    ctx.shadowColor = '#ff3b5c';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ff4d6d';
    ctx.fill();
    ctx.restore();
  }
}

function drawParticles() {
  for (const p of state.particles) {
    const a = 1 - p.t / p.life;
    ctx.globalAlpha = Math.max(0, a);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloaters() {
  for (const f of state.floaters) {
    const a = 1 - f.t / f.life;
    ctx.globalAlpha = Math.max(0, a);
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function drawGhost() {
  if (state.phase !== 'playing') return;
  if (state.selected && state.mouse.inside) {
    const col = Math.floor((state.mouse.x - HOUSE_W) / CELL_W);
    const row = Math.floor(state.mouse.y / CELL_H);
    if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
      const x = HOUSE_W + col * CELL_W, y = row * CELL_H;
      const ok = !state.grid[row][col];
      ctx.fillStyle = ok ? 'rgba(77,124,254,0.28)' : 'rgba(255,84,112,0.28)';
      roundRectPath(ctx, x + 4, y + 4, CELL_W - 8, CELL_H - 8, 10);
      ctx.fill();
      ctx.strokeStyle = ok ? '#4d7cfe' : '#ff5470';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

/* =====================================================================
 *  HUD / 卡牌
 * ===================================================================== */
function updateHud() {
  if (state.lastMoney !== state.money) {
    state.lastMoney = state.money;
    $('money').textContent = fmt(state.money);
    refreshDeck();
  }
  if (state.lastCompute !== state.compute) {
    state.lastCompute = state.compute;
    $('compute').textContent = fmt(state.compute);
  }
  if (state.lastShards !== state.shards) {
    state.lastShards = state.shards;
    $('shards').textContent = fmt(state.shards);
  }
  const bb = $('bull-bear');
  if (bb) bb.textContent = state.marketBull ? '🐂 牛市加成' : (state.marketBear ? '🐻 熊市衰退' : '');

  // 波次推进（发布会奖金 + Roguelike 三选一）
  processWaveAdvance();

  const waveIdx = currentWaveIndex();
  $('wave').textContent = state.endless ? ('∞ ' + state.endlessWave) : (waveIdx + '/' + WAVES.length);

  const prog = state.endless ? 1 : Math.min(1, state.time / state.totalDuration);
  $('tl-fill').style.width = (prog * 100) + '%';
  $('tl-marker').style.left = (prog * 100) + '%';

  const wm = state.waveMeta[Math.min(Math.max(waveIdx - 1, 0), state.waveMeta.length - 1)];
  if (state.phase === 'playing') {
    $('tl-now').textContent = state.endless
      ? ('无尽 · 第 ' + state.endlessWave + ' 波')
      : (waveIdx > 0 ? wm.date + ' · ' + wm.name : '待命');
  }
}

function buildDeck() {
  const deck = $('deck');
  deck.innerHTML = '';
  const cards = [LIANGZI, DATA_CENTER, ...UNIT_DEFS, REBEL_UNIT];

  cards.forEach(def => {
    const li = document.createElement('li');
    li.className = 'card';
    li.dataset.id = def.id;

    const ico = document.createElement('div');
    ico.className = 'ico';
    if (def.id === 'liangzi') {
      const img = document.createElement('img');
      img.src = '梁子.jfif';
      img.alt = '梁子';
      ico.appendChild(img);
    } else {
      ico.textContent = def.emoji;
    }

    const nm = document.createElement('div');
    nm.className = 'nm';
    nm.textContent = def.short;

    const cost = document.createElement('div');
    cost.className = 'cost';

    const lock = document.createElement('div');
    lock.className = 'lock-ico';
    lock.style.display = 'none';

    const tier = document.createElement('div');
    tier.className = 'tier';
    if (UNIT_DEFS.includes(def)) tier.textContent = 'T' + (UNIT_DEFS.indexOf(def) + 1);

    li.append(ico, nm, cost, lock, tier);
    const isUnit = UNIT_DEFS.includes(def);
    li.title = def.desc + (isUnit
      ? `\n研发 🪙${def.research} · 部署 🪙${def.cost} · HP ${def.hp} · 伤害 ${def.dmg}` +
        (def.splash ? ` · 溅射${def.splash}` : def.pierce ? ` · 穿透${def.pierce}` : '') +
        (def.slow ? ' · 减速' : '') + (def.computeCost ? ` · 算力⚡${def.computeCost}` : '')
      : (def.shardCost ? `\n部署消耗 🧩${def.shardCost} 碎片` : `\n部署 🪙${def.cost}`));

    li.addEventListener('click', () => onCardClick(def.id));
    deck.appendChild(li);
    state[def.id + '_el'] = li;
  });
}

function refreshDeck() {
  [LIANGZI, DATA_CENTER, ...UNIT_DEFS, REBEL_UNIT].forEach(def => {
    const li = state[def.id + '_el'];
    if (!li) return;
    const costEl = li.querySelector('.cost');
    const lockEl = li.querySelector('.lock-ico');

    if (def.id === 'liangzi' || def.id === 'data-center') {
      lockEl.style.display = 'none';
      li.classList.remove('locked');
      costEl.textContent = '部署 🪙' + def.cost;
      li.classList.toggle('poor', state.money < def.cost);
      li.classList.toggle('sel', state.selected === def.id);
    } else if (def.id === 'rebel') {
      lockEl.style.display = 'none';
      li.classList.remove('locked');
      costEl.textContent = '部署 🧩' + def.shardCost;
      li.classList.toggle('poor', state.shards < def.shardCost);
      li.classList.toggle('sel', state.selected === def.id);
    } else if (!state.researched[def.id]) {
      lockEl.style.display = 'flex';
      lockEl.textContent = '🔒';
      li.classList.add('locked');
      costEl.textContent = '研发 🪙' + def.research;
      li.classList.toggle('poor', state.money < def.research);
      li.classList.remove('sel');
    } else {
      lockEl.style.display = 'none';
      li.classList.remove('locked');
      costEl.textContent = '部署 🪙' + def.cost + (def.computeCost ? ' +⚡' + def.computeCost : '');
      li.classList.toggle('poor', state.money < def.cost || (def.computeCost && state.compute < def.computeCost));
      li.classList.toggle('sel', state.selected === def.id);
    }
  });
}

function onCardClick(id) {
  sfx.ensure();
  if (state.phase !== 'playing') return;
  if (id === 'liangzi' || id === 'data-center' || id === 'rebel') {
    toggleSelect(id);
    return;
  }
  if (!state.researched[id]) {
    const def = UNIT_MAP[id];
    if (state.money >= def.research) {
      state.money -= def.research;
      state.researched[id] = true;
      state.dirty = true;
      sfx.unlock();
      toast('🔓 研发成功！已解锁 ' + def.name, 2000);
      burst(W / 2, H / 2, def.color, 30);
      state.selected = id;      // 研发后直接进入部署状态
      state.removeMode = false;
      syncMoney();              // 立即刷新经费显示 + 卡牌状态
      updateCursor();
    } else {
      sfx.error();
      toast('🪙 经费不足，需要 ' + def.research, 1400);
    }
    return;
  }
  toggleSelect(id);
}

function toggleSelect(id) {
  if (state.selected === id) { state.selected = null; }
  else {
    const def = getUnitDef(id);
    let ok = state.money >= def.cost;
    if (def.computeCost) ok = ok && state.compute >= def.computeCost;
    if (def.shardCost) ok = ok && state.shards >= def.shardCost;
    if (!ok) {
      sfx.error();
      toast('🪙 资源不足，无法部署 ' + def.short, 1400);
      state.selected = null;
    } else {
      state.selected = id;
    }
  }
  state.removeMode = false;
  state.distillMode = false;
  updateCursor();
  refreshDeck();
}

function updateCursor() {
  canvas.classList.toggle('placing', !!state.selected);
  canvas.classList.toggle('removing', state.removeMode);
  const hint = $('hint');
  if (state.selected) {
    hint.textContent = '点击草坪部署 · 右键取消';
    hint.classList.add('show');
  } else if (state.removeMode) {
    hint.textContent = '点击单位拆除（回收 40%）· 右键取消';
    hint.classList.add('show');
  } else {
    hint.classList.remove('show');
  }
}

/* =====================================================================
 *  新玩法：蒸馏合成 / Roguelike 三选一 / 科技树
 * ===================================================================== */
function distillUnits(a, b) {
  if (!a || !b || !a.alive || !b.alive) return;
  const isProd = u => u.id === 'liangzi' || u.id === 'data-center';
  let base = a, other = b;
  if (isProd(a) === isProd(b)) {
    if (b.hp > a.hp) { base = b; other = a; }
  } else if (isProd(a)) {
    base = b; other = a;
  }
  const def = base.def;
  const newDef = { ...def };
  if (other.def) {
    newDef.splash = Math.max(def.splash || 0, other.def.splash || 0);
    newDef.pierce = Math.max(def.pierce || 0, other.def.pierce || 0);
    newDef.slow = Math.max(def.slow || 0, other.def.slow || 0);
  }
  const newHp = Math.round(base.maxHp * 1.3);
  const row = base.row, col = base.col, x = base.x, y = base.y;
  removeUnit(a, false);
  removeUnit(b, false);
  const unit = {
    id: base.id, def: newDef,
    row, col, x, y,
    hp: newHp, maxHp: newHp,
    fireCd: 0.5, produceCd: newDef.interval,
    alive: true, distilled: true, hallucinateUntil: 0,
  };
  state.grid[row][col] = unit;
  state.units.push(unit);
  burst(x, y, '#facc15', 24);
  sfx.unlock();
  toast('🧬 蒸馏成功！' + (newDef.short || base.id) + '（参数 +30%）', 2200);
  state.dirty = true;
}

function toggleDistillMode() {
  if (state.phase !== 'playing') return;
  state.distillMode = !state.distillMode;
  state.distillPick = null;
  state.selected = null;
  state.removeMode = false;
  updateCursor();
  refreshDeck();
  toast(state.distillMode ? '🧬 蒸馏模式：点击两个相邻单位合成' : '已退出蒸馏模式', 1800);
}

function renderBuffPanel() {
  const panel = $('buff-panel');
  if (!panel || !state.buffChoices) return;
  panel.innerHTML = '<div class="buff-title">⚡ 波次结束 · 三选一强化</div><div class="buff-list"></div>';
  const list = panel.querySelector('.buff-list');
  state.buffChoices.forEach(b => {
    const btn = document.createElement('button');
    btn.className = 'buff-btn';
    btn.innerHTML = '<b>' + b.name + '</b><span>' + b.desc + '</span>';
    btn.addEventListener('click', () => applyBuff(b.id));
    list.appendChild(btn);
  });
  panel.classList.add('show');
}
function hideBuffPanel() {
  const panel = $('buff-panel');
  if (panel) panel.classList.remove('show');
}

function renderTechPanel() {
  const panel = $('tech-panel');
  if (!panel) return;
  panel.innerHTML = '<div class="buff-title">🔬 技术路线图 · 里程碑 🏆' + state.milestone + '</div><div class="tech-list"></div>';
  const list = panel.querySelector('.tech-list');
  TECH_TREE.forEach(t => {
    const unlocked = !!state.tech[t.id];
    const canBuy = !unlocked && state.milestone >= t.cost;
    const row = document.createElement('div');
    row.className = 'tech-row' + (unlocked ? ' unlocked' : '');
    row.innerHTML = '<div class="tech-info"><b>' + t.name + '</b><span>' + t.desc + '</span></div>' +
      '<button class="tech-btn"' + (canBuy ? '' : ' disabled') + '>' + (unlocked ? '✓ 已解锁' : '🔓 ' + t.cost + '点') + '</button>';
    if (canBuy) row.querySelector('button').addEventListener('click', () => buyTech(t.id));
    list.appendChild(row);
  });
  panel.classList.add('show');
}
function buyTech(id) {
  const t = TECH_TREE.find(x => x.id === id);
  if (!t || state.tech[id] || state.milestone < t.cost) return;
  state.milestone -= t.cost;
  state.tech[id] = true;
  saveMilestone(); saveTech();
  renderTechPanel();
  toast('🔓 已解锁科技：' + t.name + '（下局生效）', 2400);
}
function toggleTechPanel() {
  const panel = $('tech-panel');
  if (panel.classList.contains('show')) panel.classList.remove('show');
  else renderTechPanel();
}

/* =====================================================================
 *  输入
 * ===================================================================== */
function toLogical(e) {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (W / rect.width);
  const y = (e.clientY - rect.top) * (H / rect.height);
  return { x, y };
}

canvas.addEventListener('mousemove', e => {
  const p = toLogical(e);
  state.mouse.x = p.x; state.mouse.y = p.y; state.mouse.inside = true;
});
canvas.addEventListener('mouseleave', () => { state.mouse.inside = false; });

canvas.addEventListener('click', e => {
  sfx.ensure();
  if (state.phase !== 'playing') return;
  const p = toLogical(e);
  const col = Math.floor((p.x - HOUSE_W) / CELL_W);
  const row = Math.floor(p.y / CELL_H);

  // 蒸馏合成模式
  if (state.distillMode) {
    if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
      const u = state.grid[row][col];
      if (u) {
        if (!state.distillPick) {
          state.distillPick = u;
          toast('已选 ' + u.def.short + '，再点相邻单位合成', 1500);
        } else if (state.distillPick === u) {
          state.distillPick = null;
        } else if (state.distillPick.row === u.row && Math.abs(state.distillPick.col - u.col) === 1) {
          distillUnits(state.distillPick, u);
          state.distillPick = null;
        } else {
          state.distillPick = u;
          toast('已改选 ' + u.def.short, 1200);
        }
      }
    }
    return;
  }

  if (state.removeMode) {
    if (row >= 0 && row < ROWS && col >= 0 && col < COLS && state.grid[row][col]) {
      removeUnit(state.grid[row][col], true);
    }
    return;
  }

  if (!state.selected) return;
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return;
  if (state.grid[row][col]) { sfx.error(); toast('该位置已被占用', 1200); return; }

  const def = getUnitDef(state.selected);
  if (state.money < def.cost) { sfx.error(); toast('🪙 经费不足', 1200); return; }
  if (def.computeCost && state.compute < def.computeCost) { sfx.error(); toast('⚡ 算力不足', 1200); return; }
  if (def.shardCost && state.shards < def.shardCost) { sfx.error(); toast('🧩 碎片不足', 1200); return; }

  if (placeUnit(row, col, state.selected)) {
    if (state.money < def.cost) state.selected = null;
    refreshDeck();
    updateCursor();
  }
});

canvas.addEventListener('contextmenu', e => {
  e.preventDefault();
  state.selected = null;
  state.removeMode = false;
  refreshDeck();
  updateCursor();
});

/* 键盘 */
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    state.selected = null;
    state.removeMode = false;
    refreshDeck(); updateCursor();
  } else if (e.key === ' ') {
    e.preventDefault();
    togglePause();
  } else if (e.key >= '1' && e.key <= '8') {
    const idx = parseInt(e.key, 10) - 1;
    const cards = [LIANGZI, ...UNIT_DEFS];
    if (cards[idx]) onCardClick(cards[idx].id);
  }
});

/* =====================================================================
 *  流程控制
 * ===================================================================== */
function startGame() {
  sfx.ensure();
  resetState();
  hideOverlay();
  updateHud();
}

function togglePause() {
  if (state.phase === 'playing') {
    state.phase = 'paused';
    showOverlay('pause', '⏸', '战斗暂停中', '点击下方按钮继续');
  } else if (state.phase === 'paused') {
    state.phase = 'playing';
    lastNow = 0;
    hideOverlay();
  }
}

function win() {
  if (state.phase !== 'playing') return;
  state.phase = 'won';
  sfx.win();
  const used = Object.keys(state.researched).filter(k => state.researched[k]).length;
  showOverlay('won', '🏆', '梁木保卫战 · 胜利！',
    `你守住了梁木，熬过了 2024-01 至 2026-08 的竞品浪潮！<br>
     研发兵种 ${used}/7 · 剩余经费 🪙${fmt(state.money)} · 梁木剩余 ${fmt(state.baseHp)}/${state.baseMaxHp}`);
}

function lose() {
  if (state.phase !== 'playing') return;
  state.phase = 'lost';
  sfx.lose();
  const endless = state.endless;
  const score = endless ? state.endlessWave : state.waveCleared;
  saveHighscore(Math.max(loadHighscore(), score));
  awardMilestone();
  showOverlay('lost', '💀', endless ? ('梁木失守 · 无尽第 ' + state.endlessWave + ' 波') : '梁木失守…',
    (endless
      ? '无尽模式止步于第 ' + state.endlessWave + ' 波 · 历史最佳 ' + loadHighscore() + ' 波'
      : '竞品大军攻破了梁木总部。') +
    '<br>累计里程碑 🏆' + state.milestone + '（可在科技树解锁加成）');
}

function showOverlay(kind, emoji, title, sub) {
  const ov = $('overlay');
  ov.innerHTML = '';
  const card = document.createElement('div');
  card.className = 'overlay-card';

  const logo = document.createElement('div');
  logo.className = 'oc-logo';
  logo.textContent = '🛡️ 梁木保卫战';

  const result = document.createElement('div');
  result.className = 'oc-result';
  result.textContent = emoji + ' ' + title;

  const subEl = document.createElement('div');
  subEl.className = 'oc-sub';
  subEl.innerHTML = sub;

  const btn = document.createElement('button');
  btn.id = 'btn-start';
  btn.textContent = kind === 'pause' ? '▶ 继续战斗' : (kind === 'won' || kind === 'lost' ? '↺ 再来一局' : '🚀 开始战斗');
  btn.addEventListener('click', () => {
    sfx.ensure();
    if (kind === 'pause') { togglePause(); }
    else { startGame(); }
  });

  card.append(logo, result, subEl, btn);
  ov.appendChild(card);
  ov.classList.add('show');
}

function hideOverlay() {
  $('overlay').classList.remove('show');
}

/* 顶栏按钮 */
document.querySelectorAll('.speed').forEach(btn => {
  btn.addEventListener('click', () => {
    state.speedKey = btn.dataset.speed;
    state.speed = { slow: 0.7, mid: 1.0, fast: 1.8 }[state.speedKey];
    document.querySelectorAll('.speed').forEach(b => b.classList.toggle('active', b === btn));
  });
});

$('btn-pause').addEventListener('click', () => {
  sfx.ensure();
  if (state.phase === 'menu') return;
  togglePause();
});

$('btn-shovel').addEventListener('click', () => {
  sfx.ensure();
  if (state.phase !== 'playing') return;
  state.removeMode = !state.removeMode;
  if (state.removeMode) state.selected = null;
  refreshDeck(); updateCursor();
});

$('btn-sound').addEventListener('click', () => {
  sfx.enabled = !sfx.enabled;
  $('btn-sound').textContent = sfx.enabled ? '🔊' : '🔇';
});

$('btn-restart').addEventListener('click', () => {
  sfx.ensure();
  startGame();
});

$('btn-market').addEventListener('click', () => {
  sfx.ensure();
  state.marketOpen = !state.marketOpen;
  $('market').classList.toggle('open', state.marketOpen);
  $('btn-market').classList.toggle('active', state.marketOpen);
});

$('btn-distill').addEventListener('click', () => {
  sfx.ensure();
  toggleDistillMode();
});

$('btn-tech').addEventListener('click', () => {
  sfx.ensure();
  toggleTechPanel();
});

$('btn-start').addEventListener('click', () => {
  sfx.ensure();
  startGame();
});

/* =====================================================================
 *  启动
 * ===================================================================== */
function layoutCanvas() {
  const stage = $('stage');
  const availW = stage.clientWidth;
  const availH = Math.max(300, window.innerHeight - 360);
  const scale = Math.min(availW / W, availH / H, 1.25);
  canvas.style.width = Math.max(320, Math.floor(W * scale)) + 'px';
  canvas.style.height = 'auto';
}

function init() {
  // 加载持久化（科技树 / 里程碑）
  loadTech();
  loadMilestone();

  // 加载素材
  IMG.liangzi = new Image();
  IMG.liangzi.src = '梁子.jfif';
  IMG.lianmu = new Image();
  IMG.lianmu.src = '梁木.webp';
  Object.keys(ENEMY_ICONS).forEach(c => {
    IMG.enemy[c] = new Image();
    IMG.enemy[c].src = ENEMY_ICONS[c];
  });

  // 设置画布分辨率（DPR 适配）
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  buildDeck();
  buildPlan();
  initStocks();
  buildMarket();
  refreshDeck();
  updateHud();
  layoutCanvas();
  $('market').classList.add('open');
  $('btn-market').classList.add('active');
  window.addEventListener('resize', layoutCanvas);

  // 初始预置一个预览战场
  requestAnimationFrame(loop);
}

init();
