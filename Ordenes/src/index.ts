import express, { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import net from 'node:net';
import { Worker } from 'node:worker_threads';
import path from 'node:path';

const PORT = Number(process.env.PORT ?? 3000);
const EXAMENES_URL = process.env.EXAMENES_URL ?? 'http://localhost:3001';
const PARAMETROS_URL = process.env.PARAMETROS_URL ?? 'http://localhost:3002';
const REMOTO_TIMEOUT_MS = Number(process.env.REMOTO_TIMEOUT_MS ?? 2000);
const PROCESAMIENTO_N = Number(process.env.PROCESAMIENTO_N ?? 1_000_000);
const NOTIF_HOST = process.env.NOTIFICACIONES_HOST ?? 'localhost';
const NOTIF_PORT = Number(process.env.NOTIFICACIONES_PORT ?? 4000);
const NOTIF_TIMEOUT_MS = Number(process.env.NOTIFICACIONES_TIMEOUT_MS ?? 1000);

// en dev (tsx) corre worker.ts; compilado corre worker.js — __dirname sirve en ambos (CommonJS)
const workerFile = path.join(__dirname, __filename.endsWith('.ts') ? 'worker.ts' : 'worker.js');

const app = express();
app.use(express.json());

const ordenes: any[] = [];

app.get('/health', (_req: Request, res: Response) => {
  res.json({ estado: 'ok', servicio: 'ordenes' });
});

app.get('/ordenes', (_req: Request, res: Response) => {
  res.json(ordenes);
});

function validar(body: any): string | null {
  if (!body || typeof body !== 'object') return 'cuerpo inválido';
  const p = body.paciente;
  if (!p || typeof p !== 'object') return 'falta el paciente';
  if (!p.nombre || typeof p.nombre !== 'string' || p.nombre.trim() === '')
    return 'falta el nombre';
  if (!/^\d{10}$/.test(String(p.cedula ?? '')))
    return 'la cédula debe tener 10 dígitos';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(p.fechaNacimiento ?? '')))
    return 'la fecha de nacimiento debe tener el formato AAAA-MM-DD';
  const ex = body.examenes;
  if (!Array.isArray(ex) || ex.length === 0)
    return 'examenes está vacío';
  if (new Set(ex).size !== ex.length)
    return 'examenes tiene ids repetidos';
  return null;
}

async function pedir(servicio: string, url: string) {
  const inicio = Date.now();
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), REMOTO_TIMEOUT_MS);
  try {
    const resp = await fetch(url, { signal: ac.signal });
    return { resp };
  } catch (err: any) {
    const duracionMs = Date.now() - inicio;
    if (err?.name === 'AbortError') {
      return { error: { servicio, motivo: 'timeout', duracionMs } };
    }
    const code = err?.cause?.code ?? err?.code ?? 'ERROR';
    return { error: { servicio, motivo: `no se pudo conectar (${code})`, duracionMs } };
  } finally {
    clearTimeout(t);
  }
}

// procesa las muestras en el hilo trabajador
function procesar(n: number, examenes: any[]): Promise<any> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(workerFile, { workerData: { n, examenes } });
    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', (code) => {
      if (code !== 0) reject(new Error(`worker salió con código ${code}`));
    });
  });
}

// avisa a Notificaciones por socket TCP; nunca lanza: siempre resuelve
function notificar(orden: any): Promise<{ notificada: boolean; motivo?: string }> {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: NOTIF_HOST, port: NOTIF_PORT });
    let buffer = '';
    let listo = false;
    const fin = (notificada: boolean, motivo?: string) => {
      if (listo) return;
      listo = true;
      clearTimeout(timer);
      socket.destroy();
      resolve({ notificada, motivo });
    };
    const timer = setTimeout(() => fin(false, 'timeout esperando confirmación'), NOTIF_TIMEOUT_MS);
    socket.on('connect', () => {
      socket.write(JSON.stringify({
        tipo: 'ORDEN_CREADA',
        ordenId: orden.id,
        paciente: orden.paciente.nombre,
        examenes: orden.examenes,
      }) + '\n');
    });
    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      const idx = buffer.indexOf('\n');
      if (idx === -1) return;
      try {
        const resp = JSON.parse(buffer.slice(0, idx));
        fin(resp.ok === true, resp.ok === true ? undefined : 'confirmación no ok');
      } catch {
        fin(false, 'respuesta inválida');
      }
    });
    socket.on('error', (err: any) => fin(false, `no se pudo conectar (${err?.code ?? err?.message})`));
  });
}

app.post('/ordenes', async (req: Request, res: Response) => {
  const inicioPeticion = Date.now();

  const problema = validar(req.body);
  if (problema) {
    return res.status(400).json({ error: problema });
  }

  const paciente = { ...req.body.paciente };
  const examenes: string[] = req.body.examenes;
  const examenesConParametros: any[] = [];

  for (const id of examenes) {
    const ex = await pedir('examenes', `${EXAMENES_URL}/examenes/${id}`);
    if (ex.error) {
      console.log('[ordenes] error con examenes:', ex.error);
      return res.status(503).json(ex.error);
    }
    if (ex.resp.status === 404) {
      console.log(`[ordenes] examen no existe: ${id}`);
      return res.status(404).json({ error: `el examen ${id} no existe`, examen: id });
    }
    if (ex.resp.status !== 200) {
      console.log(`[ordenes] examenes respondió ${ex.resp.status} para ${id}`);
      return res.status(502).json({ error: 'respuesta inesperada de examenes', examen: id, status: ex.resp.status });
    }
    const datosExamen = await ex.resp.json();
    if (datosExamen.disponible === false) {
      console.log(`[ordenes] examen no disponible: ${id}`);
      return res.status(409).json({ error: `el examen ${id} no está disponible`, examen: id });
    }

    const par = await pedir('parametros', `${PARAMETROS_URL}/parametros/${id}`);
    if (par.error) {
      console.log('[ordenes] error con parametros:', par.error);
      return res.status(503).json(par.error);
    }
    if (par.resp.status !== 200) {
      console.log(`[ordenes] parametros respondió ${par.resp.status} para ${id}`);
      return res.status(502).json({ error: 'respuesta inesperada de parametros', examen: id, status: par.resp.status });
    }
    const datosParametros = await par.resp.json();
    examenesConParametros.push({ examenId: id, parametros: datosParametros.parametros });
  }

  if (String(paciente.cedula).endsWith('6')) {
    paciente.cedula = '666';
  }

  const n = Number(req.query.n) || PROCESAMIENTO_N;

  let procesado: any;
  try {
    procesado = await procesar(n, examenesConParametros);
  } catch (err: any) {
    console.log('[ordenes] el worker falló:', err?.message ?? err);
    return res.status(500).json({ error: 'fallo al procesar las muestras', detalle: String(err?.message ?? err) });
  }

  const orden: any = {
    id: randomUUID(),
    paciente,
    examenes,
    creadaEn: new Date().toISOString(),
    resultados: procesado.resultados,      
    procesamiento: procesado.procesamiento,   
    notificada: false,    
    duracionMs: Date.now() - inicioPeticion,
  };

  const aviso = await notificar(orden);
  orden.notificada = aviso.notificada;
  if (!aviso.notificada) orden.motivoNotificacion = aviso.motivo;

  orden.duracionMs = Date.now() - inicioPeticion;
  ordenes.push(orden);
  return res.status(201).json(orden);
});

app.listen(PORT, () => {
  console.log(`ordenes en puerto ${PORT}`);
});