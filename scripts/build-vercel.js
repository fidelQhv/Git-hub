const fs = require("fs");
const path = require("path");

const raiz = path.join(__dirname, "..");
const publico = path.join(raiz, "public");

for (const carpeta of ["html", "css", "JS", "img"]) {
    fs.cpSync(path.join(raiz, carpeta), path.join(publico, carpeta), { recursive: true });
}

fs.copyFileSync(path.join(raiz, "html", "index.html"), path.join(publico, "index.html"));
