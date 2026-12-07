# Guía de despliegue en la nube — AutoMax / FydelMT

Despliegue de la aplicación (Node.js + Express + frontend estático) en **Render**, con la base de datos en **TiDB Cloud** (compatible con MySQL) y el código en **GitHub**. Todo se puede hacer con planes gratuitos y sin tarjeta de crédito.

```console
 GitHub (código) -push-> Render (contenedor Docker, Node 20) -TLS :4000-> TiDB Cloud (MySQL)
```

| Servicio | Para qué sirve | Plan |
| --- | --- | --- |
| GitHub | Guarda el código; Render lo lee desde ahí | Gratis |
| TiDB Cloud (Starter) | Base de datos MySQL | Gratis (5 GiB de almacenamiento, sin tarjeta) |
| Render (Web Service) | Ejecuta la aplicación y le da una URL pública | Gratis (se duerme tras 15 min sin tráfico) |

**Orden recomendado:** GitHub -> TiDB Cloud -> cargar la base -> Render -> verificar.

---

## 0. Antes de empezar

Necesitas en tu computadora:

- **Node.js 18 o superior** (recomendado 20) y **npm**. Comprueba con `node -v`.
- **Git**. Comprueba con `git --version`.
- El proyecto descomprimido (la carpeta que contiene `Dockerfile`, `server/`, `html/`, `db/`…).

> Los cambios necesarios para la nube ya están incluidos en el proyecto: soporte TLS en `server/src/db.js` (variable `DB_SSL`), el script `npm run db:init` para cargar la base, el `HEALTHCHECK` del Dockerfile con `$PORT` y un `render.yaml` opcional.

---

## 1. Cuenta de GitHub y subida del código

### 1.1 Crear la cuenta

1. Entra a <https://github.com> y pulsa **Sign up**.
2. Ingresa correo, contraseña y nombre de usuario, y verifica el correo.

### 1.2 Crear el repositorio

1. Arriba a la derecha: **+ -> New repository**.
2. Nombre sugerido: `automax-fydelmt`. Déjalo **vacío** (sin README, sin `.gitignore`, sin licencia).
3. Pulsa **Create repository** y copia la URL (`https://github.com/TU_USUARIO/automax-fydelmt.git`).

### 1.3 Subir el proyecto

Abre una terminal **dentro de la carpeta del proyecto** (donde está el `Dockerfile`; no la carpeta de arriba) y ejecuta:

```bash
git init
git add .
git commit -m "Primera versión"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/automax-fydelmt.git
git push -u origin main
```

Al hacer `push`, GitHub te pedirá iniciar sesión (se abre el navegador o pide un *Personal Access Token* en lugar de la contraseña).

### 1.4 Comprobaciones

- En GitHub debes ver `Dockerfile`, `server/`, `html/`, `db/`… **en la raíz** del repositorio.
- **No** debe aparecer ningún archivo `.env`. El `.gitignore` ya lo excluye; solo se sube `.env.example`.

> El workflow `.github/workflows/docker-publish.yml` se ejecutará en cada push a `main` y publicará una imagen en GitHub Container Registry. Es opcional para este despliegue (Render construye desde el Dockerfile), así que puedes ignorarlo o desactivarlo.

---

## 2. Cuenta de TiDB Cloud y base de datos

### 2.1 Crear la cuenta

1. Entra a <https://tidbcloud.com> y pulsa **Sign up**.
2. Puedes registrarte con correo y contraseña, o con tu cuenta de Google, GitHub o Microsoft (lo más rápido).
3. Inicia sesión. Verás la página **My TiDB**; los usuarios nuevos reciben automáticamente una instancia Starter llamada `Instance0`, que puedes usar tal cual.

### 2.2 Crear la instancia (si prefieres una propia)

1. En **My TiDB** pulsa **Create Resource**.
2. Deja seleccionado el plan **Starter** y modo de compatibilidad **MySQL**.
3. Ponle un nombre (ej. `automax`), elige proveedor y región (elige una cercana a la región de Render, ver paso 4) y pulsa **Create**. Tarda unos 30 segundos.

### 2.3 Obtener los datos de conexión

1. Entra a tu instancia y pulsa **Connect** (arriba a la derecha).
2. Pulsa **Generate Password** y **guarda la contraseña de inmediato**: no se vuelve a mostrar.
3. Anota estos valores del cuadro de conexión:

| Dato | Ejemplo | Variable de la app |
| --- | --- | --- |
| Host | `gateway01.us-east-1.prod.aws.tidbcloud.com` | `DB_HOST` |
| Puerto | `4000` | `DB_PORT` |
| Usuario | `3Xy9AbCdEfG.root` (incluye un prefijo) | `DB_USER` |
| Contraseña | la que generaste | `DB_PASSWORD` |

Si el panel muestra una **lista de acceso IP** (IP Access List), permite el acceso desde cualquier IP (`0.0.0.0/0`): el plan gratuito de Render no tiene IP fija. La seguridad la dan la contraseña y TLS.

### 2.4 Crear la base `automax`

1. En el menú de la instancia abre **SQL Editor**.
2. Ejecuta:

```sql
CREATE DATABASE IF NOT EXISTS automax CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

> TiDB Cloud exige conexión **TLS** en el endpoint público. La app ya lo soporta con `DB_SSL=true`; Node.js trae las autoridades certificadoras públicas, por lo que **no necesitas descargar ningún certificado**.

---

## 3. Cargar el esquema y los datos de prueba

Esto se hace **una sola vez**, desde tu computadora, apuntando a TiDB.

1. En la raíz del proyecto, copia el archivo de ejemplo:

   ```bash
   cp .env.example .env        # en Windows (PowerShell): copy .env.example .env
   ```

2. Edita `.env` y añade (o descomenta) las líneas de la base en la nube, con tus datos:

   ```env
   DB_HOST=gateway01.us-east-1.prod.aws.tidbcloud.com
   DB_PORT=4000
   DB_USER=3Xy9AbCdEfG.root
   DB_PASSWORD=la-contraseña-que-generaste
   DB_NAME=automax
   DB_SSL=true
   ```

   (Las variables `MYSQL_*` y `APP_PORT` del archivo solo se usan con `docker compose`; aquí no importan.)

3. Instala dependencias y ejecuta el script:

   ```bash
   cd server
   npm install
   npm run db:init
   ```

   Salida esperada:

   ```console
   [db:init] Aplicando 01_schema.sql ...
   [db:init] Aplicando 02_seed.sql ...
   [db:init] Listo.
   ```

   El script se puede repetir sin riesgo: el esquema usa `CREATE TABLE IF NOT EXISTS` y el seed solo se carga si la tabla `usuarios` está vacía.

4. Comprobación opcional: en el **SQL Editor** de TiDB ejecuta `SELECT COUNT(*) FROM automax.vehiculos;` (debe dar 6).

5. **Prueba local contra TiDB** (opcional, pero útil para descartar problemas antes de Render):

   ```bash
   npm start
   ```

   Abre <http://localhost:3000/api/health>; debe responder `{"estado":"ok","baseDeDatos":"conectada"}`.

---

## 4. Cuenta de Render y despliegue

### 4.1 Crear la cuenta

1. Entra a <https://render.com> y pulsa **Get Started**.
2. Regístrate con **GitHub** (lo más cómodo: Render podrá ver tus repositorios) o con correo.
3. Autoriza a Render para acceder al repositorio `automax-fydelmt`.

### 4.2 Crear el servicio web (método manual)

1. En el panel de Render: **New -> Web Service**.
2. Elige **Git provider** y selecciona tu repositorio `automax-fydelmt`.
3. Configura:

   | Campo | Valor |
   | --- | --- |
   | Name | `automax-fydelmt` (define la URL: `https://automax-fydelmt.onrender.com`) |
   | Language / Runtime | **Docker** (usará el `Dockerfile` de la raíz) |
   | Branch | `main` |
   | Region | La más cercana a tu base de TiDB |
   | Instance Type | **Free** |

4. Abre la sección **Advanced** y configura:
   - **Environment Variables** (ver tabla siguiente).
   - **Health Check Path:** `/api/health`
5. Pulsa **Create Web Service**. El primer despliegue tarda unos minutos; puedes seguirlo en la pestaña **Logs**.

### 4.3 Variables de entorno en Render

| Variable | Valor | Notas |
| --- | --- | --- |
| `NODE_ENV` | `production` | |
| `DB_HOST` | host de TiDB | Paso 2.3 |
| `DB_PORT` | `4000` | |
| `DB_USER` | `xxxxxxxx.root` | Con el prefijo completo |
| `DB_PASSWORD` | tu contraseña de TiDB | Márcala como secreta |
| `DB_NAME` | `automax` | |
| `DB_SSL` | `true` | **Obligatorio** con TiDB Cloud |
| `JWT_SECRET` | cadena larga y aleatoria | Ver abajo |

Para generar un `JWT_SECRET` seguro:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> **No definas `PORT`.** Render lo inyecta (10000 por defecto) y la app ya lo lee de `process.env.PORT`.
> **`JWT_SECRET` es imprescindible:** si falta, la app usa un secreto por defecto escrito en el código y solo muestra una advertencia.

### 4.4 Alternativa: Blueprint (`render.yaml`)

El repositorio incluye un `render.yaml`. En Render: **New -> Blueprint**, elige el repositorio y Render creará el servicio con la configuración del archivo (Docker, plan Free, health check, `JWT_SECRET` generado automáticamente). Te pedirá introducir `DB_HOST`, `DB_USER` y `DB_PASSWORD`.

---

## 5. Verificación

Cuando el despliegue figure como **Live**:

1. Abre `https://TU-SERVICIO.onrender.com/api/health` -> debe devolver `{"estado":"ok","baseDeDatos":"conectada"}`.
2. Abre `https://TU-SERVICIO.onrender.com/` -> redirige a `/html/index.html` y debe mostrar el catálogo de 6 vehículos.
3. Entra a **Servicios** y **Blog** y comprueba que cargan datos.
4. Inicia sesión en `/html/login.html` con un usuario de prueba y verifica que funciona.

A partir de aquí, **cada `git push` a `main` redespliega automáticamente** (Auto-Deploy).

---

## 6. Tareas posteriores importantes

### 6.1 Cambiar las contraseñas de los usuarios de prueba

El seed crea usuarios con contraseñas conocidas (por ejemplo, el CI usa `Cliente123`). Antes de compartir la URL, cámbialas:

1. Genera un hash bcrypt (desde la carpeta `server/`):

   ```bash
   node -e "console.log(require('bcryptjs').hashSync('TuNuevaClaveSegura', 10))"
   ```

2. En el **SQL Editor** de TiDB:

   ```sql
   UPDATE automax.usuarios SET password_hash = 'EL_HASH_GENERADO' WHERE correo = 'admind@fydelmt.com';
   ```

   Repite para cada usuario (o elimina los que no necesites).

### 6.2 Comportamiento del plan gratuito

- Render **duerme** el servicio tras 15 minutos sin tráfico; la primera visita después tarda unos segundos en responder.
- TiDB Starter incluye una cuota mensual gratuita; si se agota, **rechaza nuevas conexiones** hasta que se reinicie el mes o amplíes la cuota.

### 6.3 Rotar la contraseña de la base

Genera una nueva en TiDB (**Connect -> Generate Password**), actualiza `DB_PASSWORD` en Render (**Environment**) y pulsa **Save, rebuild, and deploy** / reinicia el servicio.

---

## 7. Solución de problemas

| Síntoma (en los *Logs* de Render) | Causa probable | Solución |
| --- | --- | --- |
| `Connections using insecure transport are prohibited` | Falta TLS | Define `DB_SSL=true` |
| `Access denied for user` | Usuario sin prefijo o contraseña incorrecta | Usa el usuario completo `xxxx.root`; genera una contraseña nueva |
| `Unknown database 'automax'` | No se creó la base | Ejecuta el paso 2.4 |
| `Table '...usuarios' doesn't exist` | No se cargó el esquema | Ejecuta `npm run db:init` (paso 3) |
| `ETIMEDOUT` / `ECONNREFUSED` / `ENOTFOUND` | Host o puerto incorrectos, o IP bloqueada | Revisa `DB_HOST`, `DB_PORT=4000` y la lista de acceso IP de TiDB |
| `No se pudo conectar a MySQL...` y el despliegue falla | La app intenta ~60 s y se cierra si la base no responde | Corrige las variables `DB_*` y vuelve a desplegar |
| El despliegue falla en *Health Check* | Base inaccesible (el health check consulta la base) | Revisa los logs y las variables `DB_*` |
| Página en blanco o sin datos | La API no responde | Prueba `/api/health` y `/api/vehiculos` directamente |
| La primera carga tarda mucho | Servicio dormido (plan Free) | Es normal; espera unos segundos |
| El login falla en la nube pero funciona local | `JWT_SECRET` distinto o ausente tras un cambio | Define `JWT_SECRET` fijo y vuelve a iniciar sesión |

---

## 8. Resumen de cambios hechos al proyecto

| Archivo | Cambio |
| --- | --- |
| `server/src/db.js` | TLS opcional con `DB_SSL=true`; exporta `configuracion()` |
| `server/scripts/db-init.js` (nuevo) | Carga `db/01_schema.sql` y `db/02_seed.sql` en cualquier MySQL/TiDB |
| `server/package.json` | Nuevo script `npm run db:init` |
| `Dockerfile` | `HEALTHCHECK` usa `$PORT` en vez del 3000 fijo |
| `render.yaml` (nuevo) | Blueprint opcional para Render |
| `.env.example` | Variables `DB_*` y `DB_SSL` para bases en la nube |

## 9. Enlaces útiles

- Render — servicios web y puertos: <https://render.com/docs/web-services>
- Render — health checks: <https://render.com/docs/health-checks>
- TiDB Cloud — crear una instancia Starter: <https://docs.pingcap.com/tidbcloud/create-tidb-cluster-serverless/>
- TiDB Cloud — conexión por endpoint público: <https://docs.pingcap.com/tidbcloud/connect-via-standard-connection-serverless/>
