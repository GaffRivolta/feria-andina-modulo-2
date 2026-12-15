"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const puerto = Number(process.env.PORT) || 3000;
const app = (0, app_1.crearApp)();
app.listen(puerto, () => {
    console.log(`API de Feria Andina escuchando en el puerto ${puerto}`);
});
