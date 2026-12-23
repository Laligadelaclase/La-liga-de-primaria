# Liga de primaria · Instalación con Firebase y GitHub Pages

Todo se hace desde el navegador. No hay que instalar ningún programa.
Tiempo aproximado: 30 minutos. Usa tu cuenta de Google @pm.csfa.es.

## Qué hay en esta carpeta

| Archivo | Para qué sirve |
|---|---|
| `index.html`, `app.js`, `fb.js`, `shim.js` | La aplicación y la conexión con Firebase |
| `config.js` | Los datos de tu proyecto de Firebase y tu correo (hay que rellenarlo) |
| `firestore.rules` | Las reglas de seguridad (se pegan en Firebase) |
| `manifest.webmanifest`, `sw.js`, `icons/` | Para poder instalarla como app |

## 1. Crear el proyecto de Firebase

1. Entra en https://console.firebase.google.com con tu cuenta @pm.csfa.es.
2. **Crear un proyecto** → nombre `liga-primaria` → desactiva Google Analytics → **Crear**.

## 2. Activar el acceso con Google

1. Menú izquierdo: **Compilación → Authentication → Comenzar**.
2. Pestaña **Método de acceso** → **Google** → **Habilitar** → elige tu correo de asistencia → **Guardar**.

## 3. Crear la base de datos y poner las reglas

1. **Compilación → Firestore Database → Crear base de datos**.
2. Ubicación: `europe-southwest1 (Madrid)` → **Iniciar en modo de producción** → **Crear**.
3. Pestaña **Reglas**: borra todo lo que haya y pega el contenido de `firestore.rules`.
4. Cambia `tu.correo@pm.csfa.es` por **tu correo, en minúsculas** (línea marcada con `<<<`).
5. **Publicar**.

## 4. Registrar la app web y copiar sus datos

1. Rueda dentada (arriba a la izquierda) → **Configuración del proyecto**.
2. Abajo, en **Tus apps**, pulsa el icono **`</>`** (Web) → apodo `Liga de primaria` → **no** marques Firebase Hosting → **Registrar app**.
3. Verás un bloque `const firebaseConfig = { ... }`. Déjalo abierto: lo necesitas en el paso 6.

## 5. Subir la app a GitHub

1. Entra en https://github.com (crea una cuenta gratuita si no tienes).
2. **New repository** → nombre `liga-primaria` → **Public** → **Create repository**.
3. Pulsa **uploading an existing file**.
4. Abre la carpeta descomprimida, selecciona **todo su contenido** (incluida la carpeta `icons`) y arrástralo a la página.
5. **Commit changes**.

> El repositorio es público, pero **no contiene datos de alumnos**: los datos están en Firebase, protegidos por las reglas. Los datos de `config.js` no son secretos.

## 6. Rellenar config.js

1. En GitHub, abre `config.js` → icono del lápiz (**Edit**).
2. Sustituye cada `PEGA_AQUI` por los valores del bloque `firebaseConfig` del paso 4.
3. En `ADMIN_EMAIL` pon tu correo, en minúsculas, igual que en las reglas.
4. **Commit changes**.

## 7. Publicar la web

1. En el repositorio: **Settings → Pages**.
2. **Source: Deploy from a branch** → Branch: `main` / `(root)` → **Save**.
3. En un par de minutos aparecerá la dirección: `https://TU-USUARIO.github.io/liga-primaria/`.

## 8. Autorizar esa dirección en Firebase

1. Firebase → **Authentication → Configuración → Dominios autorizados → Agregar dominio**.
2. Escribe `TU-USUARIO.github.io` (sin `https://` ni `/liga-primaria`) → **Agregar**.

## 9. Entrar y dar acceso a otros profes

1. Abre `https://TU-USUARIO.github.io/liga-primaria/` → **Entrar con Google**.
2. **Ajustes → Cuenta y acceso de profesores** (debajo de Idioma) → escribe el correo @pm.csfa.es de cada profe → **Dar acceso**.
3. Solo podrán entrar tú y las personas de esa lista. Si quitas a alguien, deja de tener acceso al momento.

## 10. Pasar los datos de la versión anterior

1. En la Liga de primaria de Claude: **Ajustes → Copia de seguridad → Preparar copia → Copiar**.
2. En la nueva: **Ajustes → Copia de seguridad → Restaurar una copia** → pega → **Restaurar**.
3. Se pasan los alumnos, los días registrados y los ajustes de 3º, 4º, 5º y 6º, los trimestres y los festivos.

## 11. Instalarla como app

- **Ordenador (Chrome o Edge):** icono de instalar a la derecha de la barra de direcciones → **Instalar**.
- **Android:** menú ⋮ → **Instalar aplicación**.
- **iPad / iPhone (Safari):** botón Compartir → **Añadir a pantalla de inicio**.

## Seguridad que lleva

- Solo entran cuentas de Google **@pm.csfa.es** verificadas, y además deben estar en tu lista.
- Las reglas de Firestore lo comprueban en el servidor: aunque alguien copie el código, no puede leer ni escribir nada.
- Cada día se guarda alumno por alumno: si dos profes registran a la vez el mismo día, no se pisan.
- Haz de vez en cuando una **copia de seguridad** desde Ajustes y guárdala en tu Drive.
- Los datos de los alumnos **no se guardan en el navegador**: al pulsar **Salir** (en Ajustes), desaparecen del ordenador (importante en ordenadores compartidos).
- Política de seguridad de contenidos: la página solo puede cargar código de Google/Firebase.
- Los datos de Firebase están en Madrid (si eliges `europe-southwest1`).

## Opcional: proteger aún más la clave

Google Cloud Console → **APIs y servicios → Credenciales** → la clave "Browser key (auto created by Firebase)" →
**Restricciones de aplicaciones: Sitios web** → añade `https://TU-USUARIO.github.io/*` → **Guardar**.

## Si algo falla

- *"No se pudo entrar (auth/unauthorized-domain)"*: falta el paso 8.
- *"La cuenta no tiene acceso"*: esa persona no está en la lista (paso 9), o el correo de las reglas no coincide con `ADMIN_EMAIL`.
- *La página sale en blanco*: revisa que `config.js` está bien rellenado (comillas y comas).
