// Puente entre la app y Firebase: la app pide la base de datos y espera a que fb.js
// confirme que el profe ha entrado con Google y tiene acceso.
window.__fbReady = new Promise(r => { window.__fbResolve = r; });
window.claude = { use: n => n === 'db' ? window.__fbReady
  : n === 'user' ? window.__fbReady.then(() => ({ id: async () => window.__fbUid || null }))
  : Promise.resolve(null) };
