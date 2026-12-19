document.documentElement.classList.add('js');
// Open off-site resources separately; keep internal navigation in the same tab.
document.querySelectorAll('a[href]').forEach(a=>{
  const href=a.getAttribute('href');
  if(!/^https?:/i.test(href) && !href.startsWith('//'))return;
  try {
    const url=new URL(href,location.href);
    if(url.origin!==location.origin && !['mingchaoliu.com','www.mingchaoliu.com'].includes(url.hostname)){
      a.target='_blank';a.rel=[...new Set((a.rel+' noopener noreferrer').trim().split(/\s+/))].join(' ');
    }
  } catch {}
});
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
  filters.hidden=false;apply();
})();

// Native horizontal scrolling: touch, trackpad, keyboard, mouse drag and buttons.
(() => {
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion=reduced?'instant':'smooth';
  function drag(track,allowLinks=false){
    let pointer=null,x=0,y=0,left=0,moved=false,suppressClick=false;
    track.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='mouse'||e.button!==0||e.target.closest(allowLinks?'button':'a,button'))return;
      suppressClick=false;
      pointer=e.pointerId;x=e.clientX;y=e.clientY;left=track.scrollLeft;moved=false;
    });
    track.addEventListener('pointermove',e=>{
      if(pointer!==e.pointerId)return;
      if(!moved && Math.abs(e.clientX-x)>7 && Math.abs(e.clientX-x)>Math.abs(e.clientY-y)){moved=true;track.classList.add('dragging');track.setPointerCapture(pointer);}
      if(moved){e.preventDefault();track.scrollLeft=left+x-e.clientX;}
    });
    function end(e){if(pointer!==e.pointerId)return;pointer=null;if(moved){suppressClick=true;track.classList.remove('dragging');const kids=[...track.children];const nearest=kids.reduce((a,b)=>Math.abs(a.offsetLeft-kids[0].offsetLeft-track.scrollLeft)<Math.abs(b.offsetLeft-kids[0].offsetLeft-track.scrollLeft)?a:b);track.scrollTo({left:nearest.offsetLeft-kids[0].offsetLeft,behavior:motion});}moved=false;}
    track.addEventListener('pointerup',end);track.addEventListener('pointercancel',end);track.addEventListener('pointerleave',e=>{if(!moved)pointer=null});
    track.addEventListener('dragstart',e=>e.preventDefault());
    if(allowLinks)track.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopPropagation();suppressClick=false;}},true);
  }
  const gallery=document.querySelector('.exhibition');
  if(gallery){
    const track=gallery.querySelector('.exhibition-frame'),controls=gallery.querySelector('.exhibition-controls');
    const buttons=[...controls.querySelectorAll('[data-show-slide]')],slides=[...track.querySelectorAll('[data-slide]')];
    const prev=gallery.querySelector('.gallery-prev'),next=gallery.querySelector('.gallery-next');
    let active=0;
    function update(){if(!track.clientWidth)return;active=Math.min(slides.length-1,Math.max(0,Math.round(track.scrollLeft/track.clientWidth)));buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));}
    function show(i){i=(i+slides.length)%slides.length;track.scrollTo({left:slides[i].offsetLeft-slides[0].offsetLeft,behavior:motion});}
    buttons.forEach((b,i)=>{b.addEventListener('click',()=>show(i));b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;show(n);buttons[n].focus();});});
    prev.addEventListener('click',()=>show(active-1));next.addEventListener('click',()=>show(active+1));
    track.addEventListener('scroll',update,{passive:true});
    track.addEventListener('keydown',e=>{if(e.target!==track)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(active+(e.key==='ArrowRight'?1:-1));}});
    drag(track);controls.hidden=false;prev.hidden=false;next.hidden=false;update();
  }
  document.querySelectorAll('.research-carousel').forEach(gallery=>{
    const track=gallery.querySelector('.research-track'),slides=[...track.children];
    const prev=gallery.querySelector('.research-prev'),next=gallery.querySelector('.research-next'),position=gallery.querySelector('.research-position');
    let active=0;
    function update(){if(!track.clientWidth)return;active=Math.min(slides.length-1,Math.max(0,Math.round(track.scrollLeft/track.clientWidth)));const label=(active+1)+' / '+slides.length;if(position.textContent!==label)position.textContent=label;}
    function show(i){i=(i+slides.length)%slides.length;track.scrollTo({left:slides[i].offsetLeft-slides[0].offsetLeft,behavior:motion});}
    prev.addEventListener('click',()=>show(active-1));next.addEventListener('click',()=>show(active+1));
    track.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
    track.addEventListener('keydown',e=>{if(e.target!==track)return;if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();show(e.key==='Home'?0:e.key==='End'?slides.length-1:active+(e.key==='ArrowRight'?1:-1));}});
    drag(track);gallery.querySelector('.research-carousel-controls').hidden=false;update();
  });
  document.querySelectorAll('.cover-carousel').forEach(covers=>{
    const track=covers.querySelector('.cover-shelf'),prev=covers.querySelector('.cover-prev'),next=covers.querySelector('.cover-next');
    const step=()=>track.children.length>1?track.children[1].offsetLeft-track.children[0].offsetLeft:track.clientWidth;
    function update(){if(!track.clientWidth)return;prev.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-3;}
    prev.addEventListener('click',()=>track.scrollBy({left:-step(),behavior:motion}));
    next.addEventListener('click',()=>track.scrollBy({left:step(),behavior:motion}));
    track.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
    track.addEventListener('keydown',e=>{if(e.target!==track)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();track.scrollBy({left:(e.key==='ArrowRight'?1:-1)*step(),behavior:motion});}});
    drag(track,true);covers.querySelector('.cover-navigation').hidden=false;
    if(typeof ResizeObserver!=='undefined')new ResizeObserver(update).observe(track);update();
  });
})();

(() => {function openCover(){if(location.hash.endsWith('cover-gallery')){const d=document.getElementById('cover-gallery');if(d)d.open=true;}}window.addEventListener('hashchange',openCover);openCover();})();
