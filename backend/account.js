/* Account and WhatsApp sharing. Added by the server, so the original pages stay untouched. */
(() => {
const css = document.createElement('style');
css.textContent = `
body .pg{font-size:14px}body .pg h1,body .mvx .page-heading h1{font-size:28px}body .pg h2,body .pg h3{font-size:16px}
.acc-btn{font:500 14px Inter,system-ui,sans-serif;background:#162720;color:#EAF2ED;border:1px solid #233C30;border-radius:8px;padding:8px 14px;cursor:pointer;white-space:nowrap}
.acc-float{position:fixed;right:16px;bottom:16px;z-index:50}
.acc{margin:auto;width:min(440px,92vw);max-height:90vh;overflow:auto;background:#101C17;color:#EAF2ED;border:1px solid #233C30;border-radius:12px;padding:24px;font:14px/1.5 Inter,system-ui,sans-serif}
.acc::backdrop{background:rgba(4,10,8,.75)}
.acc h2{font:600 20px 'Space Grotesk',Inter,sans-serif;margin:0 0 12px}
.acc label{display:block;margin:10px 0 0;color:#A3B3AA}
.acc input,.acc select,.acc textarea{box-sizing:border-box;width:100%;margin-top:4px;padding:9px 10px;background:#08120F;color:#EAF2ED;border:1px solid #233C30;border-radius:8px;font:14px Inter,system-ui,sans-serif}
.acc .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
.acc .main{background:#35C98B;border-color:#35C98B;color:#08120F}
.acc .msg{min-height:21px;margin:10px 0 0;color:#E7A94B}.acc a{color:#35C98B}.acc .x{float:right}
.acc :focus-visible,.acc-btn:focus-visible{outline:2px solid #35C98B;outline-offset:2px}`;
document.head.append(css);

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const btn = (text, onclick, cls = '') => el('button', {type: 'button', className: 'acc-btn ' + cls, textContent: text, onclick});
const field = (label, input) => el('label', {}, label, input);
const dlg = el('dialog', {className: 'acc'});
const opener = btn('Log in', () => open());
const host = document.querySelector('.top') || document.querySelector('nav[data-kit-shell-part="header"]');
if (!host) opener.classList.add('acc-float');
(host || document.body).append(opener);
document.body.append(dlg);
let user = null;

async function api(path, data) {
  let r;
  try {
    r = await fetch('/api/' + path, data ? {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)} : {});
  } catch { throw Error('Cannot reach the server. Check that it is running.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401 && path !== 'login') setUser(null);
    throw Error(typeof j.detail === 'string' ? j.detail : 'Something in the form is too long or missing.');
  }
  return j;
}
function setUser(u) { user = u; opener.textContent = u ? 'Send report' : 'Log in'; }
function show(title, ...kids) {
  dlg.replaceChildren(btn('Close', () => dlg.close(), 'x'), el('h2', {textContent: title}), ...kids);
  dlg.setAttribute('aria-label', title);
  if (!dlg.open) dlg.showModal();
}
function open() { user ? sharePanel() : authPanel(false); }

function authPanel(signup) {
  const name = el('input', {required: true, autocomplete: 'name', maxLength: 60});
  const email = el('input', {type: 'email', required: true, autocomplete: 'email'});
  const pass = el('input', {type: 'password', required: true, minLength: signup ? 8 : 1, maxLength: 128, autocomplete: signup ? 'new-password' : 'current-password'});
  const msg = el('p', {className: 'msg', role: 'status'});
  const go = el('button', {className: 'acc-btn main', textContent: signup ? 'Create account' : 'Log in'});
  const form = el('form', {}, ...(signup ? [field('Name', name)] : []), field('Email', email), field('Password', pass), msg,
    el('div', {className: 'row'}, go, btn(signup ? 'I already have an account' : 'Create an account', () => authPanel(!signup))));
  form.onsubmit = async e => {
    e.preventDefault(); go.disabled = true; msg.textContent = '';
    try { setUser(await api(signup ? 'signup' : 'login', {name: name.value, email: email.value, password: pass.value})); sharePanel(); }
    catch (x) { msg.textContent = x.message; go.disabled = false; }
  };
  show(signup ? 'Create your account' : 'Log in to ECHO', form);
}

function incidentReport() {
  try { load(); } catch {}
  let s; try { s = M; } catch { return 'ECHO INCIDENT REPORT (simulated)\nOpen the Command Centre to record a scenario.'; }
  let m; try { m = metrics(); } catch {}
  return ['ECHO INCIDENT REPORT (simulated)',
    ...(m ? [`Network state: ${m.state}`, `Risk score: ${m.risk}`, `Compromised: ${m.comp}  Suspicious: ${m.susp}`] : []),
    `Blocked: ${s.blocked.join(', ') || 'none'}`, `Isolated: ${s.isolated.join(', ') || 'none'}`, '', 'Latest events:',
    ...(s.events.length ? s.events.slice(-15).map(e => `T+${e.t} [${e.sev}] ${e.dev || '-'} ${e.msg}`) : ['No events yet.'])].join('\n');
}

async function sharePanel() {
  const phone = el('input', {type: 'tel', autocomplete: 'tel', placeholder: '+91 98765 43210'});
  const text = el('textarea', {rows: 8, value: incidentReport(), maxLength: 20000});
  const msg = el('p', {className: 'msg', role: 'status'});
  const past = el('select', {}, el('option', {textContent: 'Current session', value: text.value}));
  past.onchange = () => text.value = past.value;
  const send = btn('Send on WhatsApp', async () => {
    send.disabled = true; msg.textContent = 'Preparing…';
    try {
      const r = await api('share', {phone: phone.value, body: text.value});
      if (r.sent) msg.textContent = 'Accepted by WhatsApp for delivery.';
      else msg.replaceChildren(el('a', {href: r.url, target: '_blank', rel: 'noopener', textContent: 'Open WhatsApp and press send'}));
    } catch (x) { msg.textContent = x.message; }
    send.disabled = false;
  }, 'main');
  const pdf = btn('Share project PDF', async () => {
    try {
      const r = await fetch('/project-report.pdf'); if (!r.ok) throw Error();
      const file = new File([await r.blob()], 'ECHO-project-report.pdf', {type: 'application/pdf'});
      if (navigator.canShare?.({files: [file]})) return await navigator.share({files: [file], title: 'ECHO project report'});
      el('a', {href: URL.createObjectURL(file), download: file.name}).click();
      msg.textContent = 'PDF downloaded. Attach it in your WhatsApp chat.';
    } catch (x) { if (x.name !== 'AbortError') msg.textContent = 'Could not share the PDF. Try again.'; }
  });
  show('Send report', el('div', {textContent: `Signed in as ${user.name}`}), field('Report', past), field('Message', text), field('WhatsApp number', phone), msg,
    el('div', {className: 'row'}, send, pdf, btn('Log out', async () => {
      try { await api('logout', {}); setUser(null); authPanel(false); } catch (x) { msg.textContent = x.message; }
    })));
  try {
    for (const r of await api('reports')) past.append(el('option', {value: r.body, textContent: `Sent to ${r.phone}, ${new Date(r.created * 1000).toLocaleString()}`}));
  } catch (x) { msg.textContent = x.message; }
}
api('me').then(setUser).catch(() => {});
})();
