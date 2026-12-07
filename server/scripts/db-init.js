// ============================================
// Inicializa la base de datos (esquema + datos de prueba).
// Uso:  cd server && npm run db:init
// Lee la conexión de las mismas variables que la app (DB_* o DATABASE_URL, DB_SSL).
// - El esquema usa CREATE TABLE IF NOT EXISTS: es seguro repetirlo.
// - El seed solo se carga si la tabla usuarios está vacía.
// ============================================
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", "..", ".env") });
const mysql = require("mysql2/promise");
const { configuracion } = require("../src/db");

const DIR_DB = path.join(__dirname, "..", "..", "db");
const leer = nombre => fs.readFileSync(path.join(DIR_DB, nombre), "utf8");

(async () => {
    const conexion = await mysql.createConnection({ ...configuracion(), multipleStatements: true });
    try {
        console.log("[db:init] Aplicando 01_schema.sql ...");
        await conexion.query(leer("01_schema.sql"));

        const [[{ total }]] = await conexion.query("SELECT COUNT(*) AS total FROM usuarios");
        if (total > 0) {
            console.log("[db:init] La tabla usuarios ya tiene datos: se omite 02_seed.sql.");
        } else {
            console.log("[db:init] Aplicando 02_seed.sql ...");
            await conexion.query(leer("02_seed.sql"));
        }
        console.log("[db:init] Listo.");
    } finally {
        await conexion.end();
    }
})().catch(error => {
    console.error("[db:init] Error:", error.message);
    process.exit(1);
});
