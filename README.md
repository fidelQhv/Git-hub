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

Vercel detecta la aplicación Express desde `app.js`; el comando de build prepara
el frontend en `public/` para que sus páginas, estilos, scripts e imágenes se
sirvan como archivos estáticos. Después de subir estos cambios, vuelve a desplegar.

La interfaz puede cargar sin la base de datos, pero las funciones de catálogo,
blog, autenticación y solicitudes necesitan una base MySQL accesible desde internet.
Configura en Vercel `DATABASE_URL` (o `MYSQL_URL`, alternativamente las variables
`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_NAME`) y `JWT_SECRET` en
**Project Settings → Environment Variables**. No uses `localhost` para la base
de datos alojada fuera de Vercel.
