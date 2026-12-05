import { mountDotField } from './dotfield.js';

document.documentElement.classList.add('js');

// Hero background: the one moving thing on the page.
const field = document.getElementById('field');
if (field) mountDotField(field, { calm: { x: 0.5, y: 0.42 } });

// Sections rise once as they enter the viewport.
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('in'));
}

// Waitlist form: no backend in this template. It stores the address in this browser only.
// Wire it to your own endpoint in submitSignup().
async function submitSignup(email) {
  const list = JSON.parse(localStorage.getItem('waitlist') || '[]');
  if (!list.includes(email)) list.push(email);
  localStorage.setItem('waitlist', JSON.stringify(list));
  return { ok: true };
}

const form = document.getElementById('signup');
const msg = document.getElementById('signup-msg');
form?.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const email = form.email.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    msg.textContent = 'That email does not look right.';
    form.email.focus();
    return;
  }
  const res = await submitSignup(email);
  msg.textContent = res.ok ? 'You are on the list. Saved in this browser (demo, no backend).' : 'Something went wrong. Try again.';
  if (res.ok) form.reset();
});
