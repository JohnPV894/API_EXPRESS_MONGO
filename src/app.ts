//https://blog.logrocket.com/express-typescript-node/
import express from 'express';
import objetoRutas from './rutas';
import dotenv from 'dotenv';

dotenv.config();

const puertoExpress  = process.env.PUERTO || 3000
const app = express();

app.use(express.json());

app.use('/api/items', objetoRutas);


app.listen(puertoExpress, () => {
  console.log(`servidor en puerto  http://localhost:${puertoExpress}`);
});


 /*
//fuente  : https://stackoverflow.com/questions/77631112/cannot-use-mix-ecmascript-and-commonjs-module
*/