import { criarApp } from './server/app.js';

const PORTA = Number(process.env.PORT) || 3000;
// Escuta só no próprio computador: outros equipamentos da rede não têm acesso.
const ENDERECO = '127.0.0.1';

// Os segredos são lidos do ficheiro .env e ficam apenas no servidor.
const app = criarApp({
  chave: process.env.OPENROUTER_API_KEY?.trim(),
  modelo: process.env.OPENROUTER_MODEL?.trim(),
});

const servidor = app.listen(PORTA, ENDERECO);

servidor.on('listening', () => {
  console.log(`Servidor ativo em http://localhost:${PORTA}`);
  console.log('Prima Ctrl+C para terminar.');
});

servidor.on('error', (erro) => {
  if (erro.code === 'EADDRINUSE') {
    console.error(`A porta ${PORTA} já está ocupada. Defina outra em PORT, no ficheiro .env.`);
  } else {
    console.error('Não foi possível iniciar o servidor:', erro.message);
  }
  process.exit(1);
});
