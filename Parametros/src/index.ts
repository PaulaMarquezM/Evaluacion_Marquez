import express, { Request, Response } from 'express';

const PORT = Number(process.env.PORT ?? 3002);
const RETARDO_MS = Number(process.env.RETARDO_MS ?? 0);

type Parametro =
  | { codigo: string; nombre: string; tipo: 'numerico'; unidad: string; min: number; max: number; decimales: number }
  | { codigo: string; nombre: string; tipo: 'cualitativo'; valores: string[] };

const datos = new Map<string, Parametro[]>([
  ['EXA-01', [
    { codigo: 'HGB', nombre: 'Hemoglobina', tipo: 'numerico', unidad: 'g/dL', min: 12, max: 16, decimales: 1 },
    { codigo: 'HCT', nombre: 'Hematocrito', tipo: 'numerico', unidad: '%', min: 36, max: 48, decimales: 1 },
    { codigo: 'WBC', nombre: 'Leucocitos', tipo: 'numerico', unidad: 'x10³/µL', min: 4.5, max: 11, decimales: 2 },
    { codigo: 'PLT', nombre: 'Plaquetas', tipo: 'numerico', unidad: 'x10³/µL', min: 150, max: 400, decimales: 0 },
  ]],
  ['EXA-02', [
    { codigo: 'COLOR', nombre: 'Color', tipo: 'cualitativo', valores: ['Amarillo claro', 'Amarillo', 'Ámbar'] },
    { codigo: 'ASPECTO', nombre: 'Aspecto', tipo: 'cualitativo', valores: ['Transparente', 'Ligeramente turbio'] },
    { codigo: 'DENS', nombre: 'Densidad', tipo: 'numerico', unidad: '', min: 1.005, max: 1.030, decimales: 3 },
    { codigo: 'PH', nombre: 'pH', tipo: 'numerico', unidad: '', min: 5, max: 8, decimales: 1 },
  ]],
  ['EXA-03', [
    { codigo: 'CONSIST', nombre: 'Consistencia', tipo: 'cualitativo', valores: ['Formada', 'Blanda'] },
    { codigo: 'COLORH', nombre: 'Color', tipo: 'cualitativo', valores: ['Café', 'Café claro', 'Amarillento'] },
    { codigo: 'PHH', nombre: 'pH', tipo: 'numerico', unidad: '', min: 6, max: 7.5, decimales: 1 },
  ]],
  ['EXA-04', [
    { codigo: 'COL', nombre: 'Colesterol total', tipo: 'numerico', unidad: 'mg/dL', min: 125, max: 200, decimales: 0 },
    { codigo: 'HDL', nombre: 'Colesterol HDL', tipo: 'numerico', unidad: 'mg/dL', min: 40, max: 60, decimales: 0 },
    { codigo: 'TRIG', nombre: 'Triglicéridos', tipo: 'numerico', unidad: 'mg/dL', min: 50, max: 150, decimales: 0 },
  ]],
]);

function anioControl(actual: number): number {
  const bisiesto = (a: number) => (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0;
  let y = actual - 1;
  while (!bisiesto(y)) y--;
  return y;
}

const app = express();
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({ estado: 'ok', servicio: 'parametros' });
});

app.get('/parametros/:examenId', async (req: Request, res: Response) => {
  if (RETARDO_MS > 0) await new Promise(r => setTimeout(r, RETARDO_MS));
  const examenId = String(req.params.examenId);
  const lista = datos.get(examenId);
  if (!lista) {
    res.status(404).json({ error: 'examen sin parametros' });
    return;
  }
  const control = `control-bisiesto-${anioControl(new Date().getFullYear())}`;
  const parametros = lista.map(p =>
    p.tipo === 'cualitativo' ? { ...p, valores: [...p.valores, control] } : p
  );
  res.json({ examenId, parametros });
});

app.listen(PORT, () => console.log(`parametros en puerto ${PORT}`));