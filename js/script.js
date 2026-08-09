// ---- mobile menu ----
  const navToggle = document.querySelector('.navtoggle');
  const mobileMenu = document.getElementById('mobileMenu');
  navToggle.addEventListener('click', ()=>{
    mobileMenu.classList.toggle('open');
    navToggle.textContent = mobileMenu.classList.contains('open') ? '✕' : '☰';
  });
  mobileMenu.querySelectorAll('a').forEach(a=>{
    a.addEventListener('click', ()=>{
      mobileMenu.classList.remove('open');
      navToggle.textContent = '☰';
    });
  });
  window.addEventListener('resize', ()=>{
    if(window.innerWidth > 900){
      mobileMenu.classList.remove('open');
      navToggle.textContent = '☰';
    }
  });

  // ---- theme toggle ----
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  function applyThemeColor(){
    themeColorMeta.setAttribute('content', root.getAttribute('data-theme') === 'light' ? '#F6F7FA' : '#0A0D12');
  }
  applyThemeColor();
  themeToggle.addEventListener('click', ()=>{
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    applyThemeColor();
  });

  // ---- scroll reveal ----
  const revealTargets = document.querySelectorAll('.reveal, .service-card, .proj-card, .tl-item, .about-grid');
  revealTargets.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold:.15});
  revealTargets.forEach(el=>io.observe(el));

  // ---- logo marquee ----
  const logos = [
    ["ga4.webp","GA4"],["gtm.webp","GTM"],["ads.webp","Google Ads"],
    ["facebook.webp","Meta Pixel"],["tiktokads.webp","TikTok Ads"],["linkedin.webp","LinkedIn Ads"],
    ["looker.webp","Looker Studio"],["powerbi.webp","Power BI"],
    ["google_bigquery-icon.webp","BigQuery"],["mixpanel.jpg","Mixpanel"]
  ];
  const base = "https://renandevdata.github.io/renanedevdata/img/icones/";
  const marquee = document.getElementById('marquee');
  const set = logos.map(([f,a])=>`<img src="${base}${f}" alt="${a}">`).join('');
  marquee.innerHTML = set + set; // duplicate for seamless loop

  // ---- console debugger animation ----
  const lines = [
    {t:'> dataLayer.push({event: "page_view"})', c:'prompt'},
    {t:'✓ page_view → GA4 recebido em 187ms', c:'ok'},
    {t:'> gtag("event", "add_to_cart", {value: 129.90})', c:'prompt'},
    {t:'✓ add_to_cart → Google Ads sincronizado', c:'ok'},
    {t:'> fbq("track", "Purchase")', c:'prompt'},
    {t:'✗ bloqueado por ITP / AdBlock', c:'err'},
    {t:'  corrigido via GTM Server-Side', c:'dim'},
    {t:'✓ Purchase → Meta CAPI em 94ms', c:'ok'},
    {t:'> tiktok.track("CompleteRegistration")', c:'prompt'},
    {t:'✓ evento validado e enviado', c:'ok'},
  ];
  const body = document.getElementById('consoleBody');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function typeLine(line, cb){
    const p = document.createElement('div');
    p.className = 'console-line ' + line.c;
    body.appendChild(p);
    if(reduceMotion){ p.textContent = line.t; body.scrollTop = body.scrollHeight; return cb(); }
    let i = 0;
    const speed = 16;
    function step(){
      p.textContent = line.t.slice(0,i);
      body.scrollTop = body.scrollHeight;
      i++;
      if(i <= line.t.length){ setTimeout(step, speed); }
      else { cb(); }
    }
    step();
  }

  let idx = 0;
  function runConsole(){
    if(idx >= lines.length){
      setTimeout(()=>{ body.innerHTML=''; idx=0; runConsole(); }, 2200);
      return;
    }
    typeLine(lines[idx], ()=>{
      idx++;
      setTimeout(runConsole, idx===lines.length ? 0 : 260);
    });
  }
  runConsole();

  // ---- floating whatsapp button ----
  const waFloat = document.getElementById('whatsappFloat');
  const heroSection = document.querySelector('.hero');
  function toggleWaFloat(){
    const heroBottom = heroSection.getBoundingClientRect().bottom;
    if(heroBottom < 80){ waFloat.classList.add('show'); }
    else { waFloat.classList.remove('show'); }
  }
  toggleWaFloat();
  window.addEventListener('scroll', toggleWaFloat, {passive:true});
  window.addEventListener('resize', toggleWaFloat);