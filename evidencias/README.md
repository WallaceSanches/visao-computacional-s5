# Evidências

O início do nome de cada ficheiro indica a origem:

- **`passo`**: capturas feitas pelo autor no seu browser, durante o desenvolvimento. Mostram versões anteriores da interface.
- **`final`**: capturas feitas pelo autor no seu browser, em 20/12/2026, com a versão 2.0.0 e a webcam externa.
- **`auto`**: capturas automáticas da versão 2.0.0, feitas em 20/12/2026 no computador do autor, com o Chrome sem janela. Em vez da webcam, foram usadas duas fotografias: "fake_device_0" é a câmara fictícia do Chrome.
- **`.txt`**: resultados de comandos executados no mesmo computador.

## Capturas do autor

| Ficheiro | O que mostra |
|---|---|
| [passo2-01-ficheiros-modelo.png](passo2-01-ficheiros-modelo.png) | Ficheiros do modelo na estrutura do projeto |
| [passo2-02-modelo-pronto.png](passo2-02-modelo-pronto.png) | Modelo carregado com a placa gráfica, antes do visual do Passo 7 |
| [passo7-01-webcam-real.jpg](passo7-01-webcam-real.jpg) | Deteção em tempo real com a webcam externa: 1920 × 1080 e 14,8 FPS. O monitor foi identificado como "Computador portátil", um erro do modelo |
| [final-01-webcam-real.png](final-01-webcam-real.png) | Deteção em tempo real na versão 2.0: uma chávena com 74% de confiança, a 1920 × 1080 e 14,8 FPS |
| [final-02-descricao-ia.png](final-02-descricao-ia.png) | Descrição real da cena, criada pelo modelo `google/gemini-3.5-flash-lite`. Não há caixas, porque os auscultadores não fazem parte das 80 categorias do modelo de deteção |
| [final-08-descricao-ia-canetas.png](final-08-descricao-ia-canetas.png) | Outra descrição real, em que a IA indica o que não consegue distinguir |

## Capturas automáticas da versão final

| Ficheiro | O que mostra |
|---|---|
| [auto-01-entrada.png](auto-01-entrada.png) | Ecrã de entrada, com as três escolhas e o modelo carregado |
| [auto-02-consentimento.png](auto-02-consentimento.png) | Pedido de consentimento antes da primeira ativação da câmara |
| [auto-03-tempo-real.png](auto-03-tempo-real.png) | Deteção contínua, com caixas, percentagens, contagem e FPS |
| [auto-04-imagem.png](auto-04-imagem.png) | Deteção numa imagem carregada |
| [auto-05-ficheiro-invalido.png](auto-05-ficheiro-invalido.png) | Ficheiro SVG com extensão `.jpg` recusado, sem alterar a imagem que estava aberta |
| [auto-06-descricao-simulada.png](auto-06-descricao-simulada.png) | Separador da descrição com uma **resposta simulada**, sem contactar nenhum modelo de IA |
| [auto-07-filtros.png](auto-07-filtros.png) | Confiança mínima de 40% e procura de categorias |
| [auto-08-historico.png](auto-08-historico.png) | Histórico com registos da câmara, da monitorização e de uma imagem |
| [auto-09-alerta-visual.png](auto-09-alerta-visual.png) | Alerta visual quando surge um objeto vigiado |
| [auto-10-autorizacao-monitorizacao.png](auto-10-autorizacao-monitorizacao.png) | Declaração pedida antes de cada monitorização |
| [auto-11-monitorizacao.png](auto-11-monitorizacao.png) | Monitorização ativa: só conta o objeto vigiado, e a pessoa é ignorada |
| [auto-12-ecra-inteiro.jpg](auto-12-ecra-inteiro.jpg) | Monitorização em ecrã inteiro |
| [auto-13-ingles.png](auto-13-ingles.png) | Interface em inglês |
| [auto-14-movel.png](auto-14-movel.png) | Disposição com 360 píxeis de largura |
| [auto-15-captura-guardada.png](auto-15-captura-guardada.png) | Ficheiro criado pelo botão "Guardar imagem" |
| [auto-16-ficheiro-unico.png](auto-16-ficheiro-unico.png) | Versão num só ficheiro, aberta sem servidor, com a imagem de exemplo analisada |
| [auto-17-guia-avaliacao.png](auto-17-guia-avaliacao.png) | Guia de avaliação incluído nesse ficheiro |
| [auto-18-modo-privacidade.png](auto-18-modo-privacidade.png) | Modo privacidade: a pessoa está tapada e não conta nos resultados |
| [auto-19-decisao.png](auto-19-decisao.png) | Como o modelo decide: das 1917 caixas propostas aos 5 objetos |
| [auto-20-linha-do-tempo.png](auto-20-linha-do-tempo.png) | Linha do tempo de uma sessão com a câmara simulada |
| [auto-21-relatorio.pdf](auto-21-relatorio.pdf) | Relatório criado pela aplicação, com uma **descrição simulada** |

### As sete melhorias da versão 2.0

| Melhoria | Capturas |
|---|---|
| Imagem em destaque | `auto-03`, `auto-12` e `auto-14` |
| Caixas que acompanham o objeto, com ícones | `auto-04`. O movimento só se vê com a aplicação aberta |
| Ecrã de entrada | `auto-01` |
| Modo privacidade | `auto-18` |
| Como o modelo decide | `auto-19` |
| Linha do tempo | `auto-20` |
| Relatório em PDF | `auto-21` |

## Registos em texto

| Ficheiro | Conteúdo |
|---|---|
| [testes-automaticos.txt](testes-automaticos.txt) | Resultado dos 82 testes automáticos |
| [npm-audit.txt](npm-audit.txt) | Verificação de vulnerabilidades e versões das dependências |
| [cabecalhos-http.txt](cabecalhos-http.txt) | Cabeçalhos de segurança e tentativas de acesso recusadas |
| [pedidos-de-rede.txt](pedidos-de-rede.txt) | Todos os pedidos de uma sessão, sem nenhum para fora do computador |
| [versao-com-servidor.txt](versao-com-servidor.txt) | Verificações da versão com servidor, no Chrome e no Edge, e ritmo da análise |
| [ficheiro-unico.txt](ficheiro-unico.txt) | Verificações da versão num só ficheiro, no Chrome e no Edge, e tempos de abertura |

## Capturas por recolher pelo autor

Com a versão 2.0 e a webcam externa. Antes de guardar, confirmar que não aparecem pessoas nem dados pessoais.

| Ficheiro a criar | O que deve mostrar |
|---|---|
| `final-03-historico.png` | Histórico com objetos reais, com a origem "Câmara" |
| `final-04-csv-excel.png` | Ficheiro CSV aberto no Excel |
| `final-05-monitorizacao.png` | Monitorização ativa com um alerta "Surgiu" |
| `final-06-ingles.png` | Interface em inglês com a webcam ligada |
| `final-07-ficheiro-unico.png` | Versão num só ficheiro com a webcam ligada, sem a barra de endereço, que mostra o caminho no disco |

## Fotografias usadas nas capturas automáticas

- Escritório: [Guy Man](https://stocksnap.io/photo/guy-man-3V10TEO5TA), de Snappa.io, StockSnap, licença [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.pt). É a fotografia de exemplo da aplicação.
- Cães: [Baegle dwa.jpg](https://commons.wikimedia.org/wiki/File:Baegle_dwa.jpg), de Lilly M, Wikimedia Commons, licença [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/deed.pt). Foi usada a versão recortada para 600 × 399 píxeis que acompanha a demonstração do COCO-SSD. A aplicação acrescentou-lhe as caixas e as etiquetas. As capturas em que a fotografia aparece são disponibilizadas com a mesma licença.
