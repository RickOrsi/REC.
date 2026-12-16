const LOGO = 'https://res.cloudinary.com/dqt688mhv/image/upload/c_crop,g_north_west,h_270,w_883,x_84,y_362/REC_logo_wlvdp3.png';
document.querySelectorAll('img.logo').forEach(i => { i.src = LOGO; i.alt = 'REC.'; });
const $ = s => document.querySelector(s);
// Restituisce cosa manca in config.js (stringa vuota = tutto a posto)
function configError(keys) {
  if (location.protocol === 'file:') return 'Apri la pagina dall\u2019indirizzo pubblicato, non dal file sul computer.';
  const bad = keys.filter(k => !String(REC[k] || '').trim());
  if (keys.includes('API_URL') && REC.API_URL && !/\/exec$/.test(REC.API_URL)) bad.push('API_URL (deve finire con /exec)');
  if (keys.includes('GOOGLE_CLIENT_ID') && REC.GOOGLE_CLIENT_ID && !/\.apps\.googleusercontent\.com$/.test(REC.GOOGLE_CLIENT_ID)) bad.push('GOOGLE_CLIENT_ID (formato errato)');
  return bad.length ? 'Configurazione incompleta in config.js: ' + bad.join(', ') : '';
}
async function api(body) {
  if (!REC.API_URL) throw new Error('Configura API_URL in config.js');
  // text/plain evita il preflight CORS, che Apps Script non gestisce
  const r = await fetch(REC.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!j.ok) { const e = new Error(j.error); e.server = true; throw e; }
  return j.data;
}
