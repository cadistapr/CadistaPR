# Gestión Escuela Cadista PR

Aplicación web adaptable a móviles para familias y entrenador. Incluye el escudo original adjunto, plantilla con las cinco posiciones acordadas, respuestas Sí/No, partidos, convocatoria de hasta 14 y panel privado de respuestas.

## Importante
Esta versión usa **Supabase** para autenticación y base de datos. El ZIP no contiene contraseñas ni claves privadas. Los datos no se guardan en GitHub Pages: se guardan en tu proyecto Supabase.

## 1. Crear la base de datos
1. Crea un proyecto en https://supabase.com/.
2. Entra en **SQL Editor**.
3. Copia y ejecuta todo el contenido de `supabase/schema.sql`.

## 2. Configurar la aplicación
1. En Supabase abre **Project Settings → API**.
2. Copia `Project URL` y la clave pública `anon`/`publishable`.
3. Abre `config.js` y sustituye los dos valores de ejemplo.
4. No publiques nunca la clave `service_role`.

## 3. Crear el usuario administrador
1. En Supabase entra en **Authentication → Users → Add user**.
2. Crea el usuario del entrenador con su correo y contraseña.
3. Copia el UUID de ese usuario.
4. En SQL Editor ejecuta, sustituyendo el UUID:
   ```sql
   insert into public.profiles(user_id, role, player_id)
   values ('UUID-DEL-ENTRENADOR', 'admin', null);
   ```

## 4. Crear jugadores y accesos familiares
1. Entra en la aplicación con el usuario administrador.
2. En **Jugadores**, añade nombre y asigna una de estas posiciones: Portero, Defensa, Mediocentro, Bandas o Delantero.
3. Para cada familia, crea un usuario en **Authentication → Users → Add user** (correo y contraseña que entregarás de forma privada).
4. Copia el UUID del usuario familiar y el UUID del jugador correspondiente. Puedes ver el UUID del jugador en **Table Editor → players**.
5. Ejecuta este SQL por cada familia:
   ```sql
   insert into public.profiles(user_id, role, player_id)
   values ('UUID-USUARIO-FAMILIA', 'family', 'UUID-JUGADOR');
   ```
   Cada usuario familiar queda vinculado a un único jugador. La seguridad de la base de datos impide que modifique respuestas de otros jugadores.

## 5. Publicar en GitHub Pages
1. Sube el contenido del ZIP a un repositorio GitHub.
2. En **Settings → Pages**, elige desplegar desde la rama principal y carpeta raíz.
3. Guarda y espera a que GitHub publique la web.
4. Comparte el enlace con las familias y sus credenciales individuales.

## Funciones
- **Familias:** login, asistencia a cada entrenamiento y disponibilidad para cada partido. Solo pueden leer y modificar las respuestas de su jugador.
- **Entrenador:** alta/baja de jugadores, posiciones, publicación de partidos, consulta de respuestas y selección de hasta 14 disponibles.
- **Campo:** vista agrupada por posición: delantero, bandas, mediocentro, defensa y portero.
- **Histórico:** los registros se conservan en Supabase.

## Crear un entrenamiento
La interfaz de administración puede gestionar jugadores y partidos. Para publicar un entrenamiento, por ahora añádelo desde Supabase **Table Editor → training_sessions**:
- `title`: por ejemplo, Entrenamiento martes
- `training_date`: fecha YYYY-MM-DD

## Nota sobre el diseño táctico
El campo agrupa automáticamente los convocados por las cinco posiciones. La colocación exacta de cada jugador dentro de una formación táctica se puede ampliar en una siguiente versión.
