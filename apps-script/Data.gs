function sheet_(name) {
  return SpreadsheetApp.openById(props_().getProperty('DB_ID')).getSheetByName(name);
}
function rows_(name) {
  const [head, ...data] = sheet_(name).getDataRange().getDisplayValues();
  return data.map((r, i) => head.reduce((o, k, j) => (o[k] = r[j], o), { _row: i + 2 }));
}
// Formato testo: "001" non deve diventare 1
function add_(name, values) {
  const s = sheet_(name);
  // getRange non aggiunge righe da solo: senza questo si blocca dopo 1000 righe
  if (s.getLastRow() >= s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 500);
  s.getRange(s.getLastRow() + 1, 1, 1, values.length).setNumberFormat('@').setValues([values]);
}
function log_(action, detail) {
  add_('Log', [new Date().toISOString(), action, String(detail)]);
}
function locked_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const out = fn();
    SpreadsheetApp.flush();
    return out;
  } finally {
    lock.releaseLock();
  }
}
