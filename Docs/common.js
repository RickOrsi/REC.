const LOGO = 'https://res.cloudinary.com/dqt688mhv/image/upload/c_crop,g_north_west,h_270,w_883,x_84,y_362/REC_logo_wlvdp3.png';
document.querySelectorAll('img.logo').forEach(i => { i.src = LOGO; i.alt = 'REC.'; });
const $ = s => document.querySelector(s);
async function api(body) {
  if (!REC.API_URL) throw new Error('Configura API_URL in config.js');
  // text/plain evita il preflight CORS, che Apps Script non gestisce
  const r = await fetch(REC.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!j.ok) { const e = new Error(j.error); e.server = true; throw e; }
  return j.data;
}
