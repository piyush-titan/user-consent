(function () {
const { PURPOSES, createState, setAll, setPurpose, setChannel, summary } = window.ZoyaConsentState;

const results = [];
const test = (name, fn) => {
  try { fn(); results.push({ name, ok: true }); }
  catch (e) { results.push({ name, ok: false, error: String(e.message || e) }); }
};
const eq = (a, b) => {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
};
const ok = (v, msg = 'expected truthy') => { if (!v) throw new Error(msg); };

test('starts with everything off', () => {
  eq(summary(createState()), { onCount: 0, total: 5, all: 'off' });
});

test('setAll(true) turns every purpose and channel on', () => {
  const s = setAll(createState(), true);
  for (const p of PURPOSES) {
    eq(s[p.id].on, true);
    for (const ch of p.channels) eq(s[p.id].channels[ch], true);
  }
  eq(summary(s), { onCount: 5, total: 5, all: 'on' });
});

test('setPurpose on ticks all its channels and makes Select all mixed', () => {
  const s = setPurpose(createState(), 'marketing', true);
  ok(Object.values(s.marketing.channels).every(Boolean));
  eq(Object.keys(s.marketing.channels).length, 4);
  eq(summary(s).all, 'mixed');
  eq(summary(s).onCount, 1);
});

test('setPurpose off clears its channels', () => {
  let s = setPurpose(createState(), 'marketing', true);
  s = setPurpose(s, 'marketing', false);
  ok(Object.values(s.marketing.channels).every((v) => !v));
});

test('unticking the last channel turns the purpose off', () => {
  let s = setPurpose(createState(), 'birthday', true);
  for (const ch of ['email', 'whatsapp', 'call']) s = setChannel(s, 'birthday', ch, false);
  eq(s.birthday.on, true);
  s = setChannel(s, 'birthday', 'sms', false);
  eq(s.birthday.on, false);
});

test('ticking a channel on an off purpose turns the purpose on', () => {
  const s = setChannel(createState(), 'feedback', 'email', true);
  eq(s.feedback.on, true);
  eq(s.feedback.channels.whatsapp, false);
});

test('purpose without channels toggles alone and counts toward Select all', () => {
  let s = setAll(createState(), true);
  s = setPurpose(s, 'recommendations', false);
  eq(summary(s), { onCount: 4, total: 5, all: 'mixed' });
  eq(s.recommendations.channels, {});
});

test('a partially ticked purpose makes Select all mixed even when all purposes are on', () => {
  let s = setAll(createState(), true);
  s = setChannel(s, 'marketing', 'call', false);
  eq(summary(s).all, 'mixed');
});

test('functions do not mutate their input', () => {
  const s = createState();
  setAll(s, true);
  eq(s.marketing.on, false);
});

window.consentTestResults = results;
})();
