// Only these bounded controls can appear in a URL. Never serialize form contents.
const controls = {
  ondeviceguard: ['#of-platform', '.policy-action'],
  'posttune-audit': ['.trace .switcher', '.reveal', '#variant', '#threshold'],
  rexf: [
    '#of-kind',
    '#kick-speed',
    '#kick-budget',
    '#angle-from',
    '#angle-to',
    '#angle-step',
    '.goalpicker',
    '#of-param',
    '.compare',
    '.history',
    '#history-query',
    '#neighbors',
  ],
  jcachex: ['#of-mix', '#consistency', '#of-jvm', '#bench-mix', '#bench-metric'],
};
const keyOf = (selector) => selector.split(' ').pop().slice(1);
export function settings(root) {
  const params = new URLSearchParams();
  for (const selector of controls[root.dataset.demo]) {
    const el = root.querySelector(selector);
    if (!el) continue;
    let value;
    if (el.matches('select')) value = el.selectedIndex;
    else if (el.matches('input')) value = el.type === 'checkbox' ? +el.checked : el.value;
    else if (el.matches('button')) value = +(el.getAttribute('aria-expanded') === 'true');
    else
      value = [...el.querySelectorAll('button')].findIndex(
        (b) => b.getAttribute('aria-pressed') === 'true',
      );
    if (/^\d{1,3}$/.test(String(value))) params.set(keyOf(selector), value);
  }
  return params;
}
export function restore(root, params) {
  const win = root.ownerDocument.defaultView;
  for (const selector of controls[root.dataset.demo]) {
    const el = root.querySelector(selector);
    const raw = params.get(keyOf(selector));
    if (!el || !/^\d{1,3}$/.test(raw)) continue;
    const n = Number(raw);
    if (el.matches('select')) {
      if (!el.options[n]) continue;
      el.selectedIndex = n;
      el.dispatchEvent(new win.Event('change', { bubbles: true }));
    } else if (el.matches('input')) {
      if (el.type === 'checkbox') el.checked = n === 1;
      else if (n >= Number(el.min) && n <= Number(el.max)) el.value = raw;
      else continue;
      el.dispatchEvent(new win.Event('input', { bubbles: true }));
    } else if (el.matches('button')) {
      if (el.getAttribute('aria-expanded') !== String(n === 1)) el.click();
    } else if (!el.hidden) el.querySelectorAll('button')[n]?.click();
  }
}
const localFields = ['#chat-input', '.terms', '.exceptions', '.english', '.rules'];
const transfer = 'guard-draft-once';
export function connect(root) {
  const win = root.ownerDocument.defaultView;
  const slug = root.dataset.demo;
  const guard = slug === 'ondeviceguard';
  const link = root.querySelector('.copy a.start');
  const url = () => {
    const u = new URL('/' + slug + '/', win.location.origin);
    u.search = settings(root).toString();
    return u;
  };
  if (link) {
    const links = root.ownerDocument.querySelectorAll('a[href="/' + slug + '/"]');
    const sync = () => {
      const href = url().href;
      for (const target of links) target.setAttribute('href', href);
    };
    for (const event of ['input', 'change', 'click']) root.addEventListener(event, sync);
    for (const target of links)
      target.addEventListener('click', (e) => {
        sync();
        if (!guard || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const values = localFields.map((s) => {
          const field = root.querySelector(s);
          return field.type === 'checkbox'
            ? field.checked
            : field.matches('details')
              ? field.open
              : field.value;
        });
        const walkthrough = root.querySelector('.stamp').dataset.walkthrough;
        try {
          win.sessionStorage.setItem(
            transfer,
            JSON.stringify({ values, walkthrough, expires: Date.now() + 30000 }),
          );
        } catch {
          /* Navigation remains usable if browser storage is disabled. */
        }
      });
    return;
  }
  function revealAnchor() {
    const anchor = root.ownerDocument.getElementById(win.location.hash.slice(1));
    if (anchor?.matches('details') && root.contains(anchor)) anchor.open = true;
  }
  win.addEventListener('hashchange', revealAnchor);
  revealAnchor();
  const params = new URLSearchParams(win.location.search);
  restore(root, params);
  if (guard) {
    let draft;
    try {
      const raw = win.sessionStorage.getItem(transfer);
      win.sessionStorage.removeItem(transfer);
      draft = JSON.parse(raw);
    } catch {
      /* No session storage. */
    }
    if (draft?.expires > Date.now() && Array.isArray(draft.values)) {
      localFields.forEach((s, i) => {
        const field = root.querySelector(s),
          value = draft.values[i];
        if (field.type === 'checkbox') field.checked = !!value;
        else if (field.matches('details')) field.open = !!value;
        else field.value = String(value).slice(0, field.maxLength);
      });
      awaitScan(root, draft.walkthrough);
    } else if (params.has('policy-action')) awaitScan(root);
  }
  const share = root.querySelector('.share-settings');
  if (share)
    share.onclick = async () => {
      const value = url();
      value.hash = win.location.hash;
      const status = share.nextElementSibling;
      try {
        await win.navigator.clipboard.writeText(value.href);
        status.textContent = guard ? 'Copied without text, lists or exceptions.' : 'Link copied.';
      } catch {
        status.textContent = value.href;
      }
    };
}
async function awaitScan(root, walkthrough) {
  await root.querySelector('#chat-input').oninput();
  if (!walkthrough) return;
  const [mode, variant, step, clean, alternate] = walkthrough.split(',').map(Number);
  if (![1, 2, 3].includes(mode)) return;
  const click = (selector) => root.querySelector(selector).click();
  click('[data-mode="' + mode + '"]');
  if (mode === 1) {
    for (let i = 0; i < (step + 3) % 4; i++) click('.redact');
    if (alternate) click('.cycle');
    if (clean && step === 3) click('.branch');
  } else {
    if (variant) click('.cycle');
    if (alternate) click('.redact');
  }
}
