/* 弹层修复层 —— 必须在 app-1.js / app-2.js 之后加载。
   原来 openSheet 用 requestAnimationFrame 才加 .on，closeSheet 延时 240ms 才清空内容；
   “关掉一个弹层、马上又开另一个”（典型：家长密码确认 → 家长面板）时两者相撞，
   会留下一个空的、却仍带 .on 的弹层，盖住底部导航，点不动页签。
   这里改成：同步加类、立即清空并隐藏；再开时重新显示。 */
window.openSheet = function(html){
  let m = document.getElementById('mask'), sh = document.getElementById('sheet');
  if(!m){ m = document.createElement('div'); m.id='mask'; m.className='mask'; document.body.appendChild(m); }
  if(!sh){ sh = document.createElement('div'); sh.id='sheet'; sh.className='sheet'; document.body.appendChild(sh); }
  if(html==null) return;
  sh.innerHTML = '<div class="grab"></div>' + html;
  sh.style.display = 'block';
  m.classList.add('on'); sh.classList.add('on');
  m.onclick = window.closeSheet;
  sh.querySelectorAll('[data-act]').forEach(function(node){
    node.onclick = function(){ window.handle(node.dataset.act, node.dataset, node); };
  });
};
window.closeSheet = function(){
  const m = document.getElementById('mask'), sh = document.getElementById('sheet');
  if(m) m.classList.remove('on');
  if(sh){ sh.classList.remove('on'); sh.innerHTML=''; sh.style.display='none'; }
};
