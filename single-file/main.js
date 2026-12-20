// Ponto de entrada da versão de ficheiro único.

import './storage.js'; // Tem de ser o primeiro: a aplicação lê logo as preferências.
import '../public/js/app.js';
import { MODELO_PREDEFINIDO } from '../shared/openrouter.js';

document.getElementById('modelo-ia').value = MODELO_PREDEFINIDO;
