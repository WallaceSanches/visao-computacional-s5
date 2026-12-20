# Visão Computacional S5: deteção de objetos no browser

Aplicação web que identifica objetos em tempo real, através da webcam ou de imagens, com TensorFlow.js e o modelo COCO-SSD. A deteção é feita no próprio browser: o vídeo não sai do computador. A pedido, um modelo de IA com visão descreve a cena em texto.

![Deteção de dois cães e de uma pessoa, com caixas, percentagens e separador de resultados](evidencias/auto-03-tempo-real.png)

| Modo privacidade | Como o modelo decide |
|---|---|
| ![Fotografia de um escritório, com a pessoa tapada por um mosaico](evidencias/auto-18-modo-privacidade.png) | ![A mesma fotografia, com todas as caixas propostas pelo modelo e o caminho até ao resultado](evidencias/auto-19-decisao.png) |

*Testes automáticos, com uma fotografia em vez da webcam. [Autoria das fotografias](#licenças-e-autoria).*

## Funcionalidades

- **Deteção em tempo real** de 80 categorias de objetos, até 15 análises por segundo. As caixas deslizam com os objetos e indicam o nome, um ícone e a percentagem.
- **Imagens** JPEG, PNG e WebP, por botão ou arrastando o ficheiro, e uma fotografia de exemplo.
- **Modo privacidade**: tapa com um mosaico as pessoas que o modelo encontra, no ecrã e em todas as imagens que saem da página.
- **Como o modelo decide**: o caminho desde as 1917 caixas propostas pelo modelo até ao resultado, com a confiança ajustável.
- **Linha do tempo**: quando e durante quanto tempo cada objeto esteve à vista.
- **Relatório em PDF** numa folha, com a imagem, os objetos, a linha do tempo e a descrição.
- **Filtros** por confiança mínima e por categoria.
- **Histórico** com data e hora, guardado no browser e exportável em CSV e JSON.
- **Alertas** sonoros e visuais para os objetos escolhidos.
- **Monitorização** de objetos, com declaração de autorização, tempo limitado e sem pessoas.
- **Captura** da imagem com as caixas, ecrã inteiro e indicadores de desempenho.
- **Descrição da cena com IA**, opcional, através da OpenRouter.
- **Interface** em português e inglês, com a imagem em destaque, adaptada a computador e telemóvel.
- **Versão num só ficheiro**, que abre sem instalação, servidor ou Internet.

## Como funciona

```mermaid
flowchart LR
  subgraph PC["Computador do utilizador"]
    subgraph B["Browser"]
      F["Webcam ou imagem"] --> D["TensorFlow.js e COCO-SSD"]
      D --> R["Filtros, privacidade, caixas, histórico e alertas"]
      R --> L[("localStorage: só texto")]
    end
    S["Servidor Node.js em 127.0.0.1"]
    S -- "página, bibliotecas e modelo" --> B
    B -- "uma imagem, só depois do clique" --> S
  end
  S -- "imagem e chave API" --> O["OpenRouter e modelo de IA"]
  O -- "descrição em texto" --> S
```

O servidor tem duas funções: entrega os ficheiros da página e guarda a chave da API, que nunca chega ao browser. As bibliotecas e o modelo são servidos localmente, por isso a deteção funciona sem Internet.

## Instalação

Requer [Node.js](https://nodejs.org/) 22.9 ou superior e um browser atual. Foi testada no Google Chrome 159 e no Microsoft Edge 159, em Windows 11.

Na pasta do projeto:

```powershell
npm ci
npm start
```

Se o PowerShell indicar que não pode carregar o `npm.ps1` (`cannot be loaded`), é porque a política de execução do Windows bloqueia scripts. Basta escrever `npm.cmd` em vez de `npm`, por exemplo `npm.cmd start`, sem alterar essa política.

O npm pode avisar que o `core-js` tem um script de instalação por aprovar. O aviso pode ser ignorado: esse script só mostra uma mensagem.

Abrir <http://localhost:3000> e clicar em "Ativar câmara". Para desenvolver, `npm run dev` reinicia o servidor quando o código muda.

A aplicação escolhe primeiro a câmara definida em `CAMARA_PREFERIDA`, em [config.js](public/js/config.js). Se não a encontrar, usa a do browser, e a lista da página permite trocar.

## Versão num só ficheiro

Para entregar ou avaliar o projeto num computador sem Node.js:

```powershell
npm run build
```

O comando cria `entrega/visao.html`, com cerca de 11,5 MB, e requer o Node.js 24 ou superior. O ficheiro inclui a aplicação, as bibliotecas, o modelo, uma fotografia de exemplo e um guia de avaliação. Abre com um duplo clique, no Google Chrome ou no Microsoft Edge.

Tem duas diferenças em relação à versão com servidor:

- **Descrição com IA**: cada pessoa escreve a sua chave da OpenRouter na página. A chave não fica guardada e só é enviada à OpenRouter.
- **Modelo**: os pesos têm 16 bits em vez de 32, o que reduz o ficheiro a cerca de metade. Em 22 fotografias, foram detetados os mesmos objetos.

## Descrição da cena com IA

É opcional. Requer uma chave da [OpenRouter](https://openrouter.ai/settings/keys) com saldo:

```powershell
Copy-Item .env.example .env
code .env
```

Preencher `OPENROUTER_API_KEY` e reiniciar o servidor. O modelo pode ser trocado em `OPENROUTER_MODEL`, por outro que aceite imagens. O ficheiro `.env` está excluído do Git e nunca deve ser publicado.

## Segurança e privacidade

- **Chave API** apenas no servidor, lida de variáveis de ambiente. O ficheiro único não contém nenhuma chave.
- **Servidor** acessível só a partir do próprio computador. Recusa pedidos dirigidos a outros nomes e não dá autorização CORS a outros sites.
- **Pedidos à IA** limitados a 10 por minuto, a imagens JPEG de 2 MB e a 45 segundos.
- **Content-Security-Policy** que só aceita ficheiros desta origem. No ficheiro único, só deixa executar o código original, identificado por hashes, e só permite contactar a OpenRouter.
- **Textos** inseridos sempre como texto, nunca como HTML.
- **Ficheiros** verificados pelo conteúdo, e não pela extensão, com o máximo de 10 MB.
- **Consentimento** pedido antes de usar a webcam. Pode ser retirado a qualquer momento, o que desliga a câmara e apaga os registos feitos com ela.
- **Imagens** nunca guardadas automaticamente. Só são enviadas para fora quando se clica em "Descrever Cena com IA".
- **Modo privacidade** opcional. A câmara em direto deixa de ser mostrada: só aparecem imagens já analisadas e com as pessoas tapadas. As capturas, o relatório e o pedido à IA usam essa mesma imagem.
- **Sem reconhecimento facial** nem identificação de pessoas.

Uma imagem enviada à IA pode ser tratada fora da União Europeia. Se mostrar pessoas identificáveis, aplica-se o RGPD. O [relatório técnico](docs/relatorio-tecnico.pdf) explica os controlos e os seus limites.

## Testes

```powershell
npm test
npm audit
```

Os 82 testes automáticos não precisam de webcam, de Internet nem de chave: a OpenRouter é simulada. Os resultados e as capturas de ecrã estão em [evidencias](evidencias/README.md).

## Estrutura

```text
├── public/               Tudo o que o browser pode pedir
│   ├── visao.html        Página
│   ├── css/  js/         Estilos e módulos JavaScript
│   ├── assets/           Ícone e fotografia de exemplo
│   └── models/           Modelo COCO-SSD (18 MB)
├── server/               Aplicação Express e ligação à OpenRouter
├── server.js             Arranque do servidor
├── shared/               Pedido à OpenRouter, comum às duas versões
├── single-file/          Criação da versão num só ficheiro
├── tests/                Testes automáticos
├── evidencias/           Capturas de ecrã e resultados dos testes
└── docs/                 Relatório técnico e registo de desenvolvimento
```

A pasta `entrega/` é criada por `npm run build` e não é guardada no Git.

## Limitações

- O modelo reconhece apenas 80 categorias e comete erros, sobretudo com objetos pequenos, tapados ou mal iluminados.
- O modo privacidade só tapa as pessoas que o modelo encontra. Uma pessoa muito pequena, ou de que só se vê uma parte, pode ficar à vista: a imagem deve ser confirmada antes de ser partilhada.
- Num movimento rápido, as caixas seguem o objeto com um pequeno atraso.
- O ritmo depende da placa gráfica. Nos testes, com uma Intel Iris Xe, chegou a 15 análises por segundo a 1920 × 1080.
- O primeiro arranque num browser demora mais, porque a placa gráfica tem de preparar o modelo: nos testes, 3 a 4 segundos. Os seguintes demoram cerca de 1 segundo.
- A análise para quando a página fica escondida. Os alertas e a monitorização não servem como sistema de segurança.
- O servidor destina-se a uso local. Para o publicar na Internet seriam precisos, pelo menos, HTTPS e autenticação.

## Documentação

- [Relatório técnico](docs/relatorio-tecnico.pdf)
- [Registo de desenvolvimento](docs/registo-desenvolvimento.md)
- [Evidências](evidencias/README.md)

## Licenças e autoria

Projeto académico de **Wallace Gurgel Sanches**, estudante de Cibersegurança e Inteligência Artificial.

O código do projeto está disponível com a [licença MIT](LICENSE). Os componentes de terceiros mantêm as suas licenças:

| Componente | Autoria | Licença |
|---|---|---|
| [TensorFlow.js](https://github.com/tensorflow/tfjs) e [COCO-SSD](https://github.com/tensorflow/tfjs-models/tree/master/coco-ssd), incluindo os [ficheiros do modelo](public/models/ssdlite_mobilenet_v2) | Google LLC | [Apache 2.0](public/models/ssdlite_mobilenet_v2/LICENSE) |
| [Express](https://expressjs.com/), [Helmet](https://helmetjs.github.io/), [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit) e [Rollup](https://rollupjs.org/) | Respetivos autores | MIT |
| [Fotografia de exemplo](public/assets/example.jpg), [Guy Man](https://stocksnap.io/photo/guy-man-3V10TEO5TA), reduzida | Snappa.io, StockSnap | [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.pt) |
| Fotografia dos cães, [Baegle dwa.jpg](https://commons.wikimedia.org/wiki/File:Baegle_dwa.jpg), recortada e com caixas acrescentadas, e capturas em que aparece | Lilly M, Wikimedia Commons | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/deed.pt) |
