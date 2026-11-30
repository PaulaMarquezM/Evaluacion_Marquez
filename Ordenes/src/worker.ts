import { parentPort, workerData } from "node:worker_threads";
function contarPrimos(n: number): number {
  let total = 0;
  for (let i = 2; i <= n; i++) {
    let esPrimo = true;
    for (let d = 2; d * d <= i; d++) {
      if (i % d === 0) {
        esPrimo = false;
        break;
      }
    }
    if (esPrimo) total++;
  }
  return total;
}
const inicio = performance.now();
const primos = contarPrimos(workerData.n);
const resultados: Record<string, any[]> = {};
for (const examen of workerData.examenes) {
  resultados[examen.examenId] = examen.parametros.map((p: any) => {
    if (p.tipo === 'numerico') {
        const valor = Number((p.min + Math.random() * (p.max - p.min)).toFixed(p.decimales));
        return { codigo: p.codigo, nombre: p.nombre, valor, unidad: p.unidad, referencia: `${p.min} - ${p.max}` };
    }
    const valor = p.valores[Math.floor(Math.random() * p.valores.length)];
    return { codigo: p.codigo, nombre: p.nombre, valor, referencia: p.valores.join(', ') };
  });
}
const procesamiento = { n: workerData.n, primos, duracionMs: Math.round(performance.now() - inicio) };
parentPort!.postMessage({ resultados, procesamiento });
