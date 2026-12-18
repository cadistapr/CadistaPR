# ESCUELA CADISTA PR — azul, amarillo y sincronización Firebase

## Archivos
- `index.html`, `app.js`, `styles.css`: aplicación web.
- `assets/escudo.png`: escudo original adjuntado, sin modificar.
- `firestore.rules`: reglas necesarias para sincronización.

## Publicar en GitHub Pages
Sube el contenido completo del ZIP a la raíz del repositorio, conservando la carpeta `assets`.

## Activar sincronización entre móviles
La aplicación está conectada al proyecto Firebase `escuela-cadista-pr` y guarda el estado compartido en Firestore, documento `app/estado`.

En Firebase Console:
1. Abre el proyecto `escuela-cadista-pr`.
2. Entra en Firestore Database → Reglas.
3. Sustituye las reglas por el contenido de `firestore.rules`.
4. Pulsa **Publicar**.

Estas reglas permiten leer y modificar los datos a cualquiera que tenga acceso a la aplicación. Es el modo abierto solicitado para este proyecto; no debe usarse si se necesita privacidad o control individual de permisos.

## Funcionamiento
- Al publicar una asistencia o convocatoria desde Administrador, aparece en la pestaña correspondiente de Benjamines.
- En ambas pestañas aparecen todos los jugadores con botones Sí y No.
- Administrador → Convocatoria incluye **Compartir por WhatsApp**, que prepara el mensaje con los jugadores que han marcado Sí.
- Los cambios se sincronizan entre móviles mediante Firestore en tiempo real.
- Se conserva una copia local como respaldo de carga inicial; la fuente compartida es Firestore.
