// Punto de entrada para Vercel: debe importar Express directamente.
// La aplicación real (API + frontend) está en server/src/app.js.
const express = require("express");
const aplicacion = require("./server/src/app");

const app = express();
app.use(aplicacion);

module.exports = app;
