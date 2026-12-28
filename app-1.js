/* 阳阳成长学园 · 应用层 */
const KEY = 'yangyang_growth_v7';
const ICON = {
today:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="3.6"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.2 5.2l1.7 1.7M17.1 17.1l1.7 1.7M18.8 5.2l-1.7 1.7M6.9 17.1l-1.7 1.7"/></svg>',
map:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M9 4 3 6.2v13.6L9 17.6l6 2.2 6-2.2V4l-6 2.2-6-2.2Z"/><path d="M9 4v13.6M15 6.2v13.6"/></svg>',
gaps:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="3.6"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/></svg>',
shop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4.2 8h15.6l-1.3 10.4a2 2 0 0 1-2 1.8H7.5a2 2 0 0 1-2-1.8L4.2 8Z"/><path d="M8.6 8V6.4a3.4 3.4 0 0 1 6.8 0V8"/></svg>',
me:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2.4"/><path d="M8 9h8M8 13h8M8 17h4"/></svg>',
check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.4 4.4L19 7"/></svg>',
chev:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5.5l7 6.5-7 6.5"/></svg>',
lock:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="5" y="10.4" width="14" height="9.6" rx="2"/><path d="M8.4 10.4V7.8a3.6 3.6 0 0 1 7.2 0v2.6"/></svg>',
plus:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
};
/* ---------- 存储 ---------- */
function blank(){
return {
ver:7, name:'阳阳', examDate:'2027-01-14', pin:'0000',
points:0, ledger:[], tasks:{}, units:{}, assets:{},
gaps:[], mistakes:[], exams:[], orders:[],
wallet:{ income:[], expense:[] },
cap:10, taskCap:4, main:null,
daily:{ d:'', pts:0, task:0 },
days:{}
};
}
let S = blank();
function load(){
try{
const raw = localStorage.getItem(KEY);
if(raw){ const o = JSON.parse(raw); S = Object.assign(blank(), o); S.wallet = Object.assign({income:[],expense:[]}, o.wallet||{}); }
}catch(e){}
if(!S.daily || !S.daily.d) S.daily = {d:'',pts:0,task:0};
rollDay();
}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
function rollDay(){
const d = todayKey();
if(S.daily.d !== d){ S.daily = { d, pts:0, task:0 }; S.tasks = {}; save(); }
}
/* ---------- 时间 ---------- */
function pad(n){ return n<10?('0'+n):(''+n); }
function todayKey(d){ d=d||new Date(); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
function dayDiff(a,b){ // b - a 天数
const A = new Date(a.getFullYear(),a.getMonth(),a.getDate());
const B = new Date(b.getFullYear(),b.getMonth(),b.getDate());
return Math.round((B-A)/86400000);
}
function daysLeft(){
const t = new Date(); const ex = new Date(S.examDate+'T00:00:00');
return dayDiff(t, ex);
}
function cnDate(s){ const p=(s||'').split('-'); return p.length===3 ? (Number(p[1])+'月'+Number(p[2])+'日') : s; }
function dkey(at){ return todayKey(new Date(at)); }
function cnAt(at){ return cnDate(dkey(at)); }
const WEEK = ['周日','周一','周二','周三','周四','周五','周六'];
/* ---------- 积分 ---------- */
function earn(v, reason, isTask){
rollDay();
if(isTask){
const left = S.taskCap - S.daily.task;
if(left <= 0){ toast('今日打卡分已满 '+S.taskCap+' 分，学习的分还可以挣'); return 0; }
v = Math.min(v, left);
}
const leftAll = S.cap - S.daily.pts;
if(leftAll <= 0){ toast('今日积分已到上限 '+S.cap+' 分，明天继续'); return 0; }
v = Math.min(v, leftAll);
S.points += v;
S.daily.pts += v;
if(isTask) S.daily.task += v;
S.ledger.unshift({ at: Date.now(), v, reason });
S.ledger = S.ledger.slice(0, 300);
save();
return v;
}
function unitTotal(){
let t=0, done=0;
SUBJECTS.forEach(s=> s.units.forEach(u=>{ t++; if(stepsDone(u.id)===4) done++; }));
return {t,done};
}
function stepsDone(uid){
const u = S.units[uid] || {};
return STEPS.filter(st=> u[st.id]).length;
}
/* ---------- 推荐 ---------- */
function dayIndex(){ return Math.floor((Date.now() - new Date('2027-01-01').getTime())/86400000); }
function allUnits(){
const out=[];
SUBJECTS.forEach((s,si)=> s.units.forEach(u=> out.push(Object.assign({}, u, {sid:s.id, sname:s.name, seal:s.seal, tone:s.tone, si}))));
return out;
}
const UNIT_ORDER = {};
function mainCandidates(){
if(!Object.keys(UNIT_ORDER).length) allUnits().forEach((u,i)=> UNIT_ORDER[u.id]=i);
return allUnits()
.filter(u=> stepsDone(u.id)<4)
.sort((a,b)=> stepsDone(a.id)-stepsDone(b.id)      // 先收尾开了头的
|| b.w-a.w                                        // 再看期末权重
|| UNIT_ORDER[a.id]-UNIT_ORDER[b.id]);            // 同权重按教材顺序
}
function pickMain(){
const cands = mainCandidates();
if(!cands.length) return null;
const d = todayKey();
const pinned = S.main && S.main.day===d ? cands.find(u=> u.id===S.main.id) : null;
if(pinned) return pinned;                             // 当天锁死一个单元，勾完之前不换
S.main = { day:d, id:cands[0].id }; save();
return cands[0];
}
function nextMain(){
const cands = mainCandidates();
if(!cands.length){ render(); return; }
const i = cands.findIndex(u=> u.id===(S.main&&S.main.id));
const nxt = cands[(i+1) % cands.length];
S.main = { day:todayKey(), id:nxt.id }; save();
render(); toast('换成「'+nxt.title+'」');
}
function pickGap(){
const open = S.gaps.filter(g=> !g.closed);
if(open.length) return open[0];
const c = allUnits().filter(u=>{ const x=S.units[u.id]||{}; return x.r && !x.g; });
return c[0] || null;
}
function subjOf(sid){ return SUBJECTS.find(s=> s.id===sid); }
function unitOf(uid){ return allUnits().find(u=> u.id===uid); }
function colorOf(sid){ const s = SUBJECTS.find(x=>x.id===sid); return s? s.tone : '#46565C'; }
/* ---------- 提示 ---------- */
let toastTimer=null;
function toast(msg){
let t = document.getElementById('toast');
if(!t){ t = document.createElement('div'); t.id='toast'; t.className='toast'; document.body.appendChild(t); }
t.textContent = msg; t.classList.add('on');
clearTimeout(toastTimer); toastTimer = setTimeout(()=> t.classList.remove('on'), 2000);
}
/* ---------- 弹层 ---------- */
function openSheet(html){
let m = document.getElementById('mask'), sh = document.getElementById('sheet');
if(!m){ m = document.createElement('div'); m.id='mask'; m.className='mask'; document.body.appendChild(m); }
if(!sh){ sh = document.createElement('div'); sh.id='sheet'; sh.className='sheet'; document.body.appendChild(sh); }
sh.innerHTML = '<div class="grab"></div>' + html;
requestAnimationFrame(()=>{ m.classList.add('on'); sh.classList.add('on'); });
m.onclick = closeSheet;
bindSheet(sh);
}
function closeSheet(){
const m=document.getElementById('mask'), sh=document.getElementById('sheet');
if(m) m.classList.remove('on');
if(sh){ sh.classList.remove('on'); setTimeout(()=>{ if(!sh.classList.contains('on')) sh.innerHTML=''; }, 240); }
}
function bindSheet(root){
root.querySelectorAll('[data-act]').forEach(node=>{
node.onclick = ()=> handle(node.dataset.act, node.dataset, node);
});
}
/* ---------- 提示词 ---------- */
function promptFor(u, assetId){
const scope = '人教版（2024）七年级上册 · ' + u.sname + ' · ' + u.no + '《' + u.title + '》（' + u.text + '）';
const base = '范围：' + scope + '。学生：初一，基础一般，期末复习用，语言要短、要有例子。\n';
if(assetId==='plan') return base + '请写一份 45 分钟复习课教案，包含：①复习目标（3条，可测评）②知识结构图（用文字层级列出）③3 个易错点辨析（错在哪、怎么改）④当堂检测 5 题（含答案与解析）⑤课后 10 分钟巩固任务。';
if(assetId==='slides') return base + '请把这份复习内容做成 12–16 页教学课件，每页不超过 3 个要点、一页一张图或一个例子，含 1 页知识结构总图、2 页易错对比、1 页当堂检测。风格：米白底、墨蓝字、朱砂色重点，不要花哨动效。';
if(assetId==='video') return base + '请写一个 3–5 分钟知识讲解视频的分镜脚本，表格列：镜号/画面/字幕/旁白/时长；讲清本单元 3 个核心概念，配 2 个例题，结尾 1 句总结口诀。旁白口语化，不要念课本。';
return base + '请做一个可在手机浏览器离线打开的互动闯关 HTML：3 关，每关 4 题（选择/填空/连线混合），答错即时给讲解，答对给进度反馈，最后结算星级并显示错题清单；配色米白+墨蓝+朱砂，图标用线性 SVG，不要 emoji。';
}
/* ---------- 视图 ---------- */
function viewToday(){
const left = daysLeft();
const ut = unitTotal();
const main = pickMain();
const gapN = S.gaps.filter(g=> !g.closed).length;
const openGaps = S.gaps.filter(g=> !g.closed).slice(0,3);
const tasksDone = TASKS.filter(t=> S.tasks[t.id]).length;
const weekDay = WEEK[new Date().getDay()];
const st = main ? (S.units[main.id]||{}) : {};
const n = main ? stepsDone(main.id) : 0;
const mainCard = main ? `
<div class="panel" style="border-color:${main.tone}44">
<div style="display:flex;gap:10px;align-items:flex-start">
<div style="flex:0 0 34px;width:34px;height:34px;border:1.5px solid ${main.tone};border-radius:6px;display:grid;place-items:center;font-family:var(--serif);font-size:15px;color:${main.tone}">${main.seal}</div>
<div style="flex:1;min-width:0">
<div class="tiny" style="color:${main.tone}">${main.sname} · ${main.no}${main.w>=5?' · 期末重点':''}</div>
<h3 style="font-family:var(--serif);font-size:17px;line-height:1.35;margin:2px 0 3px">${main.title}</h3>
<div class="tiny">${main.text}</div>
</div>
<button class="btn ghost sm" data-act="nextMain" style="flex:0 0 auto">换一个</button>
</div>
<div class="hr"></div>
<div class="steps">
${STEPS.map(s=>`<button class="step ${st[s.id]?'done':''}" data-act="step" data-unit="${main.id}" data-step="${s.id}">
<span class="box">${ICON.check}</span>
<div style="flex:1"><h3>${s.name}</h3><p>${s.hint}</p></div>
<span class="v">${st[s.id]?'已完成':'+'+s.v}</span>
</button>`).join('')}
</div>
<div style="display:flex;gap:8px;align-items:center;margin-top:10px">
<div style="flex:1"><div class="bar"><i style="width:${n/4*100}%;background:${main.tone}"></i></div></div>
<span class="tiny" style="flex:0 0 auto">${n}/4</span>
<button class="btn ghost sm" data-act="open" data-unit="${main.id}">看要点</button>
</div>
</div>`
: '<div class="panel tiny">41 个单元都走完一轮了。现在只在「查漏」里补最后的洞，别开新战线。</div>';
return `
<div class="hero">
<div class="hero-k">${cnDate(todayKey())} ${weekDay} · ${S.name}的期末作战图</div>
<div class="hero-num">${ left>=0 ? '<b>'+left+'</b><i>天后期末</i>' : '<b>·</b><i>期末已过，转入复盘</i>' }</div>
<div class="hero-sub">已通关 <em>${ut.done}</em> / ${ut.t} 个单元 · 待补漏洞 <em>${gapN}</em> 个</div>
<div class="metrics">
<div class="metric"><span>今日积分</span><b class="mono">${S.daily.pts}<small>/${S.cap}</small></b></div>
<div class="metric"><span>积分余额</span><b class="mono">${S.points}</b></div>
<div class="metric"><span>今日打卡</span><b class="mono">${tasksDone}<small>/${TASKS.length}</small></b></div>
</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">一</span><h2>今日主攻</h2><span class="sp"></span><span class="more">一个单元走到黑</span></div>
${mainCard}
</div>
<div class="sec">
<div class="sec-h"><span class="num">二</span><h2>今天先补的洞</h2><span class="sp"></span>
<button class="btn ghost sm" data-act="gapAdd">＋记漏洞</button></div>
<div class="panel">
${openGaps.length ? openGaps.map(g=>`<div class="gapitem">
<span class="sb" style="background:${colorOf(g.sid)}">${(subjOf(g.sid)||{}).seal||'漏'}</span>
<div class="tx">${g.text}<small>${(subjOf(g.sid)||{}).name||''}${g.uid?(' · '+((unitOf(g.uid)||{}).title||'')):''}</small></div>
<button class="cl" data-act="gapClose" data-id="${g.id}">弄懂了</button></div>`).join('')
: '<div class="emptystate">还没有登记的漏洞。做完一套卷子，把“哪一步没懂”记一条上来。</div>'}
${gapN>3? `<div class="hint">还有 ${gapN-3} 条在「查漏」里排着。</div>`:''}
</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">三</span><h2>每日打卡</h2><span class="sp"></span><span class="more">打卡分今日 ${S.daily.task}/${S.taskCap}</span></div>
<div class="panel">
${TASKS.map(t=>{
const on = !!S.tasks[t.id];
return `<div class="gapitem" style="border-bottom:1px dashed var(--line)">
<button class="btn ${on?'ghost':'sm'}" data-act="task" data-id="${t.id}" style="flex:0 0 auto;min-width:52px">${on?'已勾':'打卡'}</button>
<div class="tx" style="${on?'color:var(--ink3);text-decoration:line-through':''}">${t.name}
<small>${t.hint||('＋'+t.v+' 分')}</small></div>
<div class="cost">+${t.v}</div>
</div>`;
}).join('')}
</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">四</span><h2>零花钱</h2><span class="sp"></span><span class="more" data-act="nav" data-to="me">记账本 →</span></div>
${walletSummary()}
</div>`;
}
function gapUnit(g){
if(!g) return null;
return unitOf(g.uid) || { name:g.text, title:'', sid:g.sid, sname:(subjOf(g.sid)||{}).name||'', seal:(subjOf(g.sid)||{}).seal||'漏', tone:colorOf(g.sid), text:'', no:'', key:[], err:[] };
}
function flowCard(seal,label,u,step,hint){
if(!u) return '';
const done = (S.units[u.id]||{})[step];
return `<button class="flowcard" data-act="open" data-unit="${u.id}" style="border-color:${done?'rgba(51,88,76,.45)':'var(--line)'}">
<div class="tag" style="color:${u.tone}"><div class="stamp">${seal}</div></div>
<div class="bd">
<h3>${u.sname||''} · ${u.title||''}</h3>
<p>${u.no||''} ${u.text?('｜'+u.text):''}</p>
<div class="sub" style="color:${done?'var(--jade)':'var(--ink3)'}">${done?'这一环已勾掉':'点开做：'+hint}</div>
</div>
<div class="go">${ICON.chev}</div>
</button>`;
}
function viewMap(){
const sid = state.subj || 'all';
const q = (state.q||'').trim();
const lens = state.lens || 'subj';
if(lens==='asset') return viewWorkshop();
let list = allUnits();
if(sid!=='all') list = list.filter(u=> u.sid===sid);
if(q) list = list.filter(u=> (u.title+u.text+u.no+u.sname).indexOf(q)>=0);
const total = list.length, done = list.filter(u=> stepsDone(u.id)===4).length;
return `
<div class="sec" style="margin-top:10px">
<div class="seg">
<button class="${lens==='subj'?'on':''}" data-act="lens" data-v="subj">按学科看</button>
<button class="${lens==='asset'?'on':''}" data-act="lens" data-v="asset">资源工坊</button>
</div>
<div class="srch">
<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>
<input id="q" placeholder="搜单元、课名，例如 一元一次方程" value="${q.replace(/"/g,'&quot;')}">
</div>
<div class="subjbar">
<button class="sbtn ${sid==='all'?'on':''}" data-act="subj" data-v="all"><span class="sq" style="background:var(--ink)">全</span>全部</button>
${SUBJECTS.map(s=>`<button class="sbtn ${sid===s.id?'on':''}" data-act="subj" data-v="${s.id}">
<span class="sq" style="background:${s.tone}">${s.seal}</span>${s.name}</button>`).join('')}
</div>
<div class="panel" style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
<div style="flex:1">
<div class="tiny" style="margin-bottom:5px">本学期 ${total} 个单元，已通关 ${done} 个</div>
<div class="bar"><i style="width:${total? Math.round(done/total*100):0}%"></i></div>
</div>
<div style="text-align:right"><div class="tiny">四步全部勾完</div><div style="font-family:var(--serif);font-size:20px;color:var(--jade)">${total?Math.round(done/total*100):0}%</div></div>
</div>
<div class="unitlist">
${(()=>{
const grouped = sid==='all' && !q;
const groups = grouped
? SUBJECTS.map(s=>({s, us: list.filter(u=>u.sid===s.id)})).filter(g=>g.us.length)
: [{s: subjOf(sid)||{name:'',seal:'',tone:'var(--ink)'}, us:list}];
return groups.map(g=>{
const gd = g.us.filter(u=> stepsDone(u.id)===4).length;
const head = grouped ? `<div class="gh">
<span class="sq" style="background:${g.s.tone}">${g.s.seal}</span>
<b>${g.s.name}</b>
<span class="ln"></span>
<span class="gn">${gd}/${g.us.length} 通关</span>
</div>` : '';
const rows = g.us.map(u=>{
const n = stepsDone(u.id);
return `<button class="unit" data-act="open" data-unit="${u.id}">
<div class="seal" style="color:${u.tone}">${u.seal}</div>
<div class="bd">
<h3><span class="no">${u.no}</span>${u.title}</h3>
<p>${u.text}</p>
</div>
<div class="rt">
<div class="dots">${STEPS.map(st=>`<i class="dot ${((S.units[u.id]||{})[st.id])?'on':''}"></i>`).join('')}</div>
<div class="wt ${u.w>=5?'hot':''}">${n}/4 · 期末${u.w>=5?'重点':u.w>=4?'常考':'了解'}</div>
</div>
</button>`;
}).join('');
return head + rows;
}).join('') || '<div class="emptystate">没找到，换个词试试。</div>';
})()}
</div>
</div>`;
}
function viewWorkshop(){
const list = allUnits();
const idx = Number(state.ai||0);
const aid = ASSETS[idx].id;
const readyCount = {};
ASSETS.forEach(a=> readyCount[a.id] = list.filter(u=> (S.assets[u.id]||{})[a.id] && (S.assets[u.id]||{})[a.id].state==='ready').length);
const missing = list.filter(u=> !((S.assets[u.id]||{})[aid]||{}).state || (S.assets[u.id]||{})[aid].state!=='ready');
return `
<div class="sec" style="margin-top:10px">
<div class="seg">
<button class="${state.lens!=='asset'?'on':''}" data-act="lens" data-v="subj">按学科看</button>
<button class="${state.lens==='asset'?'on':''}" data-act="lens" data-v="asset">资源工坊</button>
</div>
<div class="panel">
<h3><span class="num">工</span>四类材料的储备</h3>
<div class="assetcount">
${ASSETS.map((a,i)=>`<div data-act="aic" data-v="${i}" style="${i===idx?'border-color:var(--jade);background:#F5FAF6':''}">
<b>${readyCount[a.id]}<span style="font-size:10px;color:var(--ink3)">/${list.length}</span></b>
<span>${a.name}</span></div>`).join('')}
</div>
<div class="hint">点上面的格子切换要做的材料类型；点下面的单元，会给你一段可以直接交给豆包的提示词，做完把链接贴回来，这里就变“已就绪”。</div>
</div>
<div class="sec-h" style="margin-top:16px"><span class="num">缺</span><h2>还差${ASSETS[idx].name}</h2><span class="sp"></span><span class="more">${missing.length} 个单元</span></div>
<div class="unitlist">
${missing.map(u=>`<button class="unit" data-act="asset" data-unit="${u.id}" data-asset="${aid}">
<div class="seal" style="color:${u.tone}">${u.seal}</div>
<div class="bd"><h3><span class="no">${u.no}</span>${u.title}</h3><p>${u.sname} · ${u.text}</p></div>
<div class="rt"><div class="wt">去生成</div></div>
</button>`).join('') || '<div class="emptystate">这一类的材料都齐了。</div>'}
</div>
</div>`;
}
function viewUnit(uid){
const u = unitOf(uid); if(!u) return '<div class="emptystate">单元不存在</div>';
const st = S.units[uid] || {};
const n = stepsDone(uid);
const errs = S.gaps.filter(g=> g.uid===uid && !g.closed);
const assets = S.assets[uid] || {};
return `
<div class="detail-h">
<button class="btn ghost sm" data-act="nav" data-to="map" style="margin-bottom:8px">← 回学习地图</button>
<div class="k" style="color:${u.tone}">${u.sname} · ${u.no}${u.w>=5?' · 期末重点':''}</div>
<h1>${u.title}</h1>
<div class="txt">${u.text}</div>
</div>
<div class="sec" style="margin-top:14px">
<div class="sec-h"><span class="num">步</span><h2>四步走</h2><span class="sp"></span><span class="more">${n}/4 已完成</span></div>
<div class="steps">
${STEPS.map(s=>`<button class="step ${st[s.id]?'done':''}" data-act="step" data-unit="${uid}" data-step="${s.id}">
<span class="box">${ICON.check}</span>
<div style="flex:1"><h3>${s.name}</h3><p>${s.hint}</p></div>
<span class="v">${st[s.id]?'已完成':'+'+s.v}</span>
</button>`).join('')}
</div>
${n===4? '<div class="hint" style="color:var(--jade)">这个单元四步走完了。去「查漏」登记一下还有没有没弄懂的。</div>':''}
<div class="panel" style="margin-top:10px;background:var(--card2)">
<h3><span class="num">预</span>预习怎么起步</h3>
<div class="tiny">${u.pre}</div>
</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">要</span><h2>复习要点</h2></div>
<div class="panel"><ul class="tick">${u.key.map(k=>`<li>${k}</li>`).join('')}</ul></div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">错</span><h2>这一单元最容易栽的地方</h2></div>
<div class="panel"><ul class="cross">${u.err.map(k=>`<li>${k}</li>`).join('')}</ul></div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">料</span><h2>四类材料</h2><span class="sp"></span><span class="more">点开可复制提示词</span></div>
<div class="assets">
${ASSETS.map(a=>{
const x = assets[a.id] || {};
const ready = x.state==='ready';
return `<button class="asset ${ready?'ready':''}" data-act="asset" data-unit="${uid}" data-asset="${a.id}">
<span class="seal">${a.seal}</span>
<span class="bd"><b>${a.name}</b><span>${ready? (x.note||'已就绪') : a.desc}</span></span>
</button>`;
}).join('')}
</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">漏</span><h2>这个单元的漏洞</h2><span class="sp"></span>
<button class="btn ghost sm" data-act="gapAddU" data-unit="${uid}">记一条</button></div>
<div class="panel">
${errs.length? errs.map(g=>`<div class="gapitem"><span class="sb" style="background:${colorOf(u.sid)}">${u.seal}</span>
<div class="tx">${g.text}<small>${cnAt(g.at)} 记</small></div>
<button class="cl" data-act="gapClose" data-id="${g.id}">已弄懂</button></div>`).join('')
: '<div class="emptystate">还没有记录。做完练习，把“想不通的那一步”写一条上来。</div>'}
</div>
</div>`;
}
function viewGaps(){
const left = daysLeft();
const open = S.gaps.filter(g=> !g.closed);
const closed = S.gaps.filter(g=> g.closed);
const bySubj = SUBJECTS.map(s=>{
const us = s.units; const done = us.filter(u=> stepsDone(u.id)===4).length;
return {s, done, t: us.length};
});
const rec = open.slice(0,3);
return `
<div class="hero" style="padding-bottom:14px">
<div class="hero-k">查缺补漏 · 只补有账的洞</div>
<div class="hero-num"><b>${open.length}</b><i>个漏洞待补</i></div>
<div class="hero-sub">距离期末 <em>${left>=0?left+' 天':'已结束'}</em> · 已消灭 <em>${closed.length}</em> 个</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">一</span><h2>今天先补这三条</h2><span class="sp"></span>
<button class="btn ghost sm" data-act="gapAdd">＋记漏洞</button></div>
<div class="panel">
${rec.length? rec.map(g=>`<div class="gapitem">
<span class="sb" style="background:${colorOf(g.sid)}">${(subjOf(g.sid)||{}).seal||'漏'}</span>
<div class="tx">${g.text}<small>${(subjOf(g.sid)||{}).name||''}${g.uid?(' · '+((unitOf(g.uid)||{}).title||'')):''}</small></div>
${g.uid? `<button class="cl ghost" data-act="open" data-unit="${g.uid}">回单元</button>`:''}
<button class="cl" data-act="gapClose" data-id="${g.id}">弄懂了</button>
</div>`).join('') : '<div class="emptystate">没有登记的漏洞。做完一套卷子，把错的题属于“哪一步没懂”记一条。</div>'}
${open.length>3? `<div class="hint">还有 ${open.length-3} 条排在后面，补完这几条再往下走。</div>`:''}
${open.length? '<div class="hint" style="margin-top:6px">补法：回那个单元把「复习要点」重读一遍 → 让它出 5 道同类题 → 做对 4 道再点“弄懂了”。</div>':''}
</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">二</span><h2>各科走到哪了</h2></div>
<div class="panel">
${bySubj.map(r=>`<div style="margin-bottom:10px">
<div class="rowline" style="border:0;padding:0 0 4px"><b>${r.s.name}</b><span>${r.done}/${r.t} 单元通关</span></div>
<div class="bar"><i style="width:${Math.round(r.done/r.t*100)}%;background:${r.s.tone}"></i></div>
</div>`).join('')}
</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">三</span><h2>模拟考记录</h2><span class="sp"></span>
<button class="btn ghost sm" data-act="examAdd">＋记一次</button></div>
<div class="panel">
${S.exams.length? S.exams.slice(0,6).map(e=>{
const rate = Math.round(e.score/e.full*100);
return `<div class="rowline"><b>${(subjOf(e.sid)||{}).name||''}</b>
<span>${e.score}/${e.full}　得分率 ${rate}%　${cnAt(e.at)}</span></div>`;
}).join('') : '<div class="emptystate">还没有记录。模考后记一次，比记“感觉考得还行”有用。</div>'}
<div class="hint">记 3 次以上就能看出哪一科在往上走、哪一科在掉。</div>
</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">四</span><h2>错题本</h2><span class="sp"></span>
<button class="btn ghost sm" data-act="misAdd">＋记错题</button></div>
<div class="panel">
${S.mistakes.length? S.mistakes.slice(0,8).map(m=>`<div class="gapitem">
<span class="sb" style="background:${colorOf(m.sid)}">${(subjOf(m.sid)||{}).seal||'错'}</span>
<div class="tx">${m.text}<small>${m.why||''}　${cnAt(m.at)}</small></div>
</div>`).join('') : '<div class="emptystate">空着。错题本不是抄题，是写“我当时怎么想的、错在哪一步”。</div>'}
</div>
</div>
${closed.length? `<div class="sec"><div class="sec-h"><span class="num">已</span><h2>补掉的洞（${closed.length}）</h2></div>
<div class="panel">${closed.slice(0,5).map(g=>`<div class="gapitem closed">
<span class="sb" style="background:var(--line2)">${(subjOf(g.sid)||{}).seal||'漏'}</span>
<div class="tx">${g.text}<small>已弄懂</small></div></div>`).join('')}</div></div>`:''}
`;
}