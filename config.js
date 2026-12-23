// 1) Pega aquí los datos de tu proyecto de Firebase
//    (Firebase → Configuración del proyecto → Tus apps → App web → "firebaseConfig").
//    Estos datos NO son secretos: la seguridad la ponen las reglas de Firestore.
export const firebaseConfig = {
  apiKey: "PEGA_AQUI",
  authDomain: "PEGA_AQUI.firebaseapp.com",
  projectId: "PEGA_AQUI",
  storageBucket: "PEGA_AQUI.appspot.com",
  messagingSenderId: "PEGA_AQUI",
  appId: "PEGA_AQUI"
};

// 2) Tu correo (administración: es quien da y quita acceso a otros profes).
//    Escríbelo en minúsculas y que sea el mismo que en firestore.rules.
export const ADMIN_EMAIL = "tu.correo@pm.csfa.es";

// 3) Solo pueden entrar cuentas de este dominio.
export const DOMINIO = "pm.csfa.es";
