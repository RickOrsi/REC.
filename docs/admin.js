let token = '', list = [], page = 0;
const call = (action, extra) => api({ action, token, ...extra });
const current = () => list.find(s => s.id === $('#sessions').value);
function initLogin() {
  const err = configError(['API_URL', 'GOOGLE_CLIENT_ID']);
  if (err) { $('#gbtn').textContent = err; return; }
  google.accounts.id.initialize({ client_id: REC.GOOGLE_CLIENT_ID, callback: async r => {
    token = r.credential;
    try { await sessions(); $('#login').hidden = true; $('#app').hidden = false; } catch (e) { alert(e.message); }
  } });
  google.accounts.id.renderButton($('#gbtn'), { theme: 'filled_black', size: 'large' });
}
async function run(fn) {
  $('#msg').textContent = 'Attendi…';
  try { await fn(); $('#msg').textContent = ''; } catch (e) { $('#msg').textContent = e.message; }
}
async function sessions(select) {
  list = await call('sessions');
  const act = list.find(s => s.stato === 'attiva');
  $('#sessions').replaceChildren(...list.slice().reverse().map(s => new Option(s.nome + ' (' + s.stato + ')', s.id)));
  if (select || act) $('#sessions').value = select || act.id;
  $('#active').textContent = act ? 'Attiva: ' + act.nome : 'Nessuna serata attiva';
  page = 0; await photos();
}
function button(text, fn, ghost) {
  const b = document.createElement('button');
  b.textContent = text; if (ghost) b.className = 'ghost';
  b.onclick = () => { b.disabled = true; run(fn).finally(() => b.disabled = false); };
  return b;
}
async function photos() {
  const s = current();
  $('#grid').replaceChildren(); $('#counts').textContent = '';
  if (!s) return;
  $('#drive').href = 'https://drive.google.com/drive/folders/' + s.folderId;
  const r = await call('photos', { sessionId: s.id, filter: $('#filter').value, page });
  $('#counts').textContent = Object.entries(r.counts).map(([k, v]) => k + ': ' + v).join(' | ');
  $('#prev').hidden = !page; $('#next').hidden = !r.more;
  r.items.forEach(p => {
    const card = document.createElement('div'); card.className = 'card';
    const img = new Image(); img.src = p.src; img.alt = p.nome;
    img.onclick = () => run(async () => { img.src = await call('full', { id: p.id }); img.style.objectFit = 'contain'; });
    const info = document.createElement('p');
    info.textContent = `${p.nome}, ${new Date(p.data).toLocaleString('it-IT')}, ${p.stato}, ${s.nome}`;
    const set = value => async () => { await call('moderate', { id: p.id, value }); await photos(); };
    card.append(img, info, button('Approva', set('approvata')), button('Rifiuta', set('rifiutata'), true),
      button('Elimina', async () => { if (confirm('Eliminare la foto?')) { await call('remove', { id: p.id }); await photos(); } }, true));
    $('#grid').append(card);
  });
}
const setState = state => () => run(async () => {
  const s = current();
  if (s && confirm((state === 'attiva' ? 'Attivare ' : 'Terminare ') + s.nome + '?')) { await call('state', { id: s.id, state }); await sessions(s.id); }
});
$('#activate').onclick = setState('attiva');
$('#close').onclick = setState('terminata');
$('#create').onclick = () => run(async () => { const id = await call('create', { name: $('#newname').value }); $('#newname').value = ''; await sessions(id); });
$('#sessions').onchange = $('#filter').onchange = () => { page = 0; run(photos); };
$('#prev').onclick = () => { page--; run(photos); };
$('#next').onclick = () => { page++; run(photos); };
