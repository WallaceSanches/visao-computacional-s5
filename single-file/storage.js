// Alguns browsers não deixam uma página local guardar dados. Nesse caso, as preferências, o
// consentimento e o histórico ficam em memória até a página ser fechada.

try {
  localStorage.getItem('');
} catch {
  const valores = new Map();
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: (chave) => valores.get(chave) ?? null,
      setItem: (chave, valor) => valores.set(chave, String(valor)),
      removeItem: (chave) => valores.delete(chave),
    },
  });
}
