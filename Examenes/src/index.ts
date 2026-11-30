import express, { Request, Response } from 'express';

const PORT = Number(process.env.PORT ?? 3001);
const PARAMETROS_URL = process.env.PARAMETROS_URL ?? 'http://localhost:3002';
const TIMEOUT = Number(process.env.TIMEOUT ?? 2000);
const RETARDO = Number(process.env.RETARDO ?? 0);

interface Examen {
  id: string;
  nombre: string;
  disponible: boolean;
}

const examenes = new Map<string, Examen>([
  ['EXA-01', { id: 'EXA-01', nombre: 'Biometría hemática', disponible: true }],
  ['EXA-02', { id: 'EXA-02', nombre: 'Elemental y microscópico de orina', disponible: true }],
  ['EXA-03', { id: 'EXA-03', nombre: 'Coproparasitario', disponible: true }],
  ['EXA-04', { id: 'EXA-04', nombre: 'Perfil lipídico', disponible: true }],
  ['EXA-05', { id: 'EXA-05', nombre: 'Hormona tiroidea (TSH)', disponible: false }],
]);

const app = express();
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', servicio: 'examenes' });
});

app.get('/examenes', (_req: Request, res: Response) => {
  res.json(Array.from(examenes.values()));
});

app.get('/examenes/:id', async (req: Request, res: Response) => {
  const id = String(req.params.id);

  if (RETARDO > 0) {
    await new Promise(resolve => setTimeout(resolve, RETARDO));
  }

  const examen = examenes.get(id);
  if (!examen) {
    res.status(404).json({ error: 'examen no existe' });
    return;
  }
  res.json(examen);
});

app.listen(PORT, () => {
  console.log(`examenes en puerto ${PORT}, parametros en ${PARAMETROS_URL}, timeout ${TIMEOUT}ms`);
});
