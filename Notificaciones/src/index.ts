import net from 'node:net';

const PORT = Number(process.env.PORT ?? 4000);

const server = net.createServer((socket) => {
  let buffer = '';
  socket.on('data', (chunk) => {
    buffer += chunk.toString('utf8');
    let idx: number;
    while ((idx = buffer.indexOf('\n')) !== -1) {
      const linea = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 1);
      if (linea.trim() === '') continue;
      try {
        const msg = JSON.parse(linea);
        console.log(`[notificaciones] tipo=${msg.tipo} orden=${msg.ordenId} paciente=${msg.paciente} examenes=${JSON.stringify(msg.examenes)}`);
        socket.write(JSON.stringify({ ok: true, recibido: msg.ordenId ?? null }) + '\n');
      } catch {
        socket.write(JSON.stringify({ ok: false, error: 'JSON inválido' }) + '\n');
      }
    }
  });
  socket.on('error', () => { /* conexión cerrada por el cliente */ });
});

server.listen(PORT, () => console.log(`notificaciones (TCP) en puerto ${PORT}`));