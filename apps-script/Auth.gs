let ADMIN = ''; // valorizzata solo dopo la verifica del token, per la singola richiesta

function verifyAdmin_(token) {
  if (!token) throw new Error('Accesso non autorizzato');
  const cache = CacheService.getScriptCache();
  const key = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token));
  let email = cache.get(key);
  if (!email) {
    const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token), { muteHttpExceptions: true });
    const t = res.getResponseCode() === 200 ? JSON.parse(res.getContentText()) : {};
    const ttl = Math.floor(Number(t.exp) - Date.now() / 1000);
    if (t.aud !== props_().getProperty('CLIENT_ID') || String(t.email_verified) !== 'true' || !(ttl > 0)) {
      throw new Error('Accesso non autorizzato');
    }
    email = t.email.toLowerCase();
    cache.put(key, email, Math.min(ttl, 600));
  }
  const admins = (props_().getProperty('ADMINS') || '').toLowerCase().split(',').map(s => s.trim());
  if (!admins.includes(email)) throw new Error('Accesso non autorizzato');
  ADMIN = email;
}

function requireAdmin_() {
  if (!ADMIN) throw new Error('Accesso non autorizzato');
  return ADMIN;
}

// Eseguire una volta dall'editor
function setup() {
  const p = props_();
  if (!p.getProperty('ROOT_ID')) p.setProperty('ROOT_ID', DriveApp.createFolder(CFG.ROOT).getId());
  if (!p.getProperty('DB_ID')) {
    const ss = SpreadsheetApp.create('REC Photo Wall - DB');
    Object.keys(HEADERS).forEach(n => ss.insertSheet(n).appendRow(HEADERS[n]));
    ss.deleteSheet(ss.getSheets()[0]);
    DriveApp.getFileById(ss.getId()).moveTo(DriveApp.getFolderById(p.getProperty('ROOT_ID')));
    p.setProperty('DB_ID', ss.getId());
  }
  if (!p.getProperty('ADMINS')) p.setProperty('ADMINS', Session.getEffectiveUser().getEmail());
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'purgeOld')) {
    ScriptApp.newTrigger('purgeOld').timeBased().everyDays(1).atHour(5).create();
  }
}
