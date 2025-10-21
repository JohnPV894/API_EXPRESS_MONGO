import { Router, Request, Response } from 'express';
import { MongoClient, ObjectId } from "mongodb";

// Reducción de constantes
const NOMBRE_DB = process.env.db_nombre || "fichas_ae";
const NOMBRE_COLECCION = "fichas"; 

const rutas = Router();

let coleccionFichas: any;


(
        async () => { // iife 
                try{ 
                        const cliente = new MongoClient(process.env.db_uri || "mongodb://localhost:27017");
                        await cliente.connect();
                        coleccionFichas = cliente.db(NOMBRE_DB).collection(NOMBRE_COLECCION); 
                        console.log(" MongoDB conectado ");   
                } catch (error) {
                        console.error("Fallo al conectar a MongoDB:", error);
                }
        }
)();

export async function crearDatos( req: Request, res: Response ) {
        try {
                let { nombre, apellido, franquicia } = req.body;
                if (nombre === undefined || nombre === null || nombre.trim() === "") {
                        res.status(400).json({ mensaje: "Todos los campos son obligatorios" });
                        return;
                }

                let nuevoItem = { nombre: nombre, apellido:apellido, franquicia:franquicia }; 
                let resultado = await coleccionFichas.insertOne(nuevoItem);
                
                // Devolvemos el objeto creado con el _id
                let itemCreado = {
                        _id: resultado.insertedId,
                        nombre: nuevoItem.nombre,
                        apellido:nuevoItem.apellido,
                        franquicia:nuevoItem.franquicia
                };
                
                res.status(201).json(itemCreado);
        } catch (error) {
                res.status(500).json({mensaje:"Error: " + error})
        }
}

export async function obtenerDatos(req: Request, res: Response) {
        try {
                console.log("funcion obtener ");
                
                let items = await coleccionFichas.find({}).toArray();
                res.json(items);
        } catch (error) {
                res.status(500).json({mensaje:"Error: " + error})
        }
}

export async function obtenerDatos_segunID(req: Request, res: Response) {
        try {
                let idParametro = req.params.id ;
                if (idParametro !== undefined) {
                        if (ObjectId.isValid(idParametro) === false) {
                                res.status(400).json({ mensaje: 'id invalido' });
                                return;
                        }

                        let item = await coleccionFichas.findOne({ _id: new ObjectId(idParametro) });

                        if (item === null ) {
                                res.status(404).json({ mensaje: 'no encontrado' });
                                return;
                        }
                        res.json(item);
                }        


        } catch (error) {
                res.status(500).json({mensaje:"Error: " + error})
        }
}

export async function actualizarDatos(req: Request, res: Response) {
        try {
                let idParametro = req.params.id;
                let { nombre: nombre } = req.body;
                if (idParametro !=undefined) {
                        
                        if (ObjectId.isValid(idParametro) === false) {
                                res.status(400).json({ mensaje: 'id invalido' });
                                return;
                        }

                        if (nombre === undefined || nombre === null || nombre === "") {
                                res.status(400).json({ mensaje: "campo nombre es obligatorio" });
                                return;
                        }

                        let resultado = await coleccionFichas.findOneAndUpdate(
                                { _id: new ObjectId(idParametro) },
                                { $set: { nombre: nombre } },
                                { returnDocument: 'after' }
                        );

                        if (resultado.value === null) {
                                res.status(404).json({ mensaje: 'no se pudo actualizar' });
                                return;
                        }
                        res.json(resultado.value);
                }

        } catch (error) {
                res.status(500).json({mensaje:"Error: " + error})
        }
}

export async function eliminarDatos(req: Request, res: Response) {
        try {
                let idParametro = req.params.id;
                if(idParametro!=undefined)
                {
                if (ObjectId.isValid(idParametro) === false) {
                        res.status(400).json({ mensaje: 'id invalido' });
                        return;
                }
                
                let resultado = await coleccionFichas.findOneAndDelete({ _id: new ObjectId(idParametro) });
                
                if (resultado.value === null) {
                        res.status(404).json({ mensaje: 'no se pudo eliminar' });
                        return;
                }
                
                res.json({ mensaje: 'Item eliminado', item: resultado.value });
                }
        } catch (error) {
                res.status(500).json({mensaje:"Error: " + error})
        }
}

export function saludar(req:Request, res:Response) {
        try{
                console.log("saludar");
                res.json({ mensaje:"HOLA AYUDA"});
        }catch(error){
                res.status(500).json({mensaje:"Error: " + error})
        }
}

rutas.get('/saludar', saludar ); 
rutas.get('/:id', obtenerDatos_segunID);
rutas.get('/', obtenerDatos);
rutas.post('/', crearDatos);
rutas.put('/:id', actualizarDatos);
rutas.delete('/:id', eliminarDatos);

export default rutas;
