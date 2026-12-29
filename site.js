// Greeting: hello in four languages, then the name, in about a second
if(document.documentElement.classList.contains('greet')){
const root=document.documentElement,box=document.querySelector('.hello'),p=box.querySelector('p'),wait=t=>new Promise(r=>setTimeout(r,t));
const end=()=>{box.classList.add('bye');setTimeout(()=>root.classList.remove('greet'),300)};
box.onclick=end;addEventListener('keydown',end,{once:true});
(async()=>{await wait(180);for(const w of ['Hola','Merhaba','مرحبا']){p.textContent=w;await wait(130)}
box.classList.add('hi');await wait(330);end()})()}
// Phone menu
const nav=document.getElementById('nav'),menu=document.querySelector('.menu');
const show=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.ariaLabel=o?'Close menu':'Menu'};
menu.onclick=()=>{const o=!nav.classList.contains('open');show(o);if(o)nav.querySelector('a').focus({preventScroll:true})};
nav.addEventListener('focusout',e=>{const t=e.relatedTarget;if(t&&t!==menu&&!nav.contains(t))show(false)});
document.querySelector('header').addEventListener('click',e=>e.target.closest('a')&&show(false));
// Show the name in the bar once the big one has scrolled away
new IntersectionObserver(([e])=>document.querySelector('header').classList.toggle('past',!e.isIntersecting),{rootMargin:'-70px 0px 0px'}).observe(document.querySelector('.open h1'));
document.addEventListener('click',e=>e.target.closest('header')||show(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){show(false);menu.focus({preventScroll:true})}});
// Mark the section being read in the menu
const links=[...nav.querySelectorAll('a')],seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.hash==='#'+(e.target.id==='education'?'experience':e.target.id)?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}),{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('.open,section[id],footer[id]').forEach(x=>seen.observe(x));
// CV button follows the reader between the opening and the footer
const take=document.querySelector('.take'),on=new Map();
new IntersectionObserver(es=>{es.forEach(e=>on.set(e.target,e.isIntersecting));take.classList.toggle('on',![...on.values()].some(Boolean))}).observe(document.querySelector('.open'));
new IntersectionObserver(es=>{es.forEach(e=>on.set(e.target,e.isIntersecting));take.classList.toggle('on',![...on.values()].some(Boolean))}).observe(document.querySelector('footer'));
// The reels and the Tariq ads play silently on the page, each with its own sound button
const ads=[...document.querySelectorAll('.fl video:not(.loop),.ft video')];
// Only one video has sound at a time
const solo=e=>{const v=e.target;if(v.tagName==='VIDEO'&&!v.muted&&!v.paused)document.querySelectorAll('main video').forEach(o=>{if(o===v)return;if(o.classList.contains('loop'))o.muted=true;else o.pause()})};
['play','volumechange'].forEach(t=>document.addEventListener(t,solo,true));
// Play looping clips only while they are on screen
let rest=()=>{},wake=()=>{};
const hold=document.querySelector('.hold');let paused=false;
if(matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData){document.querySelectorAll('.loop').forEach(v=>v.controls=true);hold.remove()}
else{ads.forEach(v=>{v.classList.add('loop');v.muted=v.loop=true;const c=document.createElement('div'),b=document.createElement('button');c.className='clip';b.type='button';b.className='spk';b.setAttribute('aria-label','Sound: '+v.getAttribute('aria-label'));b.setAttribute('aria-pressed',false);v.before(c);c.append(v,b);b.onclick=()=>{v.muted=!v.muted;v.play().catch(()=>{})};v.addEventListener('volumechange',()=>b.setAttribute('aria-pressed',!v.muted))});
const loops=[...document.querySelectorAll('.loop')],o=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){if(!paused)v.play().catch(()=>{})}else{v.pause();v.muted=true}}),{threshold:.3});
wake=()=>loops.forEach(v=>o.observe(v));rest=()=>{o.disconnect();loops.forEach(v=>{v.pause();v.muted=true})};wake();
// One button pauses or resumes every looping clip
hold.onclick=()=>{paused=!paused;hold.classList.toggle('off',paused);hold.title=hold.ariaLabel=hold.lastChild.textContent=paused?'Play videos':'Pause videos';rest();wake()}}
// Results count up once, and each one opens its story
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,stats=[...document.querySelectorAll('.stats button')],story=document.getElementById('story'),ask=story.textContent;
stats.forEach(b=>b.onclick=()=>{const o=b.getAttribute('aria-expanded')!=='true';stats.forEach(x=>x.setAttribute('aria-expanded',x===b&&o));story.textContent=o?b.dataset.story:ask});
if(!calm){const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const b=e.target.querySelector('b'),end=b.textContent,[,a,n,z]=end.match(/^(\D*)([\d.]+)(\D*)$/),d=(n.split('.')[1]||'').length,t0=performance.now();b.style.minHeight=b.offsetHeight+'px';const f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/1300)),v=n*(1-(1-k)**4);b.textContent=k<1?a+v.toFixed(d)+z:end;k<1&&requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(()=>b.textContent=end,1700)}),{threshold:.6});stats.forEach(b=>io.observe(b))}
// 3D phone: loads when it is about to be seen; the picture stays if 3D is not available
const stage=document.querySelector('.stage'),tabs=document.querySelector('.tabs');
const near=new IntersectionObserver(async([e])=>{if(!e.isIntersecting)return;near.disconnect();try{const ph=await(await import('./lib/phone.js')).start(stage,'watchlist');stage.classList.add('live');tabs.hidden=false;const bs=[...tabs.children];bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));stage.classList.add('used');b.dataset.s==='back'?ph.back():ph.screen(b.dataset.s)})}catch(err){stage.removeAttribute('tabindex')}},{rootMargin:'500px'});near.observe(stage);
// Videos open full screen, swipe or use the arrows to move between them
const reels=document.querySelector('.reels'),track=reels.querySelector('.track'),[up,dn]=['.up','.dn'].map(q=>reels.querySelector(q));let cur=0,back,quiet=false;const snd=reels.querySelector('.snd'),hush=q=>{quiet=q;snd.setAttribute('aria-pressed',!q);track.querySelectorAll('video').forEach(v=>v.muted=q)};snd.onclick=()=>hush(!quiet);
// Captions stay off until the visitor asks for them
let capt=false;const cc=reels.querySelector('.cc'),words=()=>{const v=track.children[cur]?.firstChild;cc.hidden=!v?.textTracks.length;track.querySelectorAll('video').forEach(o=>{if(o.textTracks[0])o.textTracks[0].mode=capt&&o===v?'showing':'disabled'})};cc.onclick=()=>{capt=!capt;cc.setAttribute('aria-pressed',capt);words()};
const go=i=>track.children[i]?.scrollIntoView({behavior:calm?'auto':'smooth'});
const playing=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.firstChild;if(e.isIntersecting){cur=[...track.children].indexOf(e.target);words();up.disabled=!cur;dn.disabled=cur===track.children.length-1;v.play().catch(()=>{hush(true);v.play().catch(()=>{})})}else{v.pause();v.currentTime=0}}),{root:track,threshold:.6});
document.querySelectorAll('.fl,.fts').forEach(row=>{const vs=[...row.querySelectorAll('video')];vs.forEach((v,i)=>{v.controls=false;v.tabIndex=-1;const b=document.createElement('button');b.type='button';b.className='reel';b.setAttribute('aria-label','Play full screen: '+v.getAttribute('aria-label'));v.before(b);b.append(v);b.onclick=()=>{back=b;rest();snd.style.display=v.hasAttribute('muted')?'none':'';track.replaceChildren(...vs.map(o=>{const d=document.createElement('div'),n=document.createElement('video');n.src=o.dataset.full||o.src;if(o.dataset.cc){const t=document.createElement('track');t.kind='captions';t.srclang='en';t.label='English';t.src=o.dataset.cc;n.append(t)}n.poster=o.poster;n.playsInline=n.loop=true;n.muted=quiet;n.preload='none';n.onclick=()=>n.paused?n.play():n.pause();n.onplay=()=>d.classList.remove('paused');n.onpause=()=>d.classList.add('paused');d.append(n);return d}));reels.showModal();document.documentElement.style.overflow='hidden';track.children[i].scrollIntoView();[...track.children].forEach(d=>playing.observe(d))}})});
reels.addEventListener('close',()=>{playing.disconnect();track.replaceChildren();wake();document.documentElement.style.overflow='';back?.focus({preventScroll:true})});
reels.querySelector('.x').onclick=()=>reels.close();up.onclick=()=>go(cur-1);dn.onclick=()=>go(cur+1);
reels.addEventListener('keydown',e=>{const k={ArrowDown:1,ArrowUp:-1}[e.key];if(k){e.preventDefault();go(cur+k)}else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();track.children[cur]?.firstChild.click()}});
// Cards lean toward the mouse
if(!calm&&matchMedia('(hover:hover) and (pointer:fine)').matches)document.querySelectorAll('.card').forEach(c=>{c.onpointermove=e=>{const r=c.getBoundingClientRect();c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*16+'deg');c.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*12+'deg')};c.onpointerleave=()=>{c.style.removeProperty('--rx');c.style.removeProperty('--ry')}});
// Copy email
const copy=document.querySelector('.cpy');copy.onclick=async()=>{const t='HatemIsa.BH@gmail.com';try{await navigator.clipboard.writeText(t);copy.textContent='Copied'}catch(e){getSelection().selectAllChildren(copy.previousElementSibling);copy.textContent='Selected'}setTimeout(()=>copy.textContent='Copy',2000)};
