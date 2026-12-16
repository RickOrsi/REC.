function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() {
  return json_({ ok: true, data: getActiveSession() });
}
function doPost(e) {
  ADMIN = '';
  try {
    const q = JSON.parse(e.postData.contents);
    const pub = { status: () => getActiveSession(), upload: () => uploadPhoto(q.photo) };
    const adm = {
      sessions: () => adminListSessions(),
      create: () => adminCreateSession(q.name),
      state: () => adminSetSessionState(q.id, q.state),
      photos: () => listPhotos_(q.sessionId, q.filter, q.page),
      full: () => fullPhoto_(q.id),
      moderate: () => moderate_(q.id, q.value),
      remove: () => removePhoto_(q.id)
    };
    if (Object.prototype.hasOwnProperty.call(pub, q.action)) return json_({ ok: true, data: pub[q.action]() });
    verifyAdmin_(q.token);
    if (!Object.prototype.hasOwnProperty.call(adm, q.action)) throw new Error('Azione sconosciuta');
    return json_({ ok: true, data: adm[q.action]() });
  } catch (err) {
    return json_({ ok: false, error: err.message });
  }
}
