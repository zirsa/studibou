const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close −' : 'Menu +';
  navigation.classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(!navigation.classList.contains('open')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navigation.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

function expand(items, selected) {
  items.forEach((item, i) => {
    item.classList.toggle('active', i === selected);
    item.querySelector('button b').textContent = i === selected ? '−' : '+';
    item.querySelector('button').setAttribute('aria-expanded', String(i === selected));
    item.querySelector('.accordion-body').setAttribute('aria-hidden', String(i !== selected));
  });
}
document.querySelectorAll('.accordion').forEach(group => {
  const items = group.querySelectorAll('.accordion-item');
  items.forEach((item, i) => item.querySelector('button').addEventListener('click', () =>
    expand(items, item.classList.contains('active') ? -1 : i)));
});

const gallery = document.querySelector('.case-gallery');
if (gallery) {
  const sidebar = document.querySelector('.case-details');
  // Let a tall panel travel with the page until its last link is visible.
  function fitPanel() {
    const offset = innerHeight <= 930 ? 96 : 112;
    if (innerWidth <= 760 || innerHeight <= 620) { sidebar.style.removeProperty('--case-top'); return; }
    sidebar.style.setProperty('--case-top', Math.min(offset, innerHeight - sidebar.offsetHeight - 18) + 'px');
  }
  if ('ResizeObserver' in window) new ResizeObserver(fitPanel).observe(sidebar);
  addEventListener('resize',fitPanel);
  fitPanel();
  const chapters = gallery.querySelectorAll('.chapter');
  const items = document.querySelectorAll('.case-accordion .accordion-item');
  const bar = document.querySelector('.reading-progress span');
  items.forEach((item, i) => item.querySelector('button').addEventListener('click', () => {
    chapters[i].scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }));
  let frame = 0, previous = -1;
  function update() {
    frame = 0;
    let selected = 0;
    chapters.forEach((chapter, i) => {
      if (chapter.getBoundingClientRect().top <= 112 + (innerHeight - 140) * .35) selected = i;
    });
    if (gallery.getBoundingClientRect().bottom <= innerHeight + 2) selected = chapters.length - 1;
    if (previous !== selected) expand(items, selected);
    previous = selected;
    bar.style.width = Math.min(100, 100 * scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) + '%';
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('load', schedule);
  update();
}

const brief = document.querySelector('#brief');

if (brief) {
  const email = 'studibou.design@gmail.com';
  const status = brief.querySelector('[role=status]');
  const manual = document.querySelector('#manual-copy');
  const addressStatus = document.querySelector('.direct [role=status]');
  function note() {
    const fields = new FormData(brief);
    return ['name','email','budget','timing'].filter(key => fields.get(key))
      .map(key => key.toUpperCase() + ': ' + fields.get(key)).concat('', fields.get('message')).join('\r\n');
  }
  async function copy(value, target, confirmation) {
    try {
      await navigator.clipboard.writeText(value);
      target.textContent = confirmation;
      manual.hidden = true;
    } catch {
      manual.hidden = false;
      manual.value = value;
      manual.focus();
      manual.select();
      target.textContent = 'Select Copy on your device to copy the highlighted text.';
    }
  }
  document.querySelector('#copy-address').onclick = () => copy(email, addressStatus, 'Email address copied.');
  document.querySelector('#copy-note').onclick = () => copy(note(), status, 'Note copied. Paste it into an email to ' + email + '.');
  brief.addEventListener('submit', event => {
    event.preventDefault();
    status.textContent = 'Press Send in your email app. If it didn’t open, copy your note and email ' + email + '.';
    location.href = 'mailto:' + email + '?subject=Studibou%20project%20inquiry&body=' + encodeURIComponent(note());
  });
}

const slides = [...document.querySelectorAll('.slide')];
if (slides.length) {
  let current = 0, start;
  function show(step) {
    slides[current].inert = true;
    current = (current + step + slides.length) % slides.length;
    slides[current].inert = false;
    document.querySelector('#counter').textContent = '0' + (current + 1) + ' / 04';
    document.querySelector('#feature').textContent = slides[current].querySelector('img').alt.replace(' — ', ' · ');
  }
  document.querySelectorAll('[data-step]').forEach(b => b.onclick = () => show(Number(b.dataset.step)));
  const stage = document.querySelector('.stage');
  stage.addEventListener('touchstart', e => start = e.touches[0], {passive:true});
  stage.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY)) show(dx<0?1:-1);
    start = null;
  });
}
if (gallery) {
  const images = [...gallery.querySelectorAll('.chapter-images img')];
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label','Project gallery');
  viewer.innerHTML = '<img alt=""><div><span aria-live="polite"></span><button aria-label="Previous image">←</button><button aria-label="Next image">→</button><button aria-label="Close gallery">×</button></div>';
  document.body.append(viewer);
  let pos = 0;
  function select(index) {
    pos = (index + images.length) % images.length;
    const img = viewer.querySelector('img');
    img.src = images[pos].src;
    img.alt = images[pos].alt;
    viewer.querySelector('span').textContent = (pos+1)+' / '+images.length+' · '+img.alt;
  }
  images.forEach((img,i) => {
    img.tabIndex = 0;
    img.setAttribute('role','button');
    img.setAttribute('aria-label','Enlarge '+img.alt);
    img.onclick = () => {select(i);viewer.showModal()};
    img.onkeydown = e => {if (['Enter',' '].includes(e.key)) {e.preventDefault();img.click()}};
  });
  const [back,forward,close] = viewer.querySelectorAll('button');
  back.onclick = () => select(pos-1);
  forward.onclick = () => select(pos+1);
  close.onclick = () => viewer.close();
  viewer.onkeydown = e => {
    if (e.key === 'ArrowLeft') back.click();
    if (e.key === 'ArrowRight') forward.click();
  };
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const watch = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    watch.unobserve(entry.target);
    entry.target.animate([{opacity:.4,transform:'translateY(24px)'},{opacity:1,transform:'none'}],
      {duration:580,easing:'cubic-bezier(.18,.75,.2,1)'});
  }),{threshold:.08});
  document.querySelectorAll('.print,.chapter-images,.example>a,.studio-note>a').forEach(node=>watch.observe(node));
}

// Measure wrapped lines only when they approach the viewport. Restore the
// original text after the reveal so selection and subsequent reflow stay native.
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
if (!quiet.matches && 'IntersectionObserver' in window && Element.prototype.animate) {
  const rise = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      rise.unobserve(target);
      if (quiet.matches || !target.isConnected) continue;
      // Paint clipped copies over the real text. Its native wrapping and
      // baseline remain untouched, even with mixed italic and display fonts.
      target.classList.remove('rise-ready');
      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      const line = parseFloat(getComputedStyle(target).lineHeight);
      const count = Math.max(1,Math.round(rect.height/line));
      const pitch = rect.height/count;
      const start = target.matches('.pitch p') ? 230 : target.matches('.pitch h2') ? 65 : 0;
      const layers = [];
      const animations = [];
      const original = target.style.opacity;
      const parent = target.parentElement;

      if (getComputedStyle(parent).position === 'static') parent.style.position='relative';
      const origin = parent.getBoundingClientRect();
      for (let i=0;i<count;i++) {
        const mask = document.createElement('div');
        mask.setAttribute('aria-hidden','true');
        mask.className='line-window';
        const top = i*pitch - (i===0 ? 9 : 0);
        const bottom = (i+1)*pitch + (i===count-1 ? 9 : 0);
        Object.assign(mask.style,{left:(rect.left-origin.left-parent.clientLeft-12)+'px',top:(rect.top-origin.top-parent.clientTop+top)+'px',width:(rect.width+24)+'px',height:(bottom-top)+'px'});
        const copy = target.cloneNode(true);
        copy.removeAttribute('id');
        const style=getComputedStyle(target);
        for(const key of ['fontFamily','fontSize','fontStyle','fontWeight','lineHeight','letterSpacing','textAlign','textWrap','color','textTransform','overflowWrap','wordSpacing']) copy.style[key]=style[key];
        Object.assign(copy.style,{position:'absolute',left:'12px',top:(-top)+'px',margin:'0',width:rect.width+'px',maxWidth:'none',height:rect.height+'px',opacity:1});
        copy.style.clipPath = 'inset('+top+'px -12px '+(rect.height-bottom)+'px -12px)';
        mask.append(copy);
        parent.append(mask);
        layers.push(mask);
        animations.push(copy.animate([{transform:'translateY('+pitch+'px)',opacity:0},{transform:'none',opacity:1}],
          {duration:720,delay:start+i*100,easing:'cubic-bezier(.18,.82,.22,1)',fill:'backwards'}));
      }
      target.style.opacity='0';
      const restore = () => {
        target.style.opacity=original;
        layers.forEach(layer=>layer.remove());
        window.removeEventListener('resize',restore);
      };
      window.addEventListener('resize',restore,{once:true});
      Promise.allSettled(animations.map(a=>a.finished)).then(restore);
    }
  },{threshold:0.06});
  const textTargets = document.querySelectorAll('.pitch h2,.pitch p,.index-head h1,.index-head h2,.studio-note h2,.studio-note p,.cta h2,.cta p,.about-intro h1,.about-intro-copy p,.example h2,.contact-section h1,.contact-section>p,.case-details h1,.case-tagline,.caption h2,.piece p,.mobile-chapter-body,.case-invite p,.faq aside h2');
  const observeText=()=>textTargets.forEach(el=>rise.observe(el));
  textTargets.forEach(el=>{if(el.getBoundingClientRect().top<innerHeight)el.classList.add('rise-ready')});
  setTimeout(()=>textTargets.forEach(el=>el.classList.remove('rise-ready')),1500);
  if(document.fonts) Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,650))]).then(observeText);
  else observeText();
}

// Project a bevelled, translucent red extrusion around the SVG's original Y axis.
const mark = document.querySelector('.glass-hit');
if (mark) {
  const canvas = mark.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  let frame = 0, t0 = 0, hover = false, focus = false, until = 0;
  const turn = 9600;
  function draw(time) {
    const phase = Math.max(0,time-t0)*2*Math.PI/turn;
    const angle = quiet.matches ? .55 : .42 + phase - .32*Math.sin(phase);
    const c = Math.cos(angle), s = Math.sin(angle);
    ctx.setTransform(canvas.width/80,0,0,canvas.height/343.551,canvas.width/2,0);
    ctx.clearRect(-40,0,80,344);
    function block(y,h,r,b,depth) {
      // Project a rounded rectangular section. The moving rear edge shows
      // through the front face, with a second reflection on the inside wall.
      const span = radius => Math.pow(Math.abs(radius*c)**1.45 + Math.abs(depth*s)**1.45,1/1.45);
      const top=span(r), bottom=span(b), shoulder=r===b ? h*.48 : h*.55;
      const tilt=Math.sin(2*angle), edge=top*.78*tilt;
      ctx.save();
      ctx.translate(0,y);
      function outline(inset=0) {
        const a=top-inset, d=bottom-inset, k=Math.min(11-inset*.45,d*.74);
        ctx.beginPath();
        ctx.moveTo(-a+k,inset);
        ctx.bezierCurveTo(-a+1,inset,-a,inset+k*.46,-a,inset+k);
        ctx.lineTo(-a,shoulder);
        ctx.lineTo(-d,h-k-inset);
        ctx.quadraticCurveTo(-d,h-inset,-d+k,h-inset);
        ctx.lineTo(d-k,h-inset);
        ctx.quadraticCurveTo(d,h-inset,d,h-k-inset);
        ctx.lineTo(a,shoulder);ctx.lineTo(a,inset+k);
        ctx.quadraticCurveTo(a,inset,a-k,inset);
        ctx.closePath();
      }
      const wash=(grad,stops)=>{
        stops.forEach(([p,col])=>grad.addColorStop(p,col));
        ctx.fillStyle=grad;ctx.fillRect(-top,0,2*top,h);
      };
      outline();ctx.clip();
      wash(ctx.createLinearGradient(-top,0,top,0),[
        [0,'#990508'],[.035,'#ff3226'],[.09,'#ffd9cacc'],[.15,'#fa3926bd'],
        [.28,'#fa30156b'],[.5,'#ff92733d'],[.69,'#ff60406e'],[.86,'#e70f05bf'],
        [.91,'#920006e0'],[.97,'#ffb3a6'],[1,'#da1203']]);
      wash(ctx.createLinearGradient(0,0,0,h),[[0,'#8b0001ce'],[.035,'#ffcab875'],[.12,'#fff4'],
        [.42,'#ff3a1111'],[.78,'#ff1e0c69'],[.93,'#b4000b99'],[.985,'#ffb999cc'],[1,'#830007']]);
      // Rounded glass meniscus and the internal ruby facet.
      ctx.beginPath();ctx.moveTo(-top,0);ctx.lineTo(edge-3,0);
      ctx.bezierCurveTo(edge+7,h*.26,edge-10,h*.62,edge*.64,h);
      ctx.lineTo(-top,h);ctx.closePath();
      const facet=ctx.createLinearGradient(-top,0,edge+5,0);
      facet.addColorStop(0,'#9e00024d');facet.addColorStop(.83,'#ff13061c');facet.addColorStop(1,'#fff7');
      ctx.fillStyle=facet;ctx.fill();
      const shine=(x,yy,rx,ry,alpha,rotation)=>{
        ctx.save();ctx.translate(x,yy);ctx.rotate(rotation);ctx.scale(rx,ry);
        const g=ctx.createRadialGradient(0,0,0,0,0,1);
        g.addColorStop(0,'rgba(255,255,255,'+alpha+')');
        g.addColorStop(.42,'rgba(255,250,235,'+alpha*.76+')');g.addColorStop(1,'#fff0');
        ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
      };
      shine(-top*.66+4*s,h*.24,3.8,h*.32,1,.045);
      shine(top*.61-5*c,h*.7,2.9,h*.32,.95,.065);
      shine(-top*.2,6,top*.84,4,1,-.08);
      shine(bottom*.22,h-5,bottom*.84,3,1,-.08);
      shine(top*.36*s,h*(.36+.2*c),top*1.48,Math.min(14,h*.16),.88,-.48+.18*s);
      shine(top*.4*s,h*(.36+.2*c)+4,top*1.1,1.5,.98,-.48+.18*s);
      outline();ctx.strokeStyle='#aa0a0b';ctx.lineWidth=2.8;ctx.stroke();
      outline(2);ctx.strokeStyle='#fff9';ctx.lineWidth=1.65;ctx.stroke();
      ctx.restore();
    }
    block(4.77,245.74,26.24,19.56,16);
    block(288.2,50.58,25.29,25.29,16);
    if (!quiet.matches && (hover || focus || time<until)) frame=requestAnimationFrame(draw);
    else frame=0;
    if(!hover && !focus && time>=until)mark.parentElement.classList.remove('glassy');
  }
  function play(){
    if(!ctx)return;
    mark.parentElement.classList.add('glassy');
    if(!frame){t0=performance.now();frame=requestAnimationFrame(draw)}
  }
  function stop(){
    if(hover || focus || performance.now()<until)return;
    mark.parentElement.classList.remove('glassy');
    cancelAnimationFrame(frame);frame=0;
  }
  mark.onpointerenter=e=>{if(e.pointerType!=='touch'){hover=true;play()}};
  mark.onpointerleave=()=>{hover=false;stop()};
  mark.onfocus=()=>{focus=mark.matches(':focus-visible');if(focus)play()};
  mark.onblur=()=>{focus=false;stop()};
  mark.onclick=()=>{if(!hover){until=performance.now()+turn;play();setTimeout(stop,turn+50)}};
}

