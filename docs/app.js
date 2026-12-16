let session, name = '', data = '', uploadId = '';
let device = localStorage.getItem('rec-device');
if (!device) localStorage.setItem('rec-device', device = crypto.randomUUID());
const show = id => ['start', 'camera', 'preview', 'done'].forEach(s => $('#' + s).hidden = s !== id);
const say = t => $('#msg').textContent = t;

async function init() {
  const err = configError(['API_URL', 'TITOLARE', 'EMAIL_PRIVACY']);
  if (err) { show(); say(err); return; }
  try {
    session = await api({ action: 'status' });
    if (!session) { show(); say('Al momento non è possibile caricare fotografie.'); return; }
    say(''); $('#session').textContent = session.nome; show('start');
  } catch (e) { say('Connessione non riuscita. Ricarica la pagina.'); }
}
$('#go').onclick = () => { name = $('#name').value; show('camera'); };
$('#anon').onclick = () => { name = ''; show('camera'); };
document.querySelectorAll('input[type=file]').forEach(input => input.onchange = async () => {
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  try {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await img.decode();
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = img.width * k; c.height = img.height * k;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(img.src);
    const out = c.toDataURL('image/jpeg', .82);
    $('#shot').src = out; data = out.split(',')[1]; uploadId = crypto.randomUUID();
    say(''); show('preview');
  } catch (e) { say('Formato non leggibile: scegli una foto JPG o PNG.'); }
});
$('#ok').onchange = () => $('#send').disabled = !$('#ok').checked;
$('#retake').onclick = () => show('camera');
$('#send').onclick = async () => {
  $('#send').disabled = $('#retake').disabled = true;
  // stesso uploadId a ogni tentativo: il server scarta i doppioni
  for (let i = 0; i < 4; i++) {
    say(i ? 'Riprovo…' : 'Caricamento in corso…');
    try {
      await api({ action: 'upload', photo: { uploadId, sessionId: session.id, deviceId: device, name, consent: $('#ok').checked, data } });
      say(''); show('done'); break;
    } catch (e) {
      const busy = !e.server || /lock|simultaneous|too many|timeout/i.test(e.message);
      if (!busy || i === 3) { say((e.server ? e.message : 'Rete instabile') + '. Puoi riprovare.'); break; }
      await new Promise(r => setTimeout(r, (i + 1) * 2000 + Math.random() * 2000));
    }
  }
  $('#send').disabled = !$('#ok').checked; $('#retake').disabled = false;
};
$('#again').onclick = () => show('camera');
init();
