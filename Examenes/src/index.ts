import express, {Request, Response} from 'express';

const PORT = Number(process.env.PORT ?? 3001);
const PARAMETROS_URL = process.env.PARAMETROS_URL ?? 'http://localhost:3002';
const TIMEOUT = Number(process.env.TIMEOUT ?? 2000);
const RETARDO = Number(process.env.RETARDO ?? 0);

interface Examen {
    id: string;
    nombre: string;
    muestradisponible: boolean;
}

const examenes: Examen[] = [];
const app = express();
app.use(express.json());


app.get("/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", servicio: "examenes" });
});

app.get("/examenes", async(req: Request, res: Response)=>{
    res.json(examenes);
});

app.get("/examenes/:id", async(req: Request, res: Response)=>{
    const {id} = req.params;
    const examen = examenes.find(e => e.id === id);
    if (RETARDO > 0) {
        await new Promise(resolve => setTimeout(resolve, RETARDO));
    }   
    if(!examen){
        res.status(404).json({error: "examen no existe"});
        return;
    }
    res.json(examen);
});


app.listen(PORT,()=>{
    console.log("examenes en puerto "+ PORT+ " parametros en "+ PARAMETROS_URL + " timeout en "+ TIMEOUT + "ms");
})