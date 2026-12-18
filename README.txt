# Gestión CadistaPR

Aplicación web para Benjamines conectada al proyecto Firebase existente `cadista-pr-senior`.

## Incluye
- Pestaña Benjamines: Convocatoria y Asistencia a entrenamiento.
- Pestaña Administrador: gestión de jugadores, publicación de convocatorias y entrenamientos.
- Fecha mostrada como DD/MM/AAAA, hora y campo.
- Cada jugador dispone de respuesta SÍ o NO; al cambiar de opción se sustituye la anterior.
- Respuestas guardadas en Firestore por usuario anónimo (un dispositivo/navegador) y publicación.
- Acceso de administrador mediante Firebase Authentication email/contraseña.
- El administrador debe tener el documento `usuarios/{UID}` con `rol: "admin"` (o `"administrador"`), según el esquema de usuarios ya usado en el proyecto.

## Configuración necesaria
El proyecto ya conocido es `cadista-pr-senior`, y su aplicación web registrada es `Cadista PR Senior Web`. No se ha podido recuperar de los archivos disponibles la API key, el Messaging Sender ID ni el App ID. Por seguridad, no se inventan.

1. Abre Firebase Console → proyecto `cadista-pr-senior` → Configuración del proyecto → Tus aplicaciones → `Cadista PR Senior Web`.
2. Copia la configuración del SDK web y pega `apiKey`, `messagingSenderId` y `appId` en `firebase-config.js`. Mantén `authDomain`, `projectId` y `storageBucket` ya indicados.
3. En Authentication → Sign-in method, activa **Correo electrónico/contraseña** y **Anónimo**.
4. En Firestore Database → Rules, incorpora las reglas de `firestore.rules`. Si el proyecto ya tiene reglas para otras aplicaciones, combina estas reglas con las existentes; no sustituyas reglas de otras colecciones sin revisarlas.
5. Comprueba que el usuario administrador existente tiene el documento `usuarios/{UID}` con el campo `rol` igual a `admin`.
6. Sube la carpeta a GitHub y activa GitHub Pages (Settings → Pages → Deploy from a branch → main → /root).

## Importante
La aplicación no crea ni modifica usuarios administradores. Utiliza el usuario ya existente en Firebase Authentication. La publicación y plantilla se guardan en colecciones separadas `gcpr_jugadores` y `gcpr_publicaciones`, evitando mezclar datos con otras aplicaciones.

Para desplegarla en un hosting estático, sirve `index.html` y `firebase-config.js` desde la misma carpeta. Se requiere conexión a Internet para Firebase.


## Escudo del club
- El archivo escudo.png contiene el escudo facilitado y se muestra en la cabecera de la aplicación.
- Mantén escudo.png en la misma carpeta que index.html al subir los archivos a GitHub.


## Cuentas individuales de jugadores
- En Administrador > Usuarios se crea una cuenta por jugador.
- Cada cuenta necesita un correo electrónico único y una contraseña inicial de al menos 6 caracteres.
- El jugador inicia sesión en la pestaña Benjamines con esos datos y solo ve su propia ficha para responder SÍ/NO.
- La creación de cuentas utiliza una segunda instancia de Firebase Authentication para no cerrar la sesión del administrador.
- Activa el proveedor Correo electrónico/contraseña en Firebase Authentication.
- Las reglas Firestore de este ZIP están limitadas a las colecciones gcpr_ para evitar modificar las reglas de otras aplicaciones. Integra este bloque con las reglas ya existentes; no borres reglas de otras aplicaciones.
- El administrador debe seguir teniendo su documento usuarios/{UID} con rol admin o administrador.


## Acceso de jugadores por nombre
- En Administrador > Usuarios, el administrador selecciona un jugador y asigna una contraseña (mínimo 6 caracteres).
- El nombre del jugador se utiliza como usuario de acceso; no se solicita correo al administrador ni al jugador.
- El jugador inicia sesión escribiendo su nombre exactamente como aparece en la plantilla y la contraseña que le ha facilitado el administrador.
- El nombre de usuario se normaliza internamente (minúsculas, sin tildes; espacios convertidos en puntos). No se muestra ni se solicita un correo real.
- Cada nombre de usuario debe ser único. Si hay dos jugadores con el mismo nombre, diferencia sus nombres en la plantilla para evitar conflictos.
- Firebase Authentication usa internamente un identificador de correo técnico generado por la aplicación; no hace falta que el jugador tenga ni introduzca un correo electrónico.
