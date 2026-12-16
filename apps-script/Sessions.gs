function activeSession_() {
  return rows_('Sessioni').find(s => s.stato === 'attiva') || null;
}

// Pubblica: espone solo id e nome
function getActiveSession() {
  const s = activeSession_();
  return s ? { id: s.id, nome: s.nome } : null;
}

function adminListSessions() {
  requireAdmin_();
  return rows_('Sessioni');
}

function adminCreateSession(name) {
  const who = requireAdmin_();
  const nome = String(name || '').trim();
  if (!/^[\p{L}\p{N}][\p{L}\p{N} ._'-]{0,59}$/u.test(nome)) throw new Error('Nome non valido');
  return locked_(() => {
    if (rows_('Sessioni').some(s => s.nome.toLowerCase() === nome.toLowerCase())) {
      throw new Error('Esiste già una serata con questo nome');
    }
    const folder = DriveApp.getFolderById(props_().getProperty('ROOT_ID')).createFolder(nome);
    const id = Utilities.getUuid();
    add_('Sessioni', [id, nome, 'programmata', folder.getId(), new Date().toISOString()]);
    log_('sessione_creata', nome + ' / ' + who);
    return id;
  });
}

function adminSetSessionState(id, state) {
  const who = requireAdmin_();
  if (!['attiva', 'terminata'].includes(state)) throw new Error('Stato non valido');
  return locked_(() => {
    const all = rows_('Sessioni');
    const target = all.find(s => s.id === id);
    if (!target) throw new Error('Serata inesistente');
    const col = HEADERS.Sessioni.indexOf('stato') + 1;
    if (state === 'attiva') {
      all.filter(s => s.stato === 'attiva' && s.id !== id)
        .forEach(s => sheet_('Sessioni').getRange(s._row, col).setValue('terminata'));
    }
    sheet_('Sessioni').getRange(target._row, col).setValue(state);
    log_('sessione_' + state, target.nome + ' / ' + who);
    return true;
  });
}
