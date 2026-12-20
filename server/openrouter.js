// Rota que recebe uma imagem da página e devolve a descrição feita por um modelo de IA.
// A chave API só existe aqui, no servidor: nunca é enviada ao browser.

import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { MENSAGENS, pedirDescricao } from '../shared/openrouter.js';

const TAMANHO_MAXIMO = '2mb';
const PEDIDOS_POR_MINUTO = 10;

export function criarRotaDescricao({ chave, modelo, url }) {
  const rota = express.Router();

  rota.post(
    '/',
    // Evita gastos acidentais ou abusivos da chave.
    rateLimit({
      windowMs: 60_000,
      limit: PEDIDOS_POR_MINUTO,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { erro: 'Atingiste o limite de descrições por minuto. Espera um pouco e tenta novamente.' },
    }),
    // "image/jpeg" obriga os outros sites a pedir autorização (CORS), que o servidor nunca dá.
    express.raw({ type: 'image/jpeg', limit: TAMANHO_MAXIMO }),
    async (req, res) => {
      const imagem = req.body;
      const ehJpeg = Buffer.isBuffer(imagem) && imagem.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
      if (!ehJpeg) {
        res.status(400).json({ erro: 'O pedido tem de conter uma imagem JPEG válida.' });
        return;
      }
      if (!chave) {
        res.status(503).json({
          erro: 'A descrição com IA não está configurada. Define OPENROUTER_API_KEY no ficheiro .env.',
        });
        return;
      }

      // Qualquer outro valor é ignorado: nada do endereço chega ao modelo.
      const idioma = req.query.idioma === 'en' ? 'en' : 'pt';

      // Se o browser desistir do pedido, cancela também o pedido à OpenRouter.
      const desistencia = new AbortController();
      res.on('close', () => desistencia.abort());

      try {
        res.json(
          await pedirDescricao({
            imagem: `data:image/jpeg;base64,${imagem.toString('base64')}`,
            idioma,
            chave,
            modelo: modelo || undefined,
            url,
            sinal: desistencia.signal,
          }),
        );
      } catch (erro) {
        if (desistencia.signal.aborted) return;
        res.status(erro.codigo).json({ erro: erro.message });
      }
    },
  );

  // Erros na leitura do pedido, como uma imagem acima do limite.
  rota.use((erro, req, res, next) => {
    if (res.headersSent) return next(erro);
    const codigo = erro.status === 413 ? 413 : 400;
    res.status(codigo).json({ erro: codigo === 413 ? MENSAGENS[413] : 'O pedido é inválido.' });
  });

  return rota;
}
