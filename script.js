(function(){
  const staticMode = location.search.indexOf('static') > -1;
  const $=id=>document.getElementById(id);
  // Always open a new page at the top (unless a #section link was used)
  if('scrollRestoration' in history) history.scrollRestoration='manual';
  if(!location.hash) scrollTo(0,0);

  // Menu
  const mb=$('menuBtn'),nav=$('mainnav');
  if(mb&&nav){
    mb.addEventListener('click',()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');mb.setAttribute('aria-expanded','false')}));
  }

  // Header shadow, scroll progress bar, back-to-top, parallax
  const sbar=$('scrollBar'),hdr=$('siteHeader'),tt=$('toTop'),cta=$('ctaBand'),ctaImg=$('ctaImg');
  function onScroll(){
    const y=scrollY; if(hdr)hdr.classList.toggle('scrolled',y>10);
    const max=document.documentElement.scrollHeight-innerHeight;
    if(sbar)sbar.style.transform='scaleX('+(max>0?y/max:0)+')';
    if(tt)tt.classList.toggle('show',y>700);
    if(cta&&ctaImg){const r=cta.getBoundingClientRect(); if(r.bottom>0&&r.top<innerHeight){ctaImg.style.transform='translateY('+((r.top-innerHeight/2)*-0.08)+'px)'}}
  }
  addEventListener('scroll',onScroll,{passive:true}); onScroll();

  // Toggle groups (amount chips, donate frequency, gallery filters)
  document.querySelectorAll('.amounts,.seg,.amt,.filters').forEach(g=>g.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
    g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false')); b.setAttribute('aria-pressed','true');
    if(g.classList.contains('filters')){const f=b.dataset.filter;document.querySelectorAll('.masonry figure').forEach(fig=>fig.classList.toggle('hide',f!=='all'&&fig.dataset.cat!==f))}
    if(g.classList.contains('amt')||g.classList.contains('seg'))updateDonate();
  })));
  function updateDonate(){
    const note=$('amtNote'); if(!note)return;
    const a=document.querySelector('.amt button[aria-pressed="true"]'),m=document.querySelector('.seg button[aria-pressed="true"]');
    const custom=$('customAmt');
    let val=a?a.dataset.v:'25'; if(a&&a.dataset.v==='other') val=(custom&&custom.value)||'0';
    if(custom) custom.closest('.custom').style.display=(a&&a.dataset.v==='other')?'block':'none';
    const monthly=m&&m.dataset.m==='monthly';
    note.textContent='You are giving $'+val+(monthly?' every month':' once')+'. '+(+val>=50?'This can sponsor a child’s schooling for a month.':+val>=25?'This gives a child a full health check-up.':'This provides school supplies for a child.');
  }
  const ca=$('customAmt'); if(ca) ca.addEventListener('input',updateDonate); updateDonate();

  // Hero slider (homepage only)
  const sl=$('slider');
  if(sl){
    const slides=[...sl.querySelectorAll('.slide')],sdots=[...sl.querySelectorAll('#slDots button')],bar=$('slBar');
    let cur=0,timer=null;
    const run=()=>{if(staticMode)return;bar.classList.remove('run');void bar.offsetWidth;bar.classList.add('run')};
    function show(n){slides[cur].classList.remove('is-on');sdots[cur].classList.remove('on');cur=(n+slides.length)%slides.length;slides[cur].classList.add('is-on');sdots[cur].classList.add('on');run()}
    function play(){clearInterval(timer);if(staticMode)return;run();timer=setInterval(()=>show(cur+1),6000)}
    $('slNext').addEventListener('click',()=>{show(cur+1);play()});
    $('slPrev').addEventListener('click',()=>{show(cur-1);play()});
    sdots.forEach((d,i)=>d.addEventListener('click',()=>{show(i);play()}));
    sl.addEventListener('mouseenter',()=>{clearInterval(timer);bar.classList.remove('run')});
    sl.addEventListener('mouseleave',play);
    let tx=0;sl.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
    sl.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50){show(cur+(d<0?1:-1));play()}});
    play();
  }

  // Count-up numbers
  function countUp(el){
    if(el.dataset.done)return; el.dataset.done=1;
    const to=+el.dataset.to,suf=el.dataset.suffix||'',pre=el.dataset.prefix||'',t0=performance.now(),d=1600;
    (function step(t){const p=Math.min(1,(t-t0)/d),v=Math.round(to*(1-Math.pow(1-p,3)));el.textContent=pre+v.toLocaleString('en-US')+suf;if(p<1)requestAnimationFrame(step)})(t0);
  }

  // Scroll animations: elements below the fold slide/zoom/fade in as you scroll
  if(!staticMode && 'IntersectionObserver' in window){
    const els=[...document.querySelectorAll('.reveal')];
    const io=new IntersectionObserver(es=>es.forEach(e=>{
      if(!e.isIntersecting)return; const el=e.target;
      const sibs=[...el.parentNode.children].filter(c=>c.classList.contains('reveal'));
      el.style.transitionDelay=(Math.max(0,sibs.indexOf(el))*90)+'ms';
      el.classList.add('reveal-in');el.classList.remove('reveal-wait');
      el.querySelectorAll('.count').forEach(countUp); if(el.classList.contains('count'))countUp(el);
      io.unobserve(el);
    }),{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    const dirOf=el=>el.dataset.anim||(el.matches('.about-photos,.vol > .reveal:first-child,.news .lead,.contact')?'from-left'
      :el.matches('.about > .reveal:last-child,.vol-faces,.news .item')?'from-right'
      :el.matches('.gal,.impact .reveal,.cta,.story,.campaign')?'zoom':'');
    els.forEach(el=>{ if(el.getBoundingClientRect().top>innerHeight){const d=dirOf(el);if(d)el.classList.add(d);el.classList.add('reveal-wait');io.observe(el)} else {el.querySelectorAll('.count').forEach(countUp)} });
    document.querySelectorAll('.quick-stats .count').forEach(countUp);
  }

  // Gallery lightbox
  const lb=$('lb');
  if(lb){
    const img=$('lbImg');
    document.querySelectorAll('.masonry figure').forEach(f=>f.addEventListener('click',()=>{const i=f.querySelector('img');img.src=i.src;img.alt=i.alt;lb.classList.add('on')}));
    $('lbClose').addEventListener('click',()=>lb.classList.remove('on'));
    lb.addEventListener('click',e=>{if(e.target===lb)lb.classList.remove('on')});
    addEventListener('keydown',e=>{if(e.key==='Escape')lb.classList.remove('on')});
  }

  // Demo forms (contact, volunteer, donate)
  document.querySelectorAll('form.demo-form,#contactForm').forEach(f=>f.addEventListener('submit',e=>{
    e.preventDefault();
    const n=f.querySelector('.form-note'); const req=[...f.querySelectorAll('[required]')].filter(i=>!i.value.trim());
    if(n) n.textContent=req.length?'Please fill in the highlighted fields.':(f.dataset.msg||'Demo form: messages are not sent yet. This will connect to your email or backend.');
    req.forEach(i=>i.style.borderColor='var(--red)');
  }));
})();
