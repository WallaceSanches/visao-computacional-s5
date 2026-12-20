// Nomes das 80 categorias do COCO-SSD em português de Portugal.

import { idiomaAtual, regiao } from './i18n.js';

const CATEGORIAS = {
  person: 'Pessoa',
  bicycle: 'Bicicleta',
  car: 'Carro',
  motorcycle: 'Mota',
  airplane: 'Avião',
  bus: 'Autocarro',
  train: 'Comboio',
  truck: 'Camião',
  boat: 'Barco',
  'traffic light': 'Semáforo',
  'fire hydrant': 'Boca de incêndio',
  'stop sign': 'Sinal de stop',
  'parking meter': 'Parquímetro',
  bench: 'Banco',
  bird: 'Pássaro',
  cat: 'Gato',
  dog: 'Cão',
  horse: 'Cavalo',
  sheep: 'Ovelha',
  cow: 'Vaca',
  elephant: 'Elefante',
  bear: 'Urso',
  zebra: 'Zebra',
  giraffe: 'Girafa',
  backpack: 'Mochila',
  umbrella: 'Guarda-chuva',
  handbag: 'Mala de mão',
  tie: 'Gravata',
  suitcase: 'Mala de viagem',
  frisbee: 'Frisbee',
  skis: 'Esquis',
  snowboard: 'Prancha de snowboard',
  'sports ball': 'Bola',
  kite: 'Papagaio de papel',
  'baseball bat': 'Taco de basebol',
  'baseball glove': 'Luva de basebol',
  skateboard: 'Skate',
  surfboard: 'Prancha de surf',
  'tennis racket': 'Raquete de ténis',
  bottle: 'Garrafa',
  'wine glass': 'Copo de vinho',
  cup: 'Copo ou chávena',
  fork: 'Garfo',
  knife: 'Faca',
  spoon: 'Colher',
  bowl: 'Taça',
  banana: 'Banana',
  apple: 'Maçã',
  sandwich: 'Sandes',
  orange: 'Laranja',
  broccoli: 'Brócolos',
  carrot: 'Cenoura',
  'hot dog': 'Cachorro-quente',
  pizza: 'Pizza',
  donut: 'Donut',
  cake: 'Bolo',
  chair: 'Cadeira',
  couch: 'Sofá',
  'potted plant': 'Planta em vaso',
  bed: 'Cama',
  'dining table': 'Mesa',
  toilet: 'Sanita',
  tv: 'Televisão ou monitor',
  laptop: 'Computador portátil',
  mouse: 'Rato de computador',
  remote: 'Comando',
  keyboard: 'Teclado',
  'cell phone': 'Telemóvel',
  microwave: 'Micro-ondas',
  oven: 'Forno',
  toaster: 'Torradeira',
  sink: 'Lava-loiça ou lavatório',
  refrigerator: 'Frigorífico',
  book: 'Livro',
  clock: 'Relógio',
  vase: 'Jarra',
  scissors: 'Tesoura',
  'teddy bear': 'Urso de peluche',
  'hair drier': 'Secador de cabelo',
  toothbrush: 'Escova de dentes',
};

// Em inglês, usa o nome original do modelo. Se faltar uma tradução, também.
export function traduzirCategoria(categoria) {
  if (idiomaAtual() === 'pt') return CATEGORIAS[categoria] ?? categoria;
  return categoria === 'tv' ? 'TV' : categoria[0].toUpperCase() + categoria.slice(1);
}

// Pela ordem do modelo.
export function listarCategorias() {
  return Object.keys(CATEGORIAS).map((categoria) => ({
    categoria,
    nome: traduzirCategoria(categoria),
  }));
}

export function ordenarPorNome(lista) {
  return lista.sort((a, b) => a.nome.localeCompare(b.nome, regiao()));
}
