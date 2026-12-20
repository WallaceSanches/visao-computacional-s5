import express from 'express';
import helmet from 'helmet';
import { fileURLToPath } from 'node:url';
import { criarRotaDescricao } from './openrouter.js';

// Nomes por que este servidor pode ser chamado.
const ANFITRIOES = ['localhost', '127.0.0.1'];

const PASTA_PUBLICA = fileURLToPath(new URL('../public', import.meta.url));

// Únicos ficheiros de node_modules acessíveis a partir do browser.
const BIBLIOTECAS = {
  '/vendor/tf.min.js': '../node_modules/@tensorflow/tfjs/dist/tf.es2017.min.js',
  '/vendor/coco-ssd.min.js': '../node_modules/@tensorflow-models/coco-ssd/dist/coco-ssd.min.js',
};

// Constrói a aplicação sem a pôr à escuta, para os testes a poderem usar
// numa porta livre escolhida pelo sistema.
export function criarApp({ chave, modelo, urlOpenRouter } = {}) {
  const app = express();

  // Cabeçalhos de segurança: CSP, X-Content-Type-Options, X-Frame-Options, etc.
  // O Helmet também remove o cabeçalho X-Powered-By.
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          // A página só usa ficheiros desta origem e não tem estilos no HTML.
          styleSrc: ["'self'"],
          fontSrc: ["'self'"],
          imgSrc: ["'self'"],
          // Em localhost usamos HTTP, por isso não forçamos a passagem a HTTPS.
          upgradeInsecureRequests: null,
        },
      },
    }),
  );

  // Só esta origem pode pedir a câmara; microfone e localização ficam bloqueados.
  app.use((req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
    next();
  });

  // Um site pode fazer o seu domínio apontar para 127.0.0.1 (DNS rebinding) e, assim, usar
  // este servidor e a chave API. O pedido denuncia-se por trazer o nome desse domínio.
  app.use((req, res, next) => {
    if (ANFITRIOES.includes(req.hostname)) next();
    else res.status(403).json({ erro: 'Endereço não autorizado.' });
  });

  app.get('/api/estado', (req, res) => {
    res.json({ estado: 'ok' });
  });

  app.use('/api/descrever', criarRotaDescricao({ chave, modelo, url: urlOpenRouter }));

  for (const [endereco, ficheiro] of Object.entries(BIBLIOTECAS)) {
    const caminho = fileURLToPath(new URL(ficheiro, import.meta.url));
    app.get(endereco, (req, res) => res.sendFile(caminho));
  }

  // Além destas bibliotecas, só a pasta public/ é acessível a partir do browser.
  app.use(express.static(PASTA_PUBLICA, { index: 'visao.html' }));

  app.use((req, res) => {
    res.status(404).json({ erro: 'Recurso não encontrado.' });
  });

  return app;
}
