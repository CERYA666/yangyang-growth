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
