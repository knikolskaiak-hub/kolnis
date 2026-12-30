(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const viewport = document.getElementById('viewport');
  const deck = document.getElementById('deck');
  const frame = document.getElementById('frame');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const jump = document.getElementById('jump');
  const zoom = document.getElementById('zoom');
  const status = document.getElementById('status');
  let current = -1;
  let enlarged = false;
  let startTouch = null;

  function resize() {
    const css = getComputedStyle(viewport);
    const width = viewport.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    const height = viewport.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
    const fit = Math.min(width / 1440, height / 810);
    const factor = enlarged ? Math.max(fit * 1.45, .68) : fit;
    frame.style.width = `${1440 * factor}px`;
    frame.style.height = `${810 * factor}px`;
    deck.style.transform = `scale(${factor})`;
  }

  function go(index) {
    if (index >= 0 && index < slides.length) location.hash = String(index + 1);
  }

  function render() {
    const n = Number(location.hash.slice(1));
    const index = Number.isInteger(n) && n > 0 && n <= slides.length ? n - 1 : 0;
    if (index === current) return;
    if (current >= 0) {
      slides[current].querySelectorAll('video').forEach(video => video.pause());
    }
    slides.forEach((slide, i) => { slide.hidden = i !== index; });
    current = index;
    const slide = slides[current];
    slide.querySelectorAll('img[data-src]').forEach(img => {
      img.src = img.dataset.src;
      delete img.dataset.src;
    });
    prev.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    jump.value = String(current + 1);
    status.textContent = `Слайд ${current + 1} из ${slides.length}. ${slide.getAttribute('aria-label')}`;
    viewport.scrollTo(0, 0);
  }

  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  jump.addEventListener('change', () => go(Number(jump.value) - 1));
  zoom.addEventListener('click', () => {
    enlarged = !enlarged;
    zoom.textContent = enlarged ? '−' : '＋';
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.setAttribute('aria-label', enlarged ? 'Показать весь слайд' : 'Увеличить слайд');
    resize();
  });
  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog').open || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('video,select,input,textarea')) return;
    const actions = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1};
    if (Object.hasOwn(actions, event.key)) {
      event.preventDefault();
      go(actions[event.key]);
    }
  });
  viewport.addEventListener('touchstart', event => {
    startTouch = !enlarged && event.touches.length === 1 && !event.target.closest('video') ? event.touches[0] : null;
  }, {passive: true});
  viewport.addEventListener('touchend', event => {
    if (!startTouch || event.changedTouches.length !== 1) return;
    const point = event.changedTouches[0];
    const dx = point.clientX - startTouch.clientX;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.4 * Math.abs(point.clientY - startTouch.clientY)) go(current + (dx > 0 ? -1 : 1));
    startTouch = null;
  }, {passive: true});
  window.addEventListener('hashchange', render);
  new ResizeObserver(resize).observe(viewport);
  resize();
  render();
})();

const modal=document.querySelector('dialog');
modal.onclick=()=>modal.close();
document.querySelectorAll('img[data-src*="reference"]').forEach(img=>{
 img.tabIndex=0;
 img.setAttribute('role','button');
 img.alt=img.nextElementSibling.textContent;
 img.onclick=()=>{
 modal.querySelector('img').src=img.src;
 modal.querySelector('p').textContent=img.alt;
 modal.showModal();
 };
 img.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();img.click()}};
});
