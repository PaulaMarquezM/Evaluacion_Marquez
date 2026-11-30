import express, { Request, Response } from 'express';

const PORT = Number(process.env.PORT ?? 3001);
const RETARDO_MS = Number(process.env.RETARDO_MS ?? 0);

interface Examen { id: string; nombre: string; muestra: string; disponible: boolean; }

const examenes = new Map<string, Examen>([
  ['EXA-01', { id: 'EXA-01', nombre: 'Biometría hemática', muestra: 'Sangre', disponible: true }],
  ['EXA-02', { id: 'EXA-02', nombre: 'Elemental y microscópico de orina', muestra: 'Orina', disponible: true }],
  ['EXA-03', { id: 'EXA-03', nombre: 'Coproparasitario', muestra: 'Heces', disponible: true }],
  ['EXA-04', { id: 'EXA-04', nombre: 'Perfil lipídico', muestra: 'Sangre', disponible: true }],
  ['EXA-05', { id: 'EXA-05', nombre: 'Hormona tiroidea (TSH)', muestra: 'Sangre', disponible: false }],
]);


const app = express();
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({ estado: 'ok', servicio: 'examenes' });
});

app.get('/examenes', (_req: Request, res: Response) => {
  res.json(Array.from(examenes.values()));
});

app.get('/examenes/:id', async (req: Request, res: Response) => {
  if (RETARDO_MS > 0) await new Promise(r => setTimeout(r, RETARDO_MS));
  const examen = examenes.get(String(req.params.id));
  if (!examen) {
    res.status(404).json({ error: 'examen no existe' });
    return;
  }
  res.json(examen);
});

app.listen(PORT, () => console.log(`examenes en puerto ${PORT}`));