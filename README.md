#  AutoMax — Sistema Web de Concesionaria

<p align="center">
  <b>Sistema web frontend moderno para concesionarias de vehículos, desarrollado con tecnologías web nativas.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20JS-blue?style=for-the-badge&logo=javascript" alt="Tech Stack">
</p>

</div>

---

##  Características Principales

   **Catálogo Dinámico:** Visualización completa de vehículos disponibles.
   **Búsqueda y Filtros Avanzados:** Búsqueda por texto, y filtros específicos por marca, tipo de vehículo y precio máximo.
  **Diseño 100% Responsive:** Experiencia de usuario optimizada para celulares, tablets y computadoras.
   **Modales Interactivos:** Ventanas emergentes para consultar especificaciones detalladas y enviar solicitudes de cotización.
   **Interfaz Premium:** Estética moderna, limpia y orientada a la conversión comercial.
  **Sin Dependencias:** No requiere frameworks pesados ni configuración de backend para funcionar.

---

##  Tecnologías Utilizadas

| Tecnología | Propósito |
| :--- | :--- |
| **HTML5** | Estructura semántica de la aplicación |
| **CSS3** | Diseño visual, animaciones y adaptabilidad responsive |
| **JavaScript (ES6+)** | Lógica de negocio, interactividad y manipulación del DOM |
| **Google Fonts** | Tipografía corporativa y moderna |
| **Unsplash** | Recursos gráficos e imágenes de vehículos de alta calidad |

## Despliegue en Vercel

- `package.json` y `package-lock.json` deben estar en la **raíz** del repositorio (Root Directory de Vercel vacío o `./`).
- Vercel detecta Express desde `app.js`, que exporta la aplicación (sin `listen()`); `npm run build` genera `public/` con el frontend estático; esa carpeta se sube al repositorio para que Vercel la sirva desde su CDN (si cambias html/css/JS/img, ejecuta `npm run build` y sube `public/` de nuevo).
- En **Project Settings → Environment Variables** define `DATABASE_URL` (o `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) y `JWT_SECRET`.
- La base MySQL debe ser accesible desde internet (en Railway usa la URL **pública** / TCP Proxy, no la interna `*.railway.internal`).
- Comprueba el despliegue en `https://TU-PROYECTO.vercel.app/api/health`.
- Con **TiDB Cloud** la conexión TLS se activa sola (o fuérzala con `DB_SSL=true`). `DATABASE_URL` tiene la forma `mysql://USUARIO:CLAVE@HOST:4000/automax`.
