// Simulazione locale con servizi Google finti: node test/flow.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), crypto = require('crypto');
const sheets = {}, files = {}, props = { DB_ID: 'db', ROOT_ID: 'root', CLIENT_ID: 'cid', ADMINS: 'a@x.it' };
const sheet = n => { const d = sheets[n]; return {
  getDataRange: () => ({ getDisplayValues: () => d.map(r => r.slice()) }), getLastRow: () => d.length, getMaxRows: () => 1000, insertRowsAfter() {},
  deleteRow: r => d.splice(r - 1, 1),
  getRange: (r, c) => ({ setNumberFormat() { return this; }, setValues: v => { d[r - 1] = v[0].map(String); }, setValue: v => { d[r - 1][c - 1] = v; } }) }; };
const file = id => ({ getId: () => id, setTrashed: () => { files[id].trashed = true; }, getThumbnail: () => null,
  getBlob: () => ({ getContentType: () => 'image/jpeg', getBytes: () => files[id].bytes }) });
const cache = {};
const ctx = {
  console,
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] }) },
  SpreadsheetApp: { openById: () => ({ getSheetByName: sheet }), flush() {} },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  CacheService: { getScriptCache: () => ({ get: k => cache[k], put: (k, v) => { cache[k] = v; } }) },
  DriveApp: { getFolderById: () => ({ createFolder: () => ({ getId: () => 'folder' }),
    createFile: b => { const id = 'f' + Object.keys(files).length; files[id] = { bytes: b }; return file(id); } }), getFileById: file },
  Utilities: { getUuid: () => crypto.randomUUID(), base64Decode: s => [...Buffer.from(s, 'base64')], base64Encode: b => Buffer.from(b).toString('base64'),
    newBlob: b => b, computeDigest: (a, s) => [...crypto.createHash('sha256').update(s).digest()], DigestAlgorithm: {} },
  UrlFetchApp: { fetch: u => ({ getResponseCode: () => u.endsWith('good') ? 200 : 400,
    getContentText: () => JSON.stringify({ aud: 'cid', email: 'a@x.it', email_verified: 'true', exp: Date.now() / 1000 + 600 }) }) },
  ContentService: { createTextOutput: t => ({ setMimeType: () => JSON.parse(t) }), MimeType: {} }
};
vm.createContext(ctx);
const dir = __dirname + '/../apps-script/';
vm.runInContext(fs.readdirSync(dir).filter(f => f.endsWith('.gs')).map(f => fs.readFileSync(dir + f, 'utf8')).join('\n') + '\nthis.H=HEADERS;', ctx);
for (const n in ctx.H) sheets[n] = [ctx.H[n].slice()];
const post = q => ctx.doPost({ postData: { contents: JSON.stringify(q) } });
const ok = q => { const r = post(q); assert(r.ok, r.error); return r.data; };
const adm = q => ok({ token: 'good', ...q });

assert(!post({ action: 'sessions' }).ok);
assert(!post({ action: 'sessions', token: 'bad' }).ok);
const id = adm({ action: 'create', name: '001' });
adm({ action: 'state', id, state: 'attiva' });
assert.strictEqual(ok({ action: 'status' }).nome, '001');
const photo = { uploadId: crypto.randomUUID(), sessionId: id, deviceId: crypto.randomUUID(), name: '=1+1', consent: true, data: Buffer.from([255, 216, 255, 0]).toString('base64') };
ok({ action: 'upload', photo });
assert(ok({ action: 'upload', photo }).duplicate);
let r = adm({ action: 'photos', sessionId: id });
assert.strictEqual(r.counts['in attesa'], 1);
assert.strictEqual(r.items[0].nome, "'=1+1");
adm({ action: 'moderate', id: photo.uploadId, value: 'approvata' });
assert.strictEqual(adm({ action: 'photos', sessionId: id, filter: 'approvata' }).items.length, 1);
adm({ action: 'remove', id: photo.uploadId });
assert.strictEqual(adm({ action: 'photos', sessionId: id }).counts.totale, 0);
adm({ action: 'state', id, state: 'terminata' });
assert(!post({ action: 'upload', photo: { ...photo, uploadId: crypto.randomUUID() } }).ok);
console.log('Flusso simulato: OK');
