import { crearApp } from './app';

const puerto = Number(process.env.PORT) || 3000;
const app = crearApp();

app.listen(puerto, () => {
  console.log(`API de Feria Andina escuchando en el puerto ${puerto}`);
});
