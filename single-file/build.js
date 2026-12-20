// Cria entrega/visao.html: a aplicação completa num só ficheiro, que abre com um duplo clique,
// sem servidor nem Internet. Utilização: npm run build

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { rollup } from 'rollup';

const RAIZ = new URL('../', import.meta.url);
const DESTINO = new URL('entrega/visao.html', RAIZ);
const PASTA_MODELO = 'public/models/ssdlite_mobilenet_v2/';

// Os grupos de pesos mais pequenos, como as constantes usadas nas caixas, ficam como estão.
const MINIMO_PARA_REDUZIR = 1000;
const CARACTERES_POR_LINHA = 10_000;

const caminho = (relativo) => fileURLToPath(new URL(relativo, RAIZ));
// O browser converte os fins de linha antes de verificar o hash do código.
const ler = (relativo) => readFileSync(caminho(relativo), 'utf8').replaceAll('\r\n', '\n');
const hash = (texto) => `'sha256-${createHash('sha256').update(texto).digest('base64')}'`;
const emBase64 = (dados) =>
  dados.toString('base64').match(new RegExp(`.{1,${CARACTERES_POR_LINHA}}`, 'g')).join('\n');

// O texto a trocar tem de existir uma só vez. Se a página mudar, a criação falha, em vez de
// produzir um ficheiro incompleto.
function trocar(texto, antes, depois) {
  if (texto.split(antes).length !== 2) throw new Error(`Texto não encontrado ou repetido: ${antes}`);
  return texto.replace(antes, () => depois);
}

// Acrescenta à página uma das partes que só existem nesta versão.
const inserirAntes = (html, texto, parte) => trocar(html, texto, ler(`single-file/${parte}`) + texto);

function criarScript(atributos, conteudo) {
  if (/<\/script|<!--/i.test(conteudo)) throw new Error('O conteúdo fecharia a etiqueta <script>.');
  return `<script${atributos}>${conteudo}</script>`;
}

// Uma página local não pode importar módulos de outros ficheiros. O Rollup junta-os num só,
// sem comprimir o código nem retirar os comentários.
async function juntarModulos() {
  const pacote = await rollup({
    input: caminho('single-file/main.js'),
    plugins: [
      {
        name: 'ficheiro-unico',
        // O que depende do servidor é trocado pela versão desta pasta.
        resolveId: (origem) =>
          origem === './environment.js' ? caminho('single-file/environment.js') : null,
        // Indica o ficheiro de origem de cada parte.
        transform: (codigo, id) =>
          `// ===== ${id.slice(caminho('').length).replaceAll('\\', '/')} =====\n\n${codigo}`,
      },
    ],
  });
  const { output } = await pacote.generate({ format: 'es' });
  return output[0].code;
}

// Guarda os pesos com 16 bits, em vez de 32, o que reduz o ficheiro a metade. Equivale à opção
// --quantize_float16 do conversor oficial do TensorFlow.js, que os lê sem mais nenhuma alteração.
export function reduzirPesos(pesos, especificacoes) {
  const partes = [];
  let inicio = 0;
  const weightSpecs = especificacoes.map((especificacao) => {
    const { name, shape, dtype } = especificacao;
    if (!['float32', 'int32'].includes(dtype)) throw new Error(`Tipo inesperado em ${name}: ${dtype}`);
    const total = shape.reduce((produto, n) => produto * n, 1);
    const originais = pesos.subarray(inicio, inicio + total * 4);
    inicio += originais.length;
    if (dtype !== 'float32' || total < MINIMO_PARA_REDUZIR) {
      partes.push(originais);
      return especificacao;
    }
    const valores = new Float32Array(new Uint8Array(originais).buffer);
    partes.push(new Uint8Array(new Float16Array(valores).buffer));
    return { ...especificacao, quantization: { dtype: 'float16' } };
  });
  return { weightSpecs, pesos: Buffer.concat(partes) };
}

function prepararModelo() {
  const { modelTopology, weightsManifest } = JSON.parse(ler(`${PASTA_MODELO}model.json`));
  const [{ paths, weights }] = weightsManifest;
  const originais = Buffer.concat(paths.map((nome) => readFileSync(caminho(PASTA_MODELO + nome))));
  const { weightSpecs, pesos } = reduzirPesos(originais, weights);
  return {
    estrutura: JSON.stringify({ modelTopology, weightSpecs }),
    pesos: emBase64(gzipSync(pesos, { level: 9 })),
  };
}

export async function criarFicheiroUnico() {
  if (!globalThis.Float16Array) throw new Error('Requer o Node.js 24 ou superior.');

  const estilos = `\n${ler('public/css/style.css')}\n${ler('single-file/style.css')}`;
  const codigo = `\n${await juntarModulos()}`;
  const tensorflow = `\n${ler('node_modules/@tensorflow/tfjs/dist/tf.es2017.min.js')}`;
  const cocoSsd = `\n${ler('node_modules/@tensorflow-models/coco-ssd/dist/coco-ssd.min.js')}`;
  const modelo = prepararModelo();
  const icone = `data:image/svg+xml,${encodeURIComponent(ler('public/assets/icons/favicon.svg').trim())}`;

  // Só é executado o código identificado por estes hashes. O único endereço que a página pode
  // contactar é o da descrição com IA.
  const politica = [
    "default-src 'none'",
    `script-src ${[codigo, tensorflow, cocoSsd].map(hash).join(' ')}`,
    `style-src ${hash(estilos)}`,
    'img-src data:',
    'connect-src https://openrouter.ai/api/v1/chat/completions',
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');

  let html = ler('public/visao.html');
  html = trocar(html, '  <meta charset="UTF-8">\n', `  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="${politica}">
  <meta name="referrer" content="no-referrer">
  <!--
    Visão Computacional S5: deteção de objetos no browser (versão ${JSON.parse(ler('package.json')).version})
    Autor: Wallace Gurgel Sanches

    Ficheiro único para avaliação. Abrir com o Google Chrome ou o Microsoft Edge.

    Conteúdo, por ordem:
      1. Estilos (CSS)
      2. Estrutura da página (HTML)
      3. Código do projeto (JavaScript), com o nome do ficheiro de origem de cada parte
      4. Bibliotecas TensorFlow.js ${versao('@tensorflow/tfjs')} e COCO-SSD ${versao('@tensorflow-models/coco-ssd')}
      5. Modelo de deteção e fotografia de exemplo, em base64
  -->
`);
  html = trocar(html, '<link rel="icon" href="assets/icons/favicon.svg"', `<link rel="icon" href="${icone}"`);
  html = trocar(html, '  <link rel="stylesheet" href="css/style.css">\n', `  <style>${estilos}</style>\n`);
  html = trocar(
    html,
    `  <!-- defer: executa por esta ordem e só depois de a página estar lida. -->
  <script defer src="vendor/tf.min.js"></script>
  <script defer src="vendor/coco-ssd.min.js"></script>
  <script type="module" src="js/app.js"></script>
`,
    '',
  );
  html = trocar(html, '<img src="assets/icons/favicon.svg"', `<img src="${icone}"`);
  html = trocar(
    html,
    'inicia o servidor com "npm start", na pasta do projeto, e abre http://localhost:3000.',
    'guarda este ficheiro no computador e abre-o com o Google Chrome ou o Microsoft Edge. Se o código tiver sido alterado, a política de segurança não o deixa executar.',
  );
  html = inserirAntes(html, '        <button type="button" role="tab" id="separador-resultados"', 'guide-tab.html');
  html = inserirAntes(html, '      <section class="painel" role="tabpanel" id="painel-resultados"', 'guide-panel.html');
  html = inserirAntes(html, '        <button type="button" class="botao botao-principal" id="botao-descrever"', 'key-fields.html');

  // O código do projeto é um módulo: só é executado no fim, depois das bibliotecas.
  return trocar(html, '</body>', `
  <!-- ==================== Código do projeto ==================== -->
  ${criarScript(' type="module"', codigo)}

  <!-- ==================== Bibliotecas ====================
       TensorFlow.js, COCO-SSD e o modelo são da Google LLC e têm a licença Apache 2.0, incluída
       a seguir. Os pesos do modelo foram convertidos de 32 para 16 bits.

${ler(`${PASTA_MODELO}LICENSE`)}
  -->
  ${criarScript('', tensorflow)}
  ${criarScript('', cocoSsd)}

  <!-- ==================== Dados: o browser não os executa ==================== -->
  ${criarScript(' type="application/json" id="modelo-estrutura"', modelo.estrutura)}
  ${criarScript(' type="application/gzip;base64" id="modelo-pesos"', modelo.pesos)}
  ${criarScript(' type="image/jpeg;base64" id="fotografia-exemplo"', emBase64(readFileSync(caminho('public/assets/example.jpg'))))}
</body>`);
}

function versao(pacote) {
  return JSON.parse(ler(`node_modules/${pacote}/package.json`)).version;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = await criarFicheiroUnico();
  mkdirSync(new URL('.', DESTINO), { recursive: true });
  writeFileSync(DESTINO, html);
  console.log(`Criado ${fileURLToPath(DESTINO)} (${(Buffer.byteLength(html) / 1024 ** 2).toFixed(1)} MB)`);
}
