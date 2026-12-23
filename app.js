// Paste your Worker address between the quotes to turn on sync.
const API = '';
const KEY = 'ascend', $ = s => document.querySelector(s), uid = () => Math.random().toString(36).slice(2, 9);
const fresh = () => ({ name: '', accent: '#30d158', xp: 0, spent: 0, updated: 0, days: {}, bonus: {},
  quests: [['20 push-ups', 30], ['Walk 30 minutes', 40], ['Drink 8 glasses of water', 20], ['Stretch 5 minutes', 15]].map(([t, xp]) => ({ id: uid(), t, xp })),
  rewards: [['Movie night', 150], ['Favourite snack', 100], ['New gym gear', 1000]].map(([t, cost]) => ({ id: uid(), t, cost })) });
let S = fresh(), tab = 'today', syncKey = '', note = API ? 'Not connected' : 'Saved on this device only', timer;
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY)) }; syncKey = localStorage.getItem(KEY + 'key') || ''; } catch {}

const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const day = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return d.toLocaleDateString('en-CA'); };
const level = xp => { let l = 1, need = 100; while (xp >= need) { xp -= need; l++; need += 50; } return { l, xp, need }; };
const streak = () => { let i = S.days[day()]?.length ? 0 : 1, n = 0; while (S.days[day(i++)]?.length) n++; return n; };
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
function save() { S.updated = Date.now(); store(); render(); clearTimeout(timer); timer = setTimeout(sync, 800); }

async function sync() {
  if (!API || !syncKey) return;
  const url = API.replace(/\/$/, '') + '/state', headers = { Authorization: 'Bearer ' + syncKey };
  try {
    const res = await fetch(url, { headers }); if (!res.ok) throw 0;
    const remote = await res.json();
    if (remote && remote.updated > S.updated) { S = remote; store(); }
    else if (!remote || S.updated > remote.updated) {
      if (!S.updated) S.updated = Date.now();
      const put = await fetch(url, { method: 'PUT', headers, body: JSON.stringify(S) }); if (!put.ok) throw 0;
    }
    note = 'Synced';
  } catch { note = 'Offline. Will sync later.'; }
  if (!document.activeElement.matches('input')) render();
}

const list = (items, empty) => `<div class="list">${items.join('') || `<p class="row">${empty}</p>`}</div>`;
function streakCard() {
  const n = streak(), today = S.days[day()]?.length, next = [3, 7, 14, 30, 50, 100, 365].find(m => m > n) || n + 100;
  const week = [6, 5, 4, 3, 2, 1, 0].map(i => { const d = new Date(); d.setDate(d.getDate() - i); const hit = S.days[day(i)]?.length;
    return `<span class="${hit ? 'hit' : ''} ${i ? '' : 'now'}"><i>${hit ? '✓' : ''}</i>${d.toLocaleDateString('en', { weekday: 'narrow' })}</span>`; }).join('');
  return `<section class="streak ${today ? 'lit' : ''}"><div class="top"><em>🔥</em><div><b>${n}</b> day streak<small>${today ? `${next - n} more to reach ${next} days` : n ? 'Do one quest today to keep it' : 'Do one quest to start a streak'}</small></div></div><div class="week">${week}</div></section>`;
}
const views = {
  today() {
    const L = level(S.xp), done = S.days[day()] || [];
    return `<h1>${S.name ? 'Hi, ' + esc(S.name) : 'Today'}</h1>
    ${streakCard()}
    <div class="ring" style="--p:${L.xp / L.need * 100}"><b>${L.l}</b><small>level</small></div>
    <p class="center">${L.xp} / ${L.need} XP</p><h2>Daily quests</h2>` +
    list(S.quests.map(q => { const d = done.find(x => x.id === q.id); return `<div class="row ${d ? 'done' : ''}"><button class="check" data-do="toggle" data-id="${q.id}" aria-label="Complete ${esc(q.t)}">${d ? '✓' : ''}</button><span class="grow">${esc(q.t)}<small>${q.xp} XP</small></span><button class="x" data-do="delQ" data-id="${q.id}" aria-label="Delete">✕</button></div>`; }), 'Add your first quest below.') +
    `<form data-form="quests"><input name="t" placeholder="New quest" required maxlength="60"><input class="n" name="n" type="number" min="5" max="500" value="20" aria-label="XP"><button class="primary">Add</button></form>`;
  },
  rewards() {
    const coins = S.xp - S.spent;
    return `<h1>Rewards</h1><p>${coins} XP to spend. Spending never lowers your level.</p><h2>Your shelf</h2>` +
    list(S.rewards.map(r => `<div class="row"><span class="grow">${esc(r.t)}<small>${r.cost} XP</small></span><button class="${coins >= r.cost ? 'primary' : ''}" data-do="claim" data-id="${r.id}" ${coins >= r.cost ? '' : 'disabled style="opacity:.4"'}>Claim</button><button class="x" data-do="delR" data-id="${r.id}" aria-label="Delete">✕</button></div>`), 'Add something worth working for.') +
    `<form data-form="rewards"><input name="t" placeholder="New reward" required maxlength="60"><input class="n" name="n" type="number" min="10" value="200" aria-label="Cost"><button class="primary">Add</button></form>`;
  },
  you() {
    return `<h1>You</h1><h2>Name</h2><input id="name" value="${esc(S.name)}" maxlength="20" placeholder="Your name">
    <h2>Colour</h2><div class="dots">${['#30d158', '#0a84ff', '#bf5af2', '#ff375f', '#ff9f0a'].map(c => `<button style="background:${c}" data-do="colour" data-id="${c}" aria-label="Colour ${c}">${c === S.accent ? '✓' : ''}</button>`).join('')}</div>
    <h2>Sync</h2><p>${note}</p><div class="stack"><input id="key" type="password" placeholder="Secret sync key (16+ characters)" value="${esc(syncKey)}"><button data-do="connect">Connect</button>
    <button data-do="newKey">Make a new key</button></div><h2>Backup</h2><div class="stack"><button data-do="backup">Copy backup</button><button data-do="restore">Restore backup</button></div>`;
  }
};
function render() {
  document.documentElement.style.setProperty('--a', S.accent);
  $('#view').innerHTML = views[tab]();
  document.querySelectorAll('nav button').forEach(b => b.className = b.dataset.tab === tab ? 'on' : '');
}
function burst(x, y, text) {
  const add = (cls, css, t = '') => { const e = document.createElement('i'); e.className = cls; e.style.cssText = css; e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 1200); };
  add('float', `left:${x}px;top:${y - 20}px;font-style:normal`, text);
  for (let i = 0; i < 28; i++) add('bit', `left:${x}px;top:${y}px;background:${[S.accent, '#fff', '#ffd60a'][i % 3]};--x:${Math.random() * 240 - 80}px;--y:${Math.random() * 240 - 160}px`);
}
function celebrate(icon, title, text) {
  $('#pop').innerHTML = `<div><span>${icon}</span><h1>${title}</h1><p>${text}</p><br><button class="primary">Keep going</button></div>`;
  $('#pop').hidden = false;
}
const actions = {
  toggle(id, e) {
    const q = S.quests.find(q => q.id === id), done = S.days[day()] ||= [], i = done.findIndex(x => x.id === id);
    if (i > -1) {
      const back = done[i].xp + (S.bonus[day()] ? 50 : 0);
      if (S.xp - S.spent < back) return alert('You already spent this XP, so it can’t be undone.');
      S.xp -= back; delete S.bonus[day()]; done.splice(i, 1); return save();
    }
    const before = level(S.xp).l, first = !done.length;
    done.push({ id, xp: q.xp }); S.xp += q.xp;
    const all = S.quests.every(q => done.some(x => x.id === q.id)) && !S.bonus[day()];
    if (all) { S.bonus[day()] = true; S.xp += 50; }
    burst(e.clientX, e.clientY, `+${q.xp} XP`); navigator.vibrate?.(30); save();
    if (level(S.xp).l > before) celebrate('🏆', `Level ${level(S.xp).l}`, all ? 'All quests done too: +50 bonus XP.' : 'You levelled up.');
    else if (all) celebrate('⭐️', 'All quests done', '+50 bonus XP');
    else if (first) celebrate('🔥', `${streak()} day streak`, 'Come back tomorrow to keep it going.');
  },
  delQ(id) { if (confirm('Delete this quest?')) { S.quests = S.quests.filter(q => q.id !== id); save(); } },
  delR(id) { if (confirm('Delete this reward?')) { S.rewards = S.rewards.filter(r => r.id !== id); save(); } },
  claim(id) { const r = S.rewards.find(r => r.id === id); if (S.xp - S.spent >= r.cost && confirm(`Spend ${r.cost} XP on ${r.t}?`)) { S.spent += r.cost; save(); celebrate('🎁', 'Reward claimed', esc(r.t)); } },
  colour(c) { S.accent = c; save(); },
  newKey() { if (!syncKey || confirm('Replace your current key?')) { $('#key').value = crypto.randomUUID(); alert('Tap Connect, then save this key somewhere safe.'); $('#key').type = 'text'; } },
  connect() {
    const k = $('#key').value.trim(); if (k && k.length < 16) return alert('Use at least 16 characters.');
    if (k !== syncKey) { syncKey = k; S.updated = 0; store(); try { localStorage.setItem(KEY + 'key', k); } catch {} }
    sync();
  },
  backup() { const t = JSON.stringify(S); navigator.clipboard.writeText(t).then(() => alert('Backup copied. Paste it into Notes.'), () => prompt('Copy this backup:', t)); },
  restore() { try { const d = JSON.parse(prompt('Paste your backup:')); if (!Array.isArray(d.quests) || !d.days) throw 0; S = { ...fresh(), ...d }; save(); } catch { alert('That isn’t a valid backup.'); } }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.closest('#pop')) return $('#pop').hidden = true;
  if (b.dataset.tab) { tab = b.dataset.tab; render(); } else if (b.dataset.do) actions[b.dataset.do](b.dataset.id, e);
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, kind = f.dataset.form, n = Math.max(1, Math.round(+f.elements.n.value) || 20), t = f.elements.t.value.trim();
  if (t) { S[kind].push({ id: uid(), t, [kind === 'quests' ? 'xp' : 'cost']: n }); save(); }
});
document.addEventListener('change', e => { if (e.target.id === 'name') { S.name = e.target.value.trim(); save(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { render(); sync(); } });
render(); sync();
