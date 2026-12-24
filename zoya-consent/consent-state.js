// Classic script (not an ES module) so the prototype works when opened straight from disk.
(function (global) {
  const CHANNELS = [
    { id: 'email', label: 'Email' },
    { id: 'whatsapp', label: 'WhatsApp' },
    { id: 'call', label: 'Call' },
    { id: 'sms', label: 'Text Message' },
  ];

  const ALL = CHANNELS.map((c) => c.id);

  // Copy is verbatim from the shared DPDPA Figma (DPDA_Form_Design).
  const PURPOSES = [
    {
      id: 'marketing',
      title: 'Marketing & Promotions',
      description: 'Send me news about products, services, offers and special occasion promotions from Titan and its businesses, using the channels I select.',
      channels: ALL,
    },
    {
      id: 'encircle',
      title: 'Titan Encircle Rewards Program',
      description: 'Send me updates about my Encircle points, rewards and member offers.',
      channels: ALL,
    },
    {
      id: 'recommendations',
      title: 'Personalised Recommendations',
      description: 'Use my browsing, wishlist, purchase history and preferences to personalise recommendations and offers.',
      channels: [],
    },
    {
      id: 'birthday',
      title: 'Birthday & Anniversary',
      description: 'Use my birthday and anniversary dates to send me wishes and occasion offers.',
      channels: ALL,
    },
    {
      id: 'feedback',
      title: 'Feedback & Surveys',
      description: 'Contact me for feedback and surveys about my shopping experience.',
      channels: ALL,
    },
  ];

  const byId = Object.fromEntries(PURPOSES.map((p) => [p.id, p]));

  const purposeState = (p, on) => ({
    on,
    channels: Object.fromEntries(p.channels.map((ch) => [ch, on])),
  });

  function createState() {
    return Object.fromEntries(PURPOSES.map((p) => [p.id, purposeState(p, false)]));
  }

  function setAll(state, on) {
    return Object.fromEntries(PURPOSES.map((p) => [p.id, purposeState(p, on)]));
  }

  function setPurpose(state, id, on) {
    return { ...state, [id]: purposeState(byId[id], on) };
  }

  function setChannel(state, id, channel, on) {
    const channels = { ...state[id].channels, [channel]: on };
    return { ...state, [id]: { on: Object.values(channels).some(Boolean), channels } };
  }

  const fullyOn = (ps) => ps.on && Object.values(ps.channels).every(Boolean);

  function summary(state) {
    const onCount = PURPOSES.filter((p) => state[p.id].on).length;
    const full = PURPOSES.every((p) => fullyOn(state[p.id]));
    const all = full ? 'on' : onCount === 0 ? 'off' : 'mixed';
    return { onCount, total: PURPOSES.length, all };
  }

  global.ZoyaConsentState = { CHANNELS, PURPOSES, createState, setAll, setPurpose, setChannel, summary };
})(window);
