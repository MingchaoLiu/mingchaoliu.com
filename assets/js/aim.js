document.documentElement.classList.add('js');
(() => {
  const toggle = document.querySelector('.menu-toggle'), nav = document.getElementById('primary-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => { const open = nav.classList.toggle('is-open'); toggle.setAttribute('aria-expanded', String(open)); });
    nav.addEventListener('keydown', e => { if(e.key==='Escape'){nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded','false'); toggle.focus();} });
    nav.addEventListener('click', e => { if(e.target.closest('a')){nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded','false');} });
  }
  const filters = document.querySelector('.publication-filters');
  if (!filters) return;
  const groups = Array.from(document.querySelectorAll('.pub-group'));
  const search = document.querySelector('#paper-search'), year = document.querySelector('#paper-year'), topic = document.querySelector('#paper-topic'), count = document.querySelector('#paper-count');
  const total = groups.reduce((a,g)=>a+g.querySelectorAll('li[data-topics]').length,0);
  groups.forEach(g => { const option=document.createElement('option'); option.value=g.dataset.year;option.textContent=g.dataset.year;year.appendChild(option); });
  const normal = s => s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'');
  function apply(){let n=0;const words=normal(search.value.trim()).split(/\s+/).filter(Boolean);groups.forEach(g=>{let visible=0;g.querySelectorAll('li[data-topics]').forEach(li=>{const hay=normal(li.textContent);const match=(!year.value||g.dataset.year===year.value)&&(!topic.value||li.dataset.topics.split(' ').includes(topic.value))&&words.every(w=>hay.includes(w));li.hidden=!match;if(match)visible++;});g.hidden=visible===0;n+=visible;});count.textContent=n+' of '+total+' records'+(n?'':'. Try a different search or clear the filters.');}
  search.addEventListener('input',apply);year.addEventListener('change',apply);topic.addEventListener('change',apply);
  document.querySelector('#paper-reset').addEventListener('click',()=>{search.value='';year.value='';topic.value='';apply();search.focus();});
  if (navigator.clipboard && navigator.clipboard.writeText){groups.forEach(g=>g.querySelectorAll('li[data-topics]').forEach(li=>{const citation=li.textContent.trim().replace(/\s+/g,' ');const b=document.createElement('button');b.type='button';b.className='citation-copy';b.textContent='Copy citation';b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(citation);b.textContent='Copied';setTimeout(()=>b.textContent='Copy citation',1500);}catch{b.textContent='Copy unavailable';}});li.appendChild(b);}));}
  filters.hidden=false;apply();
})();

// A manually controlled research showcase; no auto-rotation or distracting motion.
(() => {
  const gallery=document.querySelector('.exhibition');
  if(!gallery)return;
  const controls=gallery.querySelector('.exhibition-controls');
  const buttons=[...gallery.querySelectorAll('[data-show-slide]')];
  const slides=[...gallery.querySelectorAll('[data-slide]')];
  function show(index){slides.forEach(s=>s.hidden=Number(s.dataset.slide)!==index);buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.showSlide)===index)));}
  buttons.forEach((b,i)=>{b.addEventListener('click',()=>show(i));b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;show(next);buttons[next].focus();});});
  controls.hidden=false;show(0);
})();

(() => {function openCover(){if(location.hash.endsWith('cover-gallery')){const d=document.getElementById('cover-gallery');if(d)d.open=true;}}window.addEventListener('hashchange',openCover);openCover();})();
