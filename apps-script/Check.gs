// Eseguire dall'editor: elenca cosa manca
function diagnostica() {
  const p = props_();
  ['ROOT_ID', 'DB_ID', 'ADMINS', 'CLIENT_ID'].forEach(k => console.log(k + ': ' + (p.getProperty(k) || 'MANCA')));
  console.log('Pulizia giornaliera: ' + (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'purgeOld') ? 'ok' : 'MANCA'));
}
