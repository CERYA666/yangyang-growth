function viewShop(){
const pend = S.orders.filter(o=> o.state==='pending');
const okd = S.orders.filter(o=> o.state==='approved');
return `
<div class="hero" style="padding-bottom:14px">
<div class="hero-k">积分兑换 · 学习换来的，才花得心安</div>
<div class="hero-num"><b>${S.points}</b><i>可用积分</i></div>
<div class="hero-sub">今日已挣 <em>${S.daily.pts}</em> 分 · 待家长确认 <em>${pend.length}</em> 项</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">兑</span><h2>能换什么</h2><span class="sp"></span><span class="more">提交后等家长点确认</span></div>
<div class="panel">
${SHOP.map(it=>{
const can = S.points>=it.cost;
return `<div class="shopitem">
<div class="bd"><b>${it.name}</b>${it.note?`<p>${it.note}</p>`:''}</div>
<div class="cost">${it.cost}<i> 分</i></div>
<button class="btn sm ${can?'':'ghost'}" data-act="order" data-id="${it.id}" ${can?'':'disabled'}>${can?'兑换':'缺 '+(it.cost-S.points)+' 分'}</button>
</div>`;}).join('')}
</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">单</span><h2>兑换记录</h2></div>
<div class="panel">
${(S.orders.length? S.orders.slice(0,8).map(o=>`<div class="rowline">
<b>${o.item}</b>
<span>${o.state==='pending'?'待确认':o.state==='approved'?'已批准':o.state==='rejected'?'已驳回':'—'}　${o.cost} 分　${cnAt(o.at)}</span>
</div>`).join('') : '<div class="emptystate">还没有兑换过。</div>')}
</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">规</span><h2>积分怎么来</h2></div>
<div class="panel">
<div class="tiny">
· 单元四步：预习 +1、听懂 +1、复习 +2、查漏 +2，一个单元满 6 分<br>
· 每日打卡（运动、作业、背诵、同步、笔记、周测）：今日最多 <b>${S.taskCap}</b> 分<br>
· 每天全部加起来封顶 <b>${S.cap}</b> 分，挣满就停，不鼓励熬夜刷分<br>
· 家长驳回的兑换不扣分；确认后才扣
</div>
</div>
</div>
${pend.length? `<div class="sec"><div class="sec-h"><span class="num">审</span><h2>家长审核</h2><span class="sp"></span><span class="more">点按钮先输四位密码</span></div>
<div class="panel">${pend.map(o=>`<div class="rowline"><b>${o.item}</b>
<span>${o.cost} 分</span>
<button class="btn sm" data-act="approvePin" data-id="${o.id}">批准</button>
<button class="btn ghost sm" data-act="rejectPin" data-id="${o.id}">驳回</button></div>`).join('')}</div></div>`:''}
`;
}
function walletSummary(){
const m = todayKey().slice(0,7);
const inc = S.wallet.income.filter(x=> dkey(x.at).slice(0,7)===m).reduce((a,b)=> a+b.v, 0);
const out = S.wallet.expense.filter(x=> dkey(x.at).slice(0,7)===m).reduce((a,b)=> a+b.v, 0);
const today = S.wallet.income.filter(x=> dkey(x.at)===todayKey()).reduce((a,b)=> a+b.v, 0);
return `<div class="ledger">
<div class="cell"><span>今日收入</span><b class="in mono">+${today.toFixed(1)}</b></div>
<div class="cell"><span>本月收入</span><b class="in mono">+${inc.toFixed(1)}</b></div>
<div class="cell"><span>本月结余</span><b class="mono">${(inc-out).toFixed(1)}</b></div>
</div>`;
}
function viewMe(){
const ut = unitTotal();
const pct = Math.round(ut.done/ut.t*100);
const m = todayKey().slice(0,7);
const inc = S.wallet.income.filter(x=> dkey(x.at).slice(0,7)===m);
const exp = S.wallet.expense.filter(x=> dkey(x.at).slice(0,7)===m);
const sumInc = inc.reduce((a,b)=> a+b.v,0), sumExp = exp.reduce((a,b)=> a+b.v,0);
return `
<div class="panel" style="margin-top:12px;display:flex;gap:12px;align-items:center">
<div style="flex:0 0 52px;width:52px;height:52px;border:1.5px solid var(--seal);border-radius:8px;display:grid;place-items:center;font-family:var(--serif);font-size:24px;color:var(--seal)">阳</div>
<div style="flex:1">
<h2 style="font-size:18px">${S.name}</h2>
<div class="tiny">七年级上 · 人教版 2024 版 · 期末 ${cnDate(S.examDate)}</div>
</div>
<div style="text-align:right"><div style="font-family:var(--serif);font-size:24px;color:var(--jade)">${pct}%</div><div class="tiny">地图通关</div></div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">账</span><h2>零花钱</h2><span class="sp"></span>
<button class="btn ghost sm" data-act="expAdd">＋记支出</button></div>
<div class="panel">
<div class="ledger">
<div class="cell"><span>本月收入</span><b class="in mono">+${sumInc.toFixed(1)}</b></div>
<div class="cell"><span>本月支出</span><b class="out mono">−${sumExp.toFixed(1)}</b></div>
<div class="cell"><span>结余</span><b class="mono">${(sumInc-sumExp).toFixed(1)}</b></div>
</div>
<div class="hr"></div>
<div class="tiny" style="margin-bottom:6px">收入项（每项每天一次）</div>
${INCOME.map(i=>{
const done = S.wallet.income.some(x=> x.id===i.id && dkey(x.at)===todayKey());
return `<div class="rowline"><b>${i.name}</b><span>${i.v} 元</span>
<button class="btn ${done?'ghost':'sm'}" data-act="income" data-id="${i.id}" ${done?'disabled':''}>${done?'已记':'记一笔'}</button></div>`;
}).join('')}
${(inc.length+exp.length)? `<div class="hr"></div><div class="tiny" style="margin-bottom:4px">最近流水</div>
${inc.concat(exp).sort((a,b)=> b.at-a.at).slice(0,6).map(x=>`<div class="rowline">
<span>${cnAt(x.at)} ${x.name}</span><b style="color:${x.v>0?'var(--jade)':'var(--seal)'}">${x.v>0?'+':''}${x.v.toFixed(1)}</b></div>`).join('')}`:''}
</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">规</span><h2>这个学园的规矩</h2></div>
<div class="panel"><div class="tiny">
1. 积分只认“走完四步”和“补掉漏洞”，不认“坐了两个小时”。<br>
2. 每天封顶 ${S.cap} 分，挣满了就停，剩下的时间去睡觉。<br>
3. 兑换要家长确认，游戏时长只在作业完成后生效。<br>
4. 漏洞和错题是给自己看的，写得越具体越有用。<br>
5. 期末前不追新进度，先把已学过的单元四步走完。
</div></div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">设</span><h2>设置与数据</h2></div>
<div class="panel">
<div class="rowline"><b>期末日期</b><span>${cnDate(S.examDate)}</span>
<button class="btn ghost sm" data-act="setExam">改</button></div>
<div class="rowline"><b>每日积分上限</b><span>${S.cap} 分</span>
<button class="btn ghost sm" data-act="setCap">改</button></div>
<div class="rowline"><b>家长模式</b><span>四位密码</span>
<button class="btn ghost sm" data-act="pin">进入</button></div>
<div class="rowline"><b>备份数据</b><span>导出为文件</span>
<button class="btn ghost sm" data-act="export">导出</button></div>
<div class="rowline"><b>恢复数据</b><span>导入备份文件</span>
<button class="btn ghost sm" data-act="import">导入</button></div>
</div>
<div class="hint">数据存在这台设备的浏览器里。换手机、清缓存前先导出一份。</div>
</div>
<div class="sec">
<div class="sec-h"><span class="num">关</span><h2>关于</h2></div>
<div class="panel"><div class="tiny">
阳阳成长学园 · 期末作战版。教材范围按人教版 / 统编版 2024 年版七年级上册整理；单元划分与课文、章节名称以教材目录为准，考点与易错点为复习归纳，不等于考试命题。<br>
建议用法：每天打开「今日」，只做“今日主攻”那一个单元的四步；四步没走完不换单元。晚上去「查漏」记一条漏洞或错题，周末记一次模考。
</div></div>
</div>`;
}
/* ---------- 交互 ---------- */
const state = { route:'today', subj:'all', q:'', lens:'subj', ai:0, uid:'', focusQ:null };
function go(route){ state.route = route; location.hash = '#'+route; render(); window.scrollTo({top:0}); }
function render(){
const app = document.getElementById('app');
const r = state.route;
let html = '';
if(r.indexOf('unit:')===0) html = viewUnit(r.slice(5));
else if(r==='map') html = viewMap();
else if(r==='gaps') html = viewGaps();
else if(r==='shop') html = viewShop();
else if(r==='me') html = viewMe();
else html = viewToday();
app.innerHTML = html;
const q = document.getElementById('q');
if(q){
q.oninput = ()=>{
state.q = q.value;
const pos = q.selectionStart;
clearTimeout(qT);
qT = setTimeout(()=>{ state.focusQ = pos; render(); }, 180);
};
}
if(state.focusQ != null){
const q2 = document.getElementById('q');
if(q2){ q2.focus(); try{ q2.setSelectionRange(state.focusQ, state.focusQ); }catch(e){} }
state.focusQ = null;
}
document.querySelectorAll('.navitem').forEach(n=> n.classList.toggle('on', n.dataset.to === (r.indexOf('unit:')===0?'map':r)));
save();
}
let qT = null;
function handle(act, d, node){
switch(act){
case 'nav': go(d.to); break;
case 'open': go('unit:'+d.unit); break;
case 'subj': state.subj = d.v; render(); break;
case 'lens': state.lens = d.v; render(); break;
case 'aic': state.ai = Number(d.v); render(); break;
case 'nextMain': nextMain(); break;
case 'step': toggleStep(d.unit, d.step); break;
case 'task': doTask(d.id); break;
case 'asset': assetSheet(d.unit, d.asset); break;
case 'gapAdd': gapSheet(); break;
case 'gapAddU': gapSheet(d.unit); break;
case 'gapClose': closeGap(d.id); break;
case 'misAdd': misSheet(); break;
case 'examAdd': examSheet(); break;
case 'order': orderItem(d.id); break;
case 'approve': approveOrder(d.id, true); break;
case 'reject': approveOrder(d.id, false); break;
case 'approvePin': pinSheet(()=>{ approveOrder(d.id, true); }); break;
case 'rejectPin': pinSheet(()=>{ approveOrder(d.id, false); }); break;
case 'income': addIncome(d.id); break;
case 'expAdd': expSheet(); break;
case 'pin': pinSheet(); break;
case 'setExam': examDateSheet(); break;
case 'setCap': capSheet(); break;
case 'export': exportData(); break;
case 'import': importData(); break;
}
}
function toggleStep(uid, stepId){
const u = S.units[uid] || (S.units[uid] = {});
if(u[stepId]){
u[stepId] = false; save(); toast('已取消这一环（积分不退，想清楚了再点）'); render(); return;
}
const st = STEPS.find(x=> x.id===stepId);
const got = earn(st.v, '单元 '+stepId+' · '+(unitOf(uid)||{}).title, false);
u[stepId] = true; save();
if(got) toast('+'+got+' 分 · '+st.name+(got<st.v? '（今日封顶）':'')+'记上了');
render();
}
function doTask(id){
const t = TASKS.find(x=> x.id===id);
if(!t) return;
if(S.tasks[id]){ S.tasks[id]=false; save(); render(); return; }
const got = earn(t.v, '打卡 · '+t.name, true);
S.tasks[id] = true; save();
toast(got? ('+'+got+' 分 · '+t.name) : '今日打卡分已满，这条先记着');
render();
}
function assetSheet(uid, aid){
const u = unitOf(uid); const a = ASSETS.find(x=> x.id===aid);
const cur = (S.assets[uid]||{})[aid] || {};
const p = promptFor(u, aid);
openSheet(`
<h3>${a.name} · ${u.title}</h3>
<div class="sub">${u.sname} ${u.no}｜${a.desc}</div>
<div class="field"><label>交给豆包的提示词（可改）</label><div class="promptbox" id="pb">${p}</div></div>
<div class="two">
<button class="btn ghost" data-act="copyP">复制提示词</button>
<button class="btn" data-act="markReady">标记已就绪</button>
</div>
<div class="hr"></div>
<div class="field"><label>链接或文件名（做好的东西放哪了）</label>
<input id="alink" placeholder="例如 飞书文档链接 / 文件名" value="${cur.link||''}">
</div>
<div class="field"><label>一句备注</label>
<input id="anote" placeholder="例如 12 页，含知识结构图" value="${(cur.note||'').replace(/"/g,'&quot;')}">
</div>
<div class="sheet-acts"><button class="btn ghost" data-act="clearAsset">清空</button>
<button class="btn seal" data-act="saveAsset">保存</button></div>
<div class="hint">建议顺序：先做「教案」定结构，再拿教案去做「课件」，然后出「视频」和「互动」。做完一个单元再往下走，不要一口气全排。</div>
`);
const r = document.getElementById('sheet');
r.querySelector('[data-act="copyP"]').onclick = ()=> copyText(p);
r.querySelector('[data-act="markReady"]').onclick = ()=> { saveAsset(uid, aid, 'ready'); };
r.querySelector('[data-act="saveAsset"]').onclick = ()=> { saveAsset(uid, aid, 'ready'); };
r.querySelector('[data-act="clearAsset"]').onclick = ()=> { saveAsset(uid, aid, ''); };
}
function copyText(t){
if(navigator.clipboard && navigator.clipboard.writeText){
navigator.clipboard.writeText(t).then(()=> toast('提示词已复制，去豆包粘贴'), ()=> legacyCopy(t));
} else legacyCopy(t);
}
function legacyCopy(t){
const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta);
ta.select(); try{ document.execCommand('copy'); toast('提示词已复制'); }catch(e){ toast('复制失败，长按选中文本复制'); }
ta.remove();
}
function saveAsset(uid, aid, stateStr){
S.assets[uid] = S.assets[uid] || {};
const link = (document.getElementById('alink')||{}).value || '';
const note = (document.getElementById('anote')||{}).value || '';
if(!stateStr){ delete S.assets[uid][aid]; }
else S.assets[uid][aid] = { state: stateStr, link, note, at: Date.now() };
save(); closeSheet(); toast(stateStr? '已标记就绪' : '已清空'); render();
}
function gapSheet(uid){
openSheet(`
<h3>记一条漏洞</h3>
<div class="sub">写“哪一步没懂”，不要写“这科不好”。</div>
<div class="field"><label>学科</label><select id="gsid">
${SUBJECTS.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</select></div>
<div class="field"><label>落在哪个单元（可不选）</label><select id="gunit"></select></div>
<div class="field"><label>具体是什么</label>
<textarea id="gtext" placeholder="例如：一元一次方程去分母时，右边那个 3 忘了乘 2"></textarea></div>
<div class="sheet-acts"><button class="btn ghost" data-act="cancel">取消</button>
<button class="btn seal" data-act="doGap">记上</button></div>
`);
const r = document.getElementById('sheet');
const fillUnits = ()=>{
const sid = r.querySelector('#gsid').value;
const us = (SUBJECTS.find(s=>s.id===sid)||{units:[]}).units;
r.querySelector('#gunit').innerHTML = '<option value="">不指定（就记在这科）</option>'
+ us.map(u=>`<option value="${u.id}">${u.no} ${u.title}</option>`).join('');
};
if(uid) r.querySelector('#gsid').value = (unitOf(uid)||{}).sid || 'sx';
fillUnits();
if(uid){ r.querySelector('#gunit').value = uid; }
r.querySelector('#gsid').onchange = fillUnits;
r.querySelector('[data-act="cancel"]').onclick = closeSheet;
r.querySelector('[data-act="doGap"]').onclick = ()=>{
const t = r.querySelector('#gtext').value.trim(); if(!t){ toast('写一句具体的'); return; }
S.gaps.unshift({ id:'g'+Date.now(), sid: r.querySelector('#gsid').value, uid: r.querySelector('#gunit').value||'', text:t, at:Date.now(), closed:false });
save(); closeSheet(); render(); toast('记下了，去「查漏」补它');
};
}
function closeGap(id){
const g = S.gaps.find(x=> x.id===id); if(!g) return;
g.closed = true; g.closedAt = Date.now();
const ok = earn(1, '补掉漏洞 · '+g.text.slice(0,12), false);
save(); render(); toast(ok? '+1 分 · 这条补掉了' : '补掉了（今日分已满）');
}
function misSheet(){
openSheet(`
<h3>记一道错题</h3>
<div class="sub">不抄全文，只写“考的什么、我当时错在哪”。</div>
<div class="field"><label>学科</label><select id="msid">
${SUBJECTS.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</select></div>
<div class="field"><label>这道题考什么</label><input id="mtext" placeholder="例如：数轴上两点距离，求｜a−b｜"></div>
<div class="field"><label>错在哪一步</label><select id="mwhy">
<option>概念没弄清</option><option>审题漏条件</option><option>计算出错</option>
<option>记不住（背诵类）</option><option>步骤跳步</option><option>看错单位/符号</option></select></div>
<div class="sheet-acts"><button class="btn ghost" data-act="cancel">取消</button>
<button class="btn seal" data-act="doMis">记上</button></div>
`);
const r = document.getElementById('sheet');
r.querySelector('[data-act="cancel"]').onclick = closeSheet;
r.querySelector('[data-act="doMis"]').onclick = ()=>{
const t = r.querySelector('#mtext').value.trim(); if(!t){ toast('写一句'); return; }
S.mistakes.unshift({ id:'m'+Date.now(), sid: r.querySelector('#msid').value, text:t, why: r.querySelector('#mwhy').value, at:Date.now() });
save(); closeSheet(); render(); toast('记到错题本了');
};
}
function examSheet(){
openSheet(`
<h3>记一次模考</h3>
<div class="sub">记分数和满分，才看得出走势。</div>
<div class="field"><label>学科</label><select id="esid">
${SUBJECTS.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</select></div>
<div class="two">
<div class="field"><label>得分</label><input id="escore" type="number" inputmode="decimal" placeholder="86"></div>
<div class="field"><label>满分</label><input id="efull" type="number" inputmode="decimal" value="100"></div>
</div>
<div class="sheet-acts"><button class="btn ghost" data-act="cancel">取消</button>
<button class="btn seal" data-act="doExam">记上</button></div>
`);
const r = document.getElementById('sheet');
r.querySelector('[data-act="cancel"]').onclick = closeSheet;
r.querySelector('[data-act="doExam"]').onclick = ()=>{
const sc = Number(r.querySelector('#escore').value), fu = Number(r.querySelector('#efull').value)||100;
if(!sc){ toast('填个分数'); return; }
S.exams.unshift({ id:'e'+Date.now(), sid: r.querySelector('#esid').value, score:sc, full:fu, at:Date.now() });
save(); closeSheet(); render(); toast('记上了');
};
}
function orderItem(id){
const it = SHOP.find(x=> x.id===id); if(!it) return;
if(S.points < it.cost){ toast('积分不够，还差 '+(it.cost-S.points)); return; }
S.orders.unshift({ id:'o'+Date.now(), item:it.name, cost:it.cost, state:'pending', at:Date.now() });
save(); render(); toast('已提交，等家长确认');
}
function approveOrder(id, ok){
const o = S.orders.find(x=> x.id===id); if(!o) return;
if(ok){
if(S.points < o.cost){ toast('积分不够扣了'); return; }
S.points -= o.cost; o.state='approved';
S.ledger.unshift({ at:Date.now(), v:-o.cost, reason:'兑换 · '+o.item });
toast('已批准，扣 '+o.cost+' 分');
} else { o.state='rejected'; toast('已驳回，不扣分'); }
save(); render();
}
function addIncome(id){
const it = INCOME.find(x=> x.id===id); if(!it) return;
if(S.wallet.income.some(x=> x.id===id && dkey(x.at)===todayKey())){ toast('这项今天记过了'); return; }
S.wallet.income.unshift({ id, name:it.name, v:it.v, at:Date.now() });
save(); render(); toast('+'+it.v+' 元');
}
function expSheet(){
openSheet(`
<h3>记一笔支出</h3>
<div class="field"><label>花在哪</label><input id="ename" placeholder="例如 文具 8 元"></div>
<div class="field"><label>金额（元）</label><input id="eval" type="number" inputmode="decimal" placeholder="8"></div>
<div class="sheet-acts"><button class="btn ghost" data-act="cancel">取消</button>
<button class="btn seal" data-act="doExp">记上</button></div>
`);
const r = document.getElementById('sheet');
r.querySelector('[data-act="cancel"]').onclick = closeSheet;
r.querySelector('[data-act="doExp"]').onclick = ()=>{
const n = r.querySelector('#ename').value.trim() || '支出';
const v = Number(r.querySelector('#eval').value); if(!v){ toast('填金额'); return; }
S.wallet.expense.unshift({ name:n, v, at:Date.now() });
save(); closeSheet(); render(); toast('记上了');
};
}
function pinSheet(after){
openSheet(`
<h3>家长模式</h3>
<div class="sub">四位数字。默认 0000，第一次进来请改掉。</div>
<div class="pinrow"><input id="p1" maxlength="1" inputmode="numeric"><input id="p2" maxlength="1" inputmode="numeric">
<input id="p3" maxlength="1" inputmode="numeric"><input id="p4" maxlength="1" inputmode="numeric"></div>
<div class="sheet-acts"><button class="btn ghost" data-act="cancel">取消</button>
<button class="btn seal" data-act="doPin">确认</button></div>
<div class="hint">${after? '通过后执行刚才那一下。' : '家长模式里可以：批准兑换、改每日上限、改期末日期、导出数据。'}</div>
`);
const r = document.getElementById('sheet');
const boxes = ['p1','p2','p3','p4'].map(k=> r.querySelector('#'+k));
boxes.forEach((b,i)=> b.oninput = ()=>{ if(b.value && boxes[i+1]) boxes[i+1].focus(); });
r.querySelector('[data-act="cancel"]').onclick = closeSheet;
r.querySelector('[data-act="doPin"]').onclick = ()=>{
const v = boxes.map(b=> b.value).join('');
if(v === S.pin){ closeSheet(); after? after() : parentSheet(); }
else toast('密码不对');
};
}
function parentSheet(){
const pend = S.orders.filter(o=> o.state==='pending');
openSheet(`
<h3>家长面板</h3>
<div class="sub">只在这里做三件事：批兑换、定上限、核日期。</div>
${pend.length? `<div class="panel" style="margin-bottom:10px">${pend.map(o=>`<div class="rowline"><b>${o.item}</b><span>${o.cost} 分</span>
<button class="btn sm" data-act="approve" data-id="${o.id}">批准</button>
<button class="btn ghost sm" data-act="reject" data-id="${o.id}">驳回</button></div>`).join('')}</div>`
: '<div class="tiny">没有待批的兑换。</div>'}
<div class="hr"></div>
<div class="field"><label>每日积分上限</label><input id="pcap" type="number" value="${S.cap}"></div>
<div class="field"><label>期末日期</label><input id="pexam" type="date" value="${S.examDate}"></div>
<div class="field"><label>新密码（留空不改）</label><input id="ppin" maxlength="4" inputmode="numeric" placeholder="四位数字"></div>
<div class="sheet-acts"><button class="btn ghost" data-act="cancel">关闭</button>
<button class="btn seal" data-act="psave">保存</button></div>
<div class="hint">上限建议 8–12 分。太低会摆烂，太高会拿分换游戏。</div>
`);
const r = document.getElementById('sheet');
r.querySelector('[data-act="cancel"]').onclick = closeSheet;
r.querySelectorAll('[data-act="approve"],[data-act="reject"]').forEach(b=> b.onclick = ()=>{
approveOrder(b.dataset.id, b.dataset.act==='approve'); closeSheet();
});
r.querySelector('[data-act="psave"]').onclick = ()=>{
const c = Number(r.querySelector('#pcap').value); if(c>=4 && c<=30) S.cap = c;
const ex = r.querySelector('#pexam').value; if(ex) S.examDate = ex;
const np = r.querySelector('#ppin').value.trim(); if(/^\d{4}$/.test(np)) S.pin = np;
save(); closeSheet(); render(); toast('已保存');
};
}
function examDateSheet(){
openSheet(`<h3>改期末日期</h3><div class="sub">班主任通知后按实际填。</div>
<div class="field"><label>期末第一天</label><input id="exd" type="date" value="${S.examDate}"></div>
<div class="sheet-acts"><button class="btn ghost" data-act="cancel">取消</button>
<button class="btn seal" data-act="ok">保存</button></div>`);
const r = document.getElementById('sheet');
r.querySelector('[data-act="cancel"]').onclick = closeSheet;
r.querySelector('[data-act="ok"]').onclick = ()=>{ const v=r.querySelector('#exd').value; if(v) S.examDate=v; save(); closeSheet(); render(); toast('改好了'); };
}
function capSheet(){
openSheet(`<h3>改每日积分上限</h3><div class="sub">上限 = 一天最多能挣多少，防刷分也防摆烂。</div>
<div class="field"><label>每天最多</label><input id="cp" type="number" value="${S.cap}"></div>
<div class="sheet-acts"><button class="btn ghost" data-act="cancel">取消</button>
<button class="btn seal" data-act="ok">保存</button></div>`);
const r = document.getElementById('sheet');
r.querySelector('[data-act="cancel"]').onclick = closeSheet;
r.querySelector('[data-act="ok"]').onclick = ()=>{ const v=Number(r.querySelector('#cp').value); if(v>=4&&v<=30) S.cap=v; save(); closeSheet(); render(); toast('改好了'); };
}
function exportData(){
const blob = new Blob([JSON.stringify(S,null,2)], {type:'application/json'});
const a = document.createElement('a');
a.href = URL.createObjectURL(blob);
a.download = '阳阳成长学园-备份-'+todayKey()+'.json';
a.click(); setTimeout(()=> URL.revokeObjectURL(a.href), 3000);
toast('已导出备份');
}
function importData(){
const inp = document.createElement('input'); inp.type='file'; inp.accept='.json,application/json';
inp.onchange = ()=>{
const f = inp.files[0]; if(!f) return;
const rd = new FileReader();
rd.onload = ()=>{ try{ const o = JSON.parse(rd.result); S = Object.assign(blank(), o); save(); render(); toast('已恢复'); }catch(e){ toast('文件读不了'); } };
rd.readAsText(f);
};
inp.click();
}
/* ---------- 启动 ---------- */
function boot(){
load();
const h = (location.hash||'').replace('#','');
if(h) state.route = h;
if(!S.seeded){
S.seeded = {v7:true};
S.ledger.unshift({ at:Date.now(), v:0, reason:'开学园 7.0（期末作战版）' });
save();
}
render();
window.addEventListener('hashchange', ()=>{ const r=(location.hash||'').replace('#','')||'today'; state.route=r; render(); });
document.body.addEventListener('click', ev=>{
const n = ev.target.closest('[data-act]');
if(!n || n.closest('#sheet') || n.dataset.act==='nav') return;
handle(n.dataset.act, n.dataset, n);
});
document.body.addEventListener('click', ev=>{
const n = ev.target.closest('[data-act="nav"]');
if(!n) return;
go(n.dataset.to);
});
}
document.addEventListener('DOMContentLoaded', boot);