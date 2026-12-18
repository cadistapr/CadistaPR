# Gestión Escuela Cadista PR

Aplicación web estática para gestionar jugadores, entrenamientos, asistencia y convocatorias.

## Archivos
- `index.html`: entrada de la aplicación.
- `styles.css`: estilos adaptables a móvil y ordenador.
- `app.js`: lógica y almacenamiento local.
- `assets/escudo.png`: escudo original proporcionado, sin modificaciones.

## Probar
Descomprime el ZIP y abre `index.html` en un navegador moderno.

## Publicar en GitHub Pages
1. Crea un repositorio en GitHub.
2. Sube todos los archivos y carpetas de este proyecto a la raíz del repositorio.
3. Ve a **Settings → Pages**.
4. En **Build and deployment**, selecciona **Deploy from a branch**.
5. Elige la rama `main` y la carpeta `/ (root)`, y pulsa **Save**.

## Funciones
- Alta, edición y eliminación de jugadores.
- Jugadores agrupados por posición; pueden tener varias posiciones.
- Publicación de entrenamientos y convocatorias.
- Respuestas Sí/No independientes para asistencia y convocatoria.
- Panel del administrador con nombres y totales de Sí, No y pendientes.
- Cierre y archivo de eventos conservando una copia de los nombres y respuestas.

## Importante: almacenamiento
Esta versión utiliza `localStorage`: los datos permanecen en el mismo navegador y dispositivo. No sincroniza entre distintos móviles ni cuentas. Para uso compartido real por administrador y jugadores hay que conectar una base de datos y añadir autenticación/permisos.
