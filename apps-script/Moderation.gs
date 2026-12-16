const dataUrl_ = blob => 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes());

function findPhoto_(id) {
  const f = rows_('Foto').find(r => r.uploadId === id);
  if (!f) throw new Error('Foto inesistente');
  return f;
}
function listPhotos_(sessionId, filter, page) {
  const all = rows_('Foto').filter(f => f.sessionId === sessionId);
  const counts = { totale: all.length, 'in attesa': 0, approvata: 0, rifiutata: 0 };
  all.forEach(f => counts[f.moderazione]++);
  const list = all.filter(f => !filter || f.moderazione === filter).reverse();
  const start = (Number(page) || 0) * 12;
  const items = list.slice(start, start + 12).map(f => {
    const file = DriveApp.getFileById(f.fileId);
    return { id: f.uploadId, nome: f.nome, data: f.data, stato: f.moderazione, src: dataUrl_(file.getThumbnail() || file.getBlob()) };
  });
  return { counts: counts, items: items, more: list.length > start + 12 };
}
function fullPhoto_(id) {
  return dataUrl_(DriveApp.getFileById(findPhoto_(id).fileId).getBlob());
}
function moderate_(id, value) {
  if (!['approvata', 'rifiutata', 'in attesa'].includes(value)) throw new Error('Stato non valido');
  return locked_(() => {
    sheet_('Foto').getRange(findPhoto_(id)._row, HEADERS.Foto.indexOf('moderazione') + 1).setValue(value);
    log_('foto_' + value, id + ' / ' + ADMIN);
    return true;
  });
}
// Il file va nel cestino di Drive (eliminato da Google dopo 30 giorni, o subito svuotando il cestino)
function removePhoto_(id) {
  return locked_(() => {
    const f = findPhoto_(id);
    DriveApp.getFileById(f.fileId).setTrashed(true);
    sheet_('Foto').deleteRow(f._row);
    log_('foto_eliminata', id + ' / ' + ADMIN);
    return true;
  });
}
function purgeOld() {
  const limit = Date.now() - CFG.RETENTION_DAYS * 864e5;
  ADMIN = 'conservazione automatica';
  rows_('Foto').filter(f => Date.parse(f.data) < limit).slice(0, 200).forEach(f => removePhoto_(f.uploadId));
}
