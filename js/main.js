// Abyss of Space: Solar System Edition
// Trip computer, asteroid belt, and the secrets.

const root = document.documentElement;
const toast = document.getElementById('toast');
const secrets = [...document.querySelectorAll('[data-secret]')];
const found = new Set();

// The scale lives in the CSS, so read it from there (it changes on phones)
let pxPerMillionKm, startY;
function readScale() {
  const css = getComputedStyle(root);
  pxPerMillionKm = parseFloat(css.getPropertyValue('--s'));
  startY = parseFloat(css.getPropertyValue('--start'));
}

// ---------- Trip computer ----------
const planets = [...document.querySelectorAll('[data-name]')].map(el => ({
  name: el.dataset.name,
  distance: parseFloat(el.style.getPropertyValue('--d')),
}));

function updateHud() {
  const middleOfScreen = window.scrollY + window.innerHeight / 2;
  const distance = Math.max(0, (middleOfScreen - startY) / pxPerMillionKm);

  // the planet whose distance is closest to ours
  let nearest = planets[0];
  for (const p of planets) {
    if (Math.abs(p.distance - distance) < Math.abs(nearest.distance - distance)) nearest = p;
  }

  document.getElementById('hud-dist').textContent = Math.round(distance).toLocaleString();
  document.getElementById('hud-near').textContent = nearest.name;
}

// ---------- Asteroid belt ----------
const belt = document.getElementById('belt');
for (let i = 0; i < 80; i++) {
  const rock = document.createElement('i');
  const size = 3 + Math.random() * 12;
  rock.style.width = rock.style.height = size + 'px';
  rock.style.left = Math.random() * 100 + '%';
  rock.style.top = Math.random() * 100 + '%';
  belt.appendChild(rock);
}

// ---------- Secrets ----------
document.getElementById('hud-total').textContent = secrets.length;

function showMessage(text) {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(() => toast.classList.remove('show'), 5000);
}

function foundSecret(el) {
  if (found.has(el)) return;
  found.add(el);
  el.classList.add('found');
  document.getElementById('hud-found').textContent = found.size;

  if (found.size === secrets.length) {
    document.getElementById('end').classList.add('perfect');
    showMessage('You found every secret! Check the very end.');
  }
}

for (const el of secrets) {
  if (el.classList.contains('hover')) {
    el.addEventListener('mouseenter', () => foundSecret(el));
    el.addEventListener('focus', () => foundSecret(el));
  }

  if (el.classList.contains('click')) {
    el.addEventListener('click', () => {
      el.textContent = el.dataset.after;
      foundSecret(el);
    });
  }

  if (el.classList.contains('gold-star')) {
    el.addEventListener('click', () => {
      showMessage(el.dataset.msg);
      document.getElementById('hud').classList.add('has-star');
      foundSecret(el);
    });
  }
}

// Scroll-point secrets: show a message when the marker reaches the screen
const watcher = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    showMessage(entry.target.dataset.msg);
    foundSecret(entry.target);
    watcher.unobserve(entry.target);
  }
}, { rootMargin: '0px 0px -45% 0px' });

document.querySelectorAll('.trigger').forEach(el => watcher.observe(el));

// ---------- Start ----------
readScale();
updateHud();
window.addEventListener('scroll', updateHud);
window.addEventListener('resize', () => { readScale(); updateHud(); });
