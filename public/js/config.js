// Configurações públicas. Este ficheiro é visível no browser: nunca colocar aqui segredos.

// Texto a procurar no nome da câmara. O Chrome e o Edge incluem no nome o
// identificador USB; este é o da webcam externa ("USB Camera").
export const CAMARA_PREFERIDA = '0c45:636b';

// Resolução pedida. Se a câmara não a suportar, o browser usa a mais próxima.
export const RESOLUCAO_PEDIDA = { largura: 1920, altura: 1080 };

// Só são apresentados objetos com confiança acima deste valor, em percentagem.
// É o valor inicial: o utilizador pode alterá-lo nos filtros.
export const CONFIANCA_PREDEFINIDA = 50;
export const MAXIMO_OBJETOS = 20;

// No modo privacidade, é tapada cada caixa em que a confiança de ser uma pessoa seja superior a
// este valor, em percentagem. É mais baixo do que o dos filtros: tapar a mais não expõe ninguém.
export const CONFIANCA_PESSOAS = 20;

// Um objeto só é considerado ausente depois de desaparecer durante este tempo.
// Evita alertas e registos repetidos quando a deteção falha por instantes.
export const AUSENCIA_MS = 2000;

// Limite de análises por segundo: poupa processador, placa gráfica e bateria.
export const FPS_MAXIMO = 15;

export const TAMANHO_MAXIMO_IMAGEM_MB = 10;
// Imagens maiores são reduzidas para este lado máximo, em píxeis, antes da análise.
export const LADO_MAXIMO_IMAGEM = 1920;

// Lado máximo, em píxeis, da imagem enviada para a descrição com IA.
export const LADO_MAXIMO_DESCRICAO = 1280;
