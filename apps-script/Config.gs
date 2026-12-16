const CFG = {
  ROOT: 'DISCOTECA PHOTO WALL',
  MAX_BYTES: 3 * 1024 * 1024,
  MAX_PER_DEVICE: 5,      // per serata
  MAX_PER_SESSION: 1500,  // tetto anti-abuso
  CONSENT_VERSION: '1',
  RETENTION_DAYS: 30
};
const HEADERS = {
  Sessioni: ['id', 'nome', 'stato', 'folderId', 'creata'],
  Foto: ['uploadId', 'sessionId', 'fileId', 'nome', 'deviceId', 'data', 'moderazione', 'consenso'],
  Log: ['data', 'azione', 'dettaglio']
};
const props_ = () => PropertiesService.getScriptProperties();
