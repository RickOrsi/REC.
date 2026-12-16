// p = { uploadId, sessionId, deviceId, name, consent, data (JPEG in base64) }
function uploadPhoto(p) {
  const uuid = /^[0-9a-f-]{36}$/i;
  if (!p || !uuid.test(p.uploadId) || !uuid.test(p.deviceId)) throw new Error('Richiesta non valida');
  if (p.consent !== true) throw new Error('Consenso mancante');
  if (typeof p.data !== 'string' || p.data.length > CFG.MAX_BYTES * 1.4) throw new Error('Foto troppo grande');

  const bytes = Utilities.base64Decode(p.data);
  const jpeg = bytes.length > 3 && (bytes[0] & 255) === 0xFF && (bytes[1] & 255) === 0xD8 && (bytes[2] & 255) === 0xFF;
  if (!jpeg || bytes.length > CFG.MAX_BYTES) throw new Error('File non valido');

  const session = activeSession_();
  if (!session || session.id !== p.sessionId) throw new Error('La serata è chiusa');
  if (check_(p)) return { ok: true, duplicate: true };

  // Scrittura su Drive fuori dal lock, per non mettere in coda tutti
  const file = DriveApp.getFolderById(session.folderId)
    .createFile(Utilities.newBlob(bytes, 'image/jpeg', p.uploadId + '.jpg'));
  try {
    return locked_(() => {
      const now = activeSession_();
      if (!now || now.id !== session.id) throw new Error('La serata è chiusa');
      if (check_(p)) {
        file.setTrashed(true);
        return { ok: true, duplicate: true };
      }
      let name = String(p.name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 40);
      if (/^[=+\-@]/.test(name)) name = "'" + name;
      add_('Foto', [p.uploadId, session.id, file.getId(), name || 'Anonimo', p.deviceId,
        new Date().toISOString(), 'in attesa', CFG.CONSENT_VERSION]);
      return { ok: true };
    });
  } catch (e) {
    file.setTrashed(true);
    throw e;
  }
}

// true se già caricata; errore se si superano i limiti
function check_(p) {
  const photos = rows_('Foto');
  if (photos.some(f => f.uploadId === p.uploadId)) return true;
  const inSession = photos.filter(f => f.sessionId === p.sessionId);
  if (inSession.length >= CFG.MAX_PER_SESSION) throw new Error('Album pieno');
  if (inSession.filter(f => f.deviceId === p.deviceId).length >= CFG.MAX_PER_DEVICE) {
    throw new Error('Hai raggiunto il limite di foto per stasera');
  }
  return false;
}
