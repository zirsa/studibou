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
  const turn = 3400;
  function draw(time) {
    const angle = quiet.matches ? .55 : (time-t0)*2*Math.PI/turn + .32;
    const c = Math.cos(angle), s = Math.sin(angle);
    ctx.setTransform(canvas.width/80,0,0,canvas.height/343.551,canvas.width/2,0);
    ctx.clearRect(-40,0,80,344);
    function block(y,h,r,b,depth) {
      const segments = 96, rows = [];
      // Rounded rectangular cross sections, narrowing only below the shoulder.
      for (let j=0;j<=segments;j++) {
        const a = j*Math.PI*2/segments;
        const rounded = v=>Math.sign(v)*Math.pow(Math.abs(v),.48);
        const x=rounded(Math.cos(a)), z=rounded(Math.sin(a))*depth;
        const project = width=>x*width*c+z*s;
        rows.push({top:project(r),bottom:project(b),z:z*c-x*r*s});
      }
      const sides=[];
      for(let j=0;j<segments;j++){
        const a=rows[j], d=rows[j+1];
        if(d.top<=a.top) continue;
        const normal=Math.atan2(a.z-d.z,d.top-a.top);
        const light=Math.pow(Math.max(0,Math.cos(normal+.62+.24*s)),24);
        const rim=Math.pow(Math.abs(Math.sin(normal)),3);
        const shine=Math.min(1,light*.94+rim*.92);
        sides.push({a,d,shine});
      }
      const edge=Math.max(...rows.map(p=>p.top));
      const end=Math.max(...rows.map(p=>p.bottom));
      const shoulder=r===b?0:h*.56;
      function outline(){
        ctx.beginPath();
        ctx.moveTo(-edge+5,y);ctx.lineTo(edge-5,y);ctx.quadraticCurveTo(edge,y,edge,y+5);
        ctx.lineTo(edge,y+shoulder+4);ctx.lineTo(end,y+h-5);ctx.quadraticCurveTo(end,y+h,end-5,y+h);
        ctx.lineTo(-end+5,y+h);ctx.quadraticCurveTo(-end,y+h,-end,y+h-5);
        ctx.lineTo(-edge,y+shoulder+4);ctx.lineTo(-edge,y+5);ctx.quadraticCurveTo(-edge,y,-edge+5,y);
        ctx.closePath();
      }
      ctx.save();outline();ctx.clip();
      const ruby=ctx.createLinearGradient(-edge,0,edge,0);
      ['#600006','#ff7964','#fb2a17','#b20604','#ff3820','#790006'].forEach((col,i)=>ruby.addColorStop([0,.08,.22,.64,.88,1][i],col));
      ctx.fillStyle=ruby;ctx.fillRect(-edge,y,edge*2,h);
      for(const {a,d,shine} of sides){
        ctx.fillStyle='rgba(255,238,217,'+shine*.78+')';
        ctx.beginPath();ctx.moveTo(a.top-.16,y);ctx.lineTo(d.top+.16,y);ctx.lineTo(d.top+.16,y+shoulder);
        ctx.lineTo(d.bottom+.16,y+h);ctx.lineTo(a.bottom-.16,y+h);ctx.lineTo(a.top-.16,y+shoulder);ctx.fill();
      }
      const reflection=ctx.createLinearGradient(0,y,0,y+h);
      const band=.32+.17*s;
      [[0,'#fff7'],[.045,'#fff0'],[band,'#fff0'],[band+.08,'#fff6'],[band+.085,'#fff0'],[.83,'#52000644'],[.97,'#ffad9777'],[1,'#fff9']].forEach(([p,col])=>reflection.addColorStop(p,col));
      ctx.fillStyle=reflection;ctx.fillRect(-edge,y,edge*2,h);
      outline();ctx.strokeStyle='#790908';ctx.lineWidth=2.4;ctx.stroke();
      outline();ctx.strokeStyle='#fff9';ctx.lineWidth=1;ctx.stroke();
      ctx.restore();
    }
    block(4.77,245.74,26.24,19.56,12);
    block(288.2,50.58,25.29,25.29,12);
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
