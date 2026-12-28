// Naata teaser: the live globe, the lantern lights that answer each press, and the survey's steps.
// Sending, field errors and the status lines are system.js's (the kit's form recipe).
import fx from './assets/effects/fx.js';
import isEmail from './assets/validator/isEmail.js';

const html = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const hero = $('.lantern'), globeEl = $('.globe'), ring = $('.gather');

// mounted here, not by system.js, so the globe stays live on phones too (the brief asks for a live background).
// The host is square, so the effect centres the globe in it (its narrow layout with the calm spot at the bottom edge).
const GLOBE = { speed: 4, size: 0.8, arcs: 3, glow: 0.8, tilt: 18, sea: 0.22, back: 0.16, calm: 0, calmX: 0.5, calmY: 1 };
let globe = null;
fx.mount(globeEl, 'dotted-globe', {
  seed: 7, params: GLOBE,
  palette: { bg: '#0c1a1e', surface: '#1d3a3d', ink: '#fbf2e2', muted: '#6fa39a', accent: '#ffb23e', accentInk: '#0c1a1e' },
}).then(c => { globe = c; }).catch(e => console.warn('globe', e));

// ---- lights circling the globe: one per answered question, a ring of twelve for each request that lands.
// where() repeats dotted-globe's place() for a square host, so the ring circles the globe.
function where() {
  const W = globeEl.clientWidth, H = globeEl.clientHeight, S = Math.min(W, H), m = Math.max(48, 0.08 * S);
  const room = Math.max(S * 0.32, (GLOBE.calmY - 0.12) * H - m);
  const R = Math.max(S * 0.16, Math.min(GLOBE.size * S * 0.5, room / 2, W / 2 - m));
  return { x: W / 2, y: m + R, R };
}
const placeRing = () => { const g = where(); ring.style.setProperty('--gx', `${g.x}px`); ring.style.setProperty('--gy', `${g.y}px`); };
placeRing(); addEventListener('resize', placeRing);
let lit = 0;
function addLight(from) {
  const n = lit++, ang = n * 2.399963, R = where().R * 1.14; // golden angle: lights spread evenly however many come
  const d = document.createElement('span');
  d.className = 'lamp-dot';
  const to = `${Math.cos(ang) * R}px ${Math.sin(ang) * R}px`;
  ring.append(d);
  if (still || !from) { d.style.translate = to; return; }
  const box = ring.getBoundingClientRect();
  d.style.translate = `${from.x - box.left}px ${from.y - box.top}px`;
  requestAnimationFrame(() => requestAnimationFrame(() => { d.style.translate = to; }));
}
const centre = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
function burst(from) {
  for (let i = 0; i < 12; i++) setTimeout(() => addLight(from), still ? 0 : i * 70);
  if (globe && !still) { globe.set({ arcs: 0.4 }); setTimeout(() => globe.set({ arcs: GLOBE.arcs }), 4500); }
}

// ---- a small light rises wherever the hero's ground is tapped (touch screens have no pointer lantern)
hero.addEventListener('pointerdown', e => {
  if (still || e.target.closest('button, a, input, label, textarea, select, .survey')) return;
  const s = document.createElement('span');
  s.className = 'spark';
  s.style.left = `${e.clientX}px`; s.style.top = `${e.clientY}px`;
  document.body.append(s);
  s.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate(${Math.random() * 120 - 60}px, ${-60 - Math.random() * 80}px) scale(.6)` }],
    { duration: 2400, easing: 'ease-out' }).finished.then(() => s.remove());
});

// ---- both email boxes: the browser's own check lets a@b through, so validator.js checks too, as the endpoint does.
// Empty is left to `required`. Listening on the way down, so system.js's own input listener sees the new answer.
document.addEventListener('input', ({ target: el }) => {
  if (el.type === 'email') el.setCustomValidity(!el.value || isEmail(el.value) ? '' : 'Check your email address.');
}, true);

// ---- "Request an invite" links: the email field calls out with a ring of light and takes the focus
const email = $('#i-email'), pill = $('.pill-field');
document.addEventListener('click', e => {
  if (!e.target.closest('[data-focus-invite]')) return;
  e.preventDefault();
  email.focus({ preventScroll: true });
  email.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  pill.classList.remove('call'); void pill.offsetWidth; pill.classList.add('call');
});
$('.invite-form').addEventListener('reset', () => burst(centre(pill))); // system.js resets a form only after a 2xx

// ---- the survey opens from its closed card (or the bar's link): the card grows to fit, the first question rises in
const card = $('.survey'), intro = $('.survey__intro', card), body = $('#survey-body'), openBtn = $('.survey__open', card);
function resize(swap) {
  const h0 = card.offsetHeight;
  swap();
  if (!still) card.animate([{ height: `${h0}px` }, { height: `${card.offsetHeight}px` }], { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)' });
}
function openSurvey() {
  if (card.classList.contains('is-open')) return;
  resize(() => { intro.hidden = true; body.hidden = false; card.classList.add('is-open'); });
  openBtn.setAttribute('aria-expanded', 'true');
  if (!still) body.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 120, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  $('input, textarea', qs[step]).focus({ preventScroll: true });
}
function closeSurvey() {
  resize(() => { body.hidden = true; intro.hidden = false; card.classList.remove('is-open'); });
  openBtn.setAttribute('aria-expanded', 'false');
  openBtn.focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  if (!e.target.closest('[data-open-survey]')) return;
  e.preventDefault();
  openSurvey();
  card.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
});
$('.survey__close', card).addEventListener('click', closeSurvey);
card.addEventListener('keydown', e => { if (e.key === 'Escape' && card.classList.contains('is-open')) closeSurvey(); });

// ---- country field: type to filter every country (names from the browser), arrows and Enter to pick
const CODES = 'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW';
const ALSO = { US: 'usa,us,america,united states of america', GB: 'uk,britain,great britain,england,scotland,wales', AE: 'uae,dubai,emirates', KR: 'korea', NL: 'holland', TR: 'turkey', CZ: 'czech republic', CI: 'ivory coast', MM: 'burma', SZ: 'swaziland', MK: 'macedonia', CD: 'drc', HK: 'hong kong' };
const fold = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const regions = new Intl.DisplayNames(['en'], { type: 'region' });
const COUNTRIES = CODES.split(' ').map(c => { const name = regions.of(c); return { name, key: fold(`${name} ${(ALSO[c] || '').replaceAll(',', ' ')}`), also: (ALSO[c] || '').split(',') }; })
  .sort((a, b) => a.name.localeCompare(b.name));
const findCountries = q => {
  q = fold(q);
  if (!q) return [];
  const rank = c => c.key.startsWith(q) ? 0 : c.key.split(/[\s(),.-]+/).some(w => w.startsWith(q)) ? 1 : c.key.includes(q) ? 2 : 3;
  return COUNTRIES.map(c => [rank(c), c]).filter(([r]) => r < 3).sort((a, b) => a[0] - b[0]).slice(0, 6).map(([, c]) => c);
};
// a typed name or nickname ("uk", "usa", "turkey") that means exactly one country
const exact = v => { const f = fold(v); return COUNTRIES.find(c => fold(c.name) === f || c.also.includes(f) && f.length > 1); };

$$('#s-home', card).forEach(input => {
  const list = document.createElement('ul');
  list.id = `${input.id}-list`; list.className = 'combo'; list.setAttribute('role', 'listbox'); list.hidden = true;
  input.after(list);
  Object.entries({ role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': list.id }).forEach(([k, v]) => input.setAttribute(k, v));
  let items = [], active = -1;
  const calm = () => { input.removeAttribute('aria-invalid'); document.getElementById(input.getAttribute('aria-describedby')).hidden = true; };
  const check = () => input.setCustomValidity(exact(input.value) ? '' : 'Pick a country from the list.');
  const show = i => {
    active = i;
    [...list.children].forEach((li, k) => li.setAttribute('aria-selected', String(k === i)));
    if (i >= 0) { input.setAttribute('aria-activedescendant', list.children[i].id); list.children[i].scrollIntoView({ block: 'nearest' }); }
    else input.removeAttribute('aria-activedescendant');
  };
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); show(-1); };
  const pick = c => {
    input.value = c.name; check(); close(); calm();
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const open = () => {
    items = findCountries(input.value);
    list.replaceChildren(...items.map((c, k) => { const li = document.createElement('li'); li.id = `${list.id}-${k}`; li.textContent = c.name; li.setAttribute('role', 'option'); return li; }));
    const on = items.length > 0 && !(items.length === 1 && items[0].name === input.value);
    list.hidden = !on; input.setAttribute('aria-expanded', String(on)); show(on ? 0 : -1);
  };
  input.addEventListener('input', e => { if (e.isTrusted) { check(); calm(); open(); } });
  input.addEventListener('keydown', e => {
    if (list.hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show((active + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); e.stopPropagation(); pick(items[active]); }
    else if (e.key === 'Escape') { e.stopPropagation(); close(); }
  });
  list.addEventListener('pointerdown', e => e.preventDefault()); // keep focus in the field while choosing
  list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) pick(items[[...list.children].indexOf(li)]); });
  input.addEventListener('blur', () => {
    close();
    const c = exact(input.value) || (items.length === 1 && input.value.trim() ? items[0] : null);
    if (c && c.name !== input.value) pick(c);
  });
  check();
});

// ---- the survey: one question at a time, Back and Next under it; a bar fills for each question answered
const form = $('.survey-form'), qs = $$('.q', form);
const back = $('.back', form), next = $('.next', form), send = $('.send', form);
const count = $('.survey__count .n', card), bars = $$('.survey__dots li', card);
let step = 0;
const filled = (el, q) => /radio|checkbox/.test(el.type) ? $$(`[name="${el.name}"]`, q).some(r => r.checked) : 'extra' in el.dataset || el.checkValidity() && el.value.trim() !== '';
const missing = q => $$('input:enabled, textarea:enabled', q).find(el => !filled(el, q));
let seen = 0; // the furthest step reached: a bar never fills before its question was shown
const answered = q => !q.disabled && !missing(q);
const ended = () => $('[name="last_stay"]:checked', form)?.value === 'not_yet'; // no stay yet: only the waiting list is left to ask
const ready = () => {
  next.classList.toggle('ready', !still && answered(qs[step]));
  qs.forEach((q, k) => bars[k].classList.toggle('lit', k <= seen && answered(q)));
};
function go(i, dir = 1) {
  step = i; seen = Math.max(seen, i);
  qs.forEach((q, k) => q.classList.toggle('is-on', k === i));
  count.textContent = String(i + 1).padStart(2, '0');
  back.hidden = i === 0;
  const last = i === qs.length - 1;
  next.hidden = last; send.hidden = !last;
  if (!still) qs[i].animate([{ opacity: 0, transform: `translateX(${24 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.7,.2,1)' });
  ready();
}
go(0);

form.addEventListener('change', e => {
  const opt = e.target.closest('.opt');
  if (!opt) return;
  // "No", "Nothing yet" and the like can't stand beside the other answers of a pick-any question
  if (e.target.type === 'checkbox' && e.target.checked) $$(`[name="${e.target.name}"]`, form).forEach(o => { if (o !== e.target && ('alone' in o.dataset || 'alone' in e.target.dataset)) o.checked = false; });
  // a follow-up shows, and is sent, only while the answer it belongs to is picked
  $$('.more', form).forEach(m => { const [name, when] = m.dataset.when.split('='); m.hidden = m.disabled = !$$(`[name="${name}"]:checked`, form).some(o => when.split(',').includes(o.value)); });
  qs.slice(1, -1).forEach(q => { q.disabled = ended(); });
  opt.classList.remove('glow'); void opt.offsetWidth; opt.classList.add('glow');
  const err = $('.q__err', qs[step]); if (err) err.hidden = true;
  ready();
});
form.addEventListener('input', ready);

const lighted = new Set();
next.addEventListener('click', () => {
  const q = qs[step];
  if (!answered(q)) {
    const bad = $$('input:enabled', q).filter(el => !filled(el, q)), choice = el => /radio|checkbox/.test(el.type), err = $('.q__err', q);
    if (err) err.hidden = !bad.some(choice);
    $$('input[aria-describedby]:enabled', q).filter(el => !choice(el)).forEach(el => { const ok = !bad.includes(el); document.getElementById(el.getAttribute('aria-describedby')).hidden = ok; ok ? el.removeAttribute('aria-invalid') : el.setAttribute('aria-invalid', 'true'); });
    bad[0].focus();
    if (!still) { next.classList.remove('shake'); void next.offsetWidth; next.classList.add('shake'); }
    return;
  }
  if (!lighted.has(step)) { lighted.add(step); addLight(centre(next)); }
  go(ended() ? qs.length - 1 : step + 1);
  $('input, textarea', qs[step]).focus({ preventScroll: true });
});
back.addEventListener('click', () => { if (step) { go(ended() ? 0 : step - 1, -1); $('input, textarea', qs[step]).focus({ preventScroll: true }); } });
// Enter in a text field moves on instead of sending a half-filled survey
form.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('input') && !next.hidden) { e.preventDefault(); next.click(); }
});
// The waiting list: the survey's request never carries the email. Once the survey is saved, an email goes to the
// invite list as a request of its own, with nothing in it that points back to the answers.
const joinEmail = $('#s-email'), joined = $('.done__join', form);
let joining = '';
form.addEventListener('submit', () => { joining = joinEmail.value.trim(); });
async function join(address) {
  const body = new FormData();
  body.append('kind', 'invite'); body.append('email', address);
  joined.hidden = false; joined.textContent = 'Adding you to the waiting list';
  const ask = $('[data-focus-invite]', form); ask.hidden = true;
  try {
    const res = await fetch(form.dataset.endpoint, { method: 'POST', body });
    if (!res.ok) throw new Error(String(res.status));
    joined.textContent = "You're on the waiting list. We'll email you when your seat opens.";
  } catch {
    joined.textContent = "Your answers are in, but your email wasn't saved. Please try again with Request an invite.";
    ask.hidden = false; email.value = address; email.setCustomValidity('');
  }
}
form.addEventListener('reset', () => {
  if (joining) join(joining);
  burst(centre(send));
  qs.forEach(q => q.classList.remove('is-on'));
  $('.survey__nav', form).hidden = true;
  $('.survey__done', form).hidden = false;
  bars.forEach(b => b.classList.add('lit'));
  count.textContent = String(qs.length).padStart(2, '0');
});

// ---- the bar's hairline lights up under the pointer
const nav = $('.nav');
nav.addEventListener('pointermove', e => nav.style.setProperty('--nx', `${(e.clientX / innerWidth * 100).toFixed(1)}%`), { passive: true });

// ---- one button pauses every moving thing (WCAG 2.2.2: motion longer than 5 s can be stopped)
const toggle = $('.motion-toggle');
toggle.addEventListener('click', () => {
  const paused = html.classList.toggle('paused');
  toggle.setAttribute('aria-pressed', String(paused));
  toggle.textContent = paused ? 'Play motion' : 'Pause motion';
  if (globe) paused ? globe.pause() : globe.resume();
});
if (still) toggle.hidden = true;
