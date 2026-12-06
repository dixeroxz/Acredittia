/* =================== FIRESTORE REAL-TIME SYNC =================== */
function sanitize(obj) {
  // Remove undefined values for Firestore
  return JSON.parse(JSON.stringify(obj, (k,v) => v === undefined ? null : v));
}

function setupRealtimeSync() {
  if (!db || currentCompanyId === 'tiex') return;
  // Clean up old listeners
  realtimeUnsub.forEach(u => u());
  realtimeUnsub = [];

  const cid = currentCompanyId;

  // Workers
  const unsubW = db.collection('companies').doc(cid).collection('workers')
    .onSnapshot(snap => {
      if (_rendering) return;
      const loaded = snap.docs.map(d => {
        const data = d.data();
        if (!data.docs || !data.docs.length) {
          data.docs = mkDocsLevel('personal', data.tstatus||'falta', data.vg||'', undefined, data.contrato);
        }
        return data;
      });
      personal = loaded;
      if (!$('#app').classList.contains('hidden')) { _rendering=true; render(); _rendering=false; }
    }, err => console.warn('Workers listener error:', err));

  // Equipos
  const unsubE = db.collection('companies').doc(cid).collection('equipos')
    .onSnapshot(snap => {
      if (_rendering) return;
      const loaded = snap.docs.map(d => {
        const data = d.data();
        if (!data.docs || !data.docs.length) {
          data.docs = mkDocsLevel('equipo', data.tstatus||'falta', data.vg||'', undefined, data.contrato);
        }
        return data;
      });
      equipos = loaded;
      if (!$('#app').classList.contains('hidden')) { _rendering=true; render(); _rendering=false; }
    }, err => console.warn('Equipos listener error:', err));

  // Contratos
  const unsubC = db.collection('companies').doc(cid).collection('contratos')
    .onSnapshot(snap => {
      if (_rendering || snap.empty) return;
      CONTRATOS = snap.docs.map(d => d.data());
      if (!$('#app').classList.contains('hidden')) { _rendering=true; render(); _rendering=false; }
    }, err => console.warn('Contratos listener error:', err));

  realtimeUnsub = [unsubW, unsubE, unsubC];
}

