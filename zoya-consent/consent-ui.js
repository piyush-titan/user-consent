(function () {
const { CHANNELS, PURPOSES, createState, setAll, setPurpose, setChannel, summary } = window.ZoyaConsentState;

const root = document.getElementById('consent');
const panel = root.querySelector('.consent-panel');
const selectAll = document.getElementById('select-all');
const disclosure = document.getElementById('disclosure');
const region = document.getElementById('purposes');
const list = document.getElementById('purpose-list');
const count = document.getElementById('count');
const result = document.getElementById('result');
const channelLabel = Object.fromEntries(CHANNELS.map((c) => [c.id, c.label]));

let saved = createState();
let state = saved;
let opener = null;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function renderPurposes() {
  list.innerHTML = PURPOSES.map((p) => `
    <li class="purpose" data-purpose="${esc(p.id)}">
      <div class="purpose-head">
        <h3 class="purpose-title" id="t-${esc(p.id)}">${esc(p.title)}</h3>
        <button type="button" class="switch" role="switch" aria-checked="false" aria-labelledby="t-${esc(p.id)}" data-switch="${esc(p.id)}"></button>
      </div>
      <p class="purpose-desc">${esc(p.description)}</p>
      ${p.channels.length ? `
      <fieldset class="channels">
        <legend class="visually-hidden">Channels for ${esc(p.title)}</legend>
        ${p.channels.map((ch) => `
          <label class="channel"><input type="checkbox" class="check" data-channel="${esc(ch)}" data-of="${esc(p.id)}">${esc(channelLabel[ch])}</label>`).join('')}
      </fieldset>` : ''}
    </li>`).join('');
}

function sync() {
  const s = summary(state);
  selectAll.checked = s.all === 'on';
  selectAll.indeterminate = s.all === 'mixed';
  count.textContent = `${s.onCount} of ${s.total} selected`;
  for (const p of PURPOSES) {
    list.querySelector(`[data-switch="${p.id}"]`).setAttribute('aria-checked', String(state[p.id].on));
    for (const ch of p.channels) {
      list.querySelector(`[data-of="${p.id}"][data-channel="${ch}"]`).checked = state[p.id].channels[ch];
    }
  }
}

function setExpanded(expanded) {
  disclosure.setAttribute('aria-expanded', String(expanded));
  region.classList.toggle('is-expanded', expanded);
  region.inert = !expanded;
  if (expanded) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const body = panel.querySelector('.consent-body');
    body.scrollTo({ top: disclosure.offsetTop - 16, behavior: reduced ? 'auto' : 'smooth' });
  }
}

function focusables() {
  return [...panel.querySelectorAll('button, input, [href], [tabindex]:not([tabindex="-1"])')]
    .filter((el) => !el.closest('[inert]') && !el.disabled && el.offsetParent !== null);
}

function open() {
  opener = document.activeElement;
  // Dismissed changes are never carried over: always start from the last saved consent.
  state = saved;
  sync();
  root.hidden = false;
  document.body.classList.add('is-locked');
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-open')));
  setTimeout(() => panel.focus({ preventScroll: true }), 50);
}

function close() {
  root.classList.remove('is-open');
  document.body.classList.remove('is-locked');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => {
    if (root.classList.contains('is-open')) return;
    root.hidden = true;
    setExpanded(false);
  }, reduced ? 0 : 380);
  if (opener && opener.focus) opener.focus();
}

selectAll.addEventListener('change', () => { state = setAll(state, selectAll.checked); sync(); });
disclosure.addEventListener('click', () => setExpanded(disclosure.getAttribute('aria-expanded') !== 'true'));

list.addEventListener('click', (e) => {
  const sw = e.target.closest('[data-switch]');
  if (!sw) return;
  const id = sw.dataset.switch;
  state = setPurpose(state, id, !state[id].on);
  sync();
});
list.addEventListener('change', (e) => {
  const box = e.target.closest('[data-channel]');
  if (!box) return;
  state = setChannel(state, box.dataset.of, box.dataset.channel, box.checked);
  sync();
});

root.addEventListener('click', (e) => { if (e.target.closest('[data-dismiss]')) close(); });

document.getElementById('save').addEventListener('click', () => {
  saved = state;
  result.textContent = JSON.stringify({ savedAt: new Date().toISOString(), consent: state }, null, 2);
  close();
});

root.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { e.preventDefault(); close(); return; }
  if (e.key !== 'Tab') return;
  const items = focusables();
  const first = items[0];
  const last = items[items.length - 1];
  const current = document.activeElement;
  if (!items.includes(current)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
  else if (e.shiftKey && current === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && current === last) { e.preventDefault(); first.focus(); }
});

document.getElementById('open-consent').addEventListener('click', open);

renderPurposes();
sync();
open();
})();
