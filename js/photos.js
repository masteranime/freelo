// Full-screen photos: arrows, swipe, pinch, double tap and mouse wheel.
'use strict';

const MAX_ZOOM = 5;

function openPhotos(urls, start = 0, title = 'Photo', onClose = null) {
  if (!urls.length || $('.viewer')) return;
  const many = urls.length > 1;
  const box = document.createElement('dialog');
  box.className = 'viewer';
  box.setAttribute('aria-label', title);
  box.innerHTML = `<div class="stage"><img alt="" draggable="false"></div>
  ${many ? '<div class="vcount" dir="ltr"></div>' : ''}
  <button type="button" class="vclose" aria-label="Close">${icon('x')}</button>
  ${many ? `<button type="button" class="varrow prev" aria-label="Previous">${icon('back')}</button><button type="button" class="varrow next" aria-label="Next">${icon('next')}</button>` : ''}`;
  document.body.append(box);
  box.showModal();

  const stage = $('.stage', box);
  const img = $('img', box);
  const fingers = new Map();
  let index = start;
  let zoom = 1;
  let x = 0;
  let y = 0;
  let from = null; // where the touch began
  let pinched = false;
  let lastTap = 0;

  const paint = () => {
    img.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
    box.classList.toggle('zoomed', zoom > 1);
  };
  const keepInside = () => {
    const maxX = Math.max(0, (img.clientWidth * zoom - stage.clientWidth) / 2);
    const maxY = Math.max(0, (img.clientHeight * zoom - stage.clientHeight) / 2);
    x = Math.min(maxX, Math.max(-maxX, x));
    y = Math.min(maxY, Math.max(-maxY, y));
  };
  // zoom while the point under the finger or mouse stays where it is
  const zoomAt = (to, clientX, clientY) => {
    const r = stage.getBoundingClientRect();
    const px = clientX - r.left - r.width / 2;
    const py = clientY - r.top - r.height / 2;
    to = Math.min(MAX_ZOOM, Math.max(1, to));
    x = px - ((px - x) * to) / zoom;
    y = py - ((py - y) * to) / zoom;
    zoom = to;
    keepInside();
    paint();
  };
  const show = n => {
    index = Math.min(urls.length - 1, Math.max(0, n));
    zoom = 1;
    x = y = 0;
    img.src = urls[index];
    img.alt = title;
    paint();
    if (!many) return;
    $('.vcount', box).textContent = `${index + 1} / ${urls.length}`;
    $('.prev', box).hidden = index === 0;
    $('.next', box).hidden = index === urls.length - 1;
  };

  stage.addEventListener('pointerdown', e => {
    stage.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    box.classList.add('moving');
    if (fingers.size === 1) {
      pinched = false;
      from = { x: e.clientX, y: e.clientY, startX: x, startY: y };
    } else pinched = true;
  });
  stage.addEventListener('pointermove', e => {
    if (!fingers.has(e.pointerId)) return;
    const before = [...fingers.values()];
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const now = [...fingers.values()];
    if (now.length === 2) {
      const gap = p => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
      zoomAt((zoom * gap(now)) / gap(before), (now[0].x + now[1].x) / 2, (now[0].y + now[1].y) / 2);
    } else if (!pinched) {
      x = from.startX + e.clientX - from.x;
      if (zoom > 1) {
        y = from.startY + e.clientY - from.y;
        keepInside();
      }
      paint();
    }
  });
  const lift = e => {
    if (!fingers.delete(e.pointerId) || fingers.size) return;
    box.classList.remove('moving');
    if (pinched) return;
    const moved = e.clientX - from.x;
    const tapped = Math.hypot(moved, e.clientY - from.y) < 10;
    if (tapped && e.type === 'pointerup') {
      if (e.timeStamp - lastTap < 320) {
        lastTap = 0;
        return zoomAt(zoom > 1 ? 1 : 2.5, e.clientX, e.clientY);
      }
      lastTap = e.timeStamp;
    }
    if (zoom > 1) return;
    x = 0;
    if (Math.abs(moved) > 50 && e.type === 'pointerup') show(index + (moved < 0 ? 1 : -1));
    else paint();
  };
  stage.addEventListener('pointerup', lift);
  stage.addEventListener('pointercancel', lift);
  stage.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      zoomAt(zoom * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX, e.clientY);
    },
    { passive: false },
  );
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  $('.prev', box)?.addEventListener('click', () => show(index - 1));
  $('.next', box)?.addEventListener('click', () => show(index + 1));

  // the phone's back button closes the photo and stays on the page
  history.pushState({ photo: true }, '');
  const onBack = () => box.close();
  addEventListener('popstate', onBack);
  $('.vclose', box).onclick = () => box.close();
  box.addEventListener('close', () => {
    removeEventListener('popstate', onBack);
    box.remove();
    if (history.state?.photo) history.back();
    onClose?.(index);
  });
  show(start);
}
