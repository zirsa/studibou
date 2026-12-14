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
brief?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(brief);
  if (data.get('website')) return;
  const body = ['name','email','company','topic','budget','timing'].filter(key => data.get(key))
    .map(key => key.toUpperCase() + ': ' + data.get(key)).concat('',data.get('message')).join('\r\n');
  brief.querySelector('[role=status]').textContent = 'Please send the draft in your email app. If it did not open, email studibou.design@gmail.com directly.';
  location.href = 'mailto:studibou.design@gmail.com?subject=Studibou%20project%20inquiry&body=' + encodeURIComponent(body);
});
