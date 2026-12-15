// Simulação do servidor dentro do navegador (o mesmo server.js do jogo, com rede de mentira)
(function () {
  const PERG_TXT = "{\n  \"titulo\": \"1\u00ba Evento de Melhoria Cont\u00ednua\",\n  \"subtitulo\": \"Lhg Mining \u00b7 Kaizen e PDCA\",\n  \"senhaControle\": \"739154\",\n  \"tempoLeituraSegundos\": 5,\n  \"tempoRespostaSegundos\": 20,\n  \"quizzes\": [\n    {\n      \"id\": \"quiz1\",\n      \"nome\": \"Quiz 1\",\n      \"perguntas\": [\n        {\n          \"texto\": \"O que \u00e9 desperd\u00edcio em um processo?\",\n          \"opcoes\": [\n            \"Tarefas que demoram a ser realizadas.\",\n            \"Tudo aquilo que n\u00e3o agrega valor ao resultado.\",\n            \"Toda atividade realizada por mais de uma pessoa.\"\n          ],\n          \"correta\": 1\n        },\n        {\n          \"texto\": \"O que significa a sigla PDCA?\",\n          \"opcoes\": [\n            \"Produzir, Desenvolver, Controlar e Avaliar.\",\n            \"Planejar, Decidir, Corrigir e Aprovar.\",\n            \"Planejar, Fazer, Verificar e Agir.\"\n          ],\n          \"correta\": 2\n        },\n        {\n          \"texto\": \"O que \u00e9 desperd\u00edcio de talento?\",\n          \"opcoes\": [\n            \"Capacitar os colaboradores.\",\n            \"N\u00e3o aproveitar as ideias e habilidades dos colaboradores.\",\n            \"Incentivar sugest\u00f5es de melhoria.\"\n          ],\n          \"correta\": 1\n        }\n      ]\n    },\n    {\n      \"id\": \"quiz2\",\n      \"nome\": \"Quiz 2\",\n      \"perguntas\": [\n        {\n          \"texto\": \"Qual \u00e9 o principal objetivo do PDCA?\",\n          \"opcoes\": [\n            \"Aumentar a quantidade de documentos.\",\n            \"Promover a melhoria cont\u00ednua dos processos.\",\n            \"Criar mais atividades para os colaboradores.\"\n          ],\n          \"correta\": 1\n        },\n        {\n          \"texto\": \"Qual atitude ajuda a reduzir desperd\u00edcios?\",\n          \"opcoes\": [\n            \"Identificar problemas e propor melhorias.\",\n            \"Continuar fazendo tudo como sempre foi feito.\",\n            \"Aumentar a quantidade de controles sem avaliar sua necessidade.\"\n          ],\n          \"correta\": 0\n        },\n        {\n          \"texto\": \"Se uma a\u00e7\u00e3o n\u00e3o trouxe o resultado esperado, o que devemos fazer?\",\n          \"opcoes\": [\n            \"Desistir da melhoria.\",\n            \"Ignorar o problema.\",\n            \"Reavaliar as causas e ajustar o plano de a\u00e7\u00e3o.\"\n          ],\n          \"correta\": 2\n        }\n      ]\n    }\n  ]\n}\n";
  let handler = null;
  const lat = () => 4 + Math.random() * 14;
  function mkReq(method, url) {
    const L = {};
    return { method, url, headers: {}, socket: { remoteAddress: '127.0.0.1', setNoDelay() {}, setKeepAlive() {} },
      on(e, f) { (L[e] = L[e] || []).push(f); return this; }, destroy() {}, _emit(e, a) { (L[e] || []).forEach(f => f(a)); } };
  }
  const hex = n => Array.from({ length: n }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0')).join('');
  const uuid = () => (self.crypto && self.crypto.randomUUID) ? self.crypto.randomUUID() : hex(4) + '-' + hex(2) + '-' + hex(2) + '-' + hex(2) + '-' + hex(6);
  const MODS = {
    http: { createServer(h) { handler = h; const s = { listen(p, host, cb) { setTimeout(cb, 0); return s; }, once() { return s; } }; return s; } },
    fs: { readFileSync(p) { if (String(p).endsWith('perguntas.json')) return PERG_TXT; throw new Error('ENOENT'); }, writeFileSync() {}, mkdirSync() {}, readFile(p, cb) { cb(new Error('ENOENT')); } },
    path: { join: (...a) => a.join('/').replace(/\/+/g, '/'), extname: p => { const m = /\.[^./]+$/.exec(p); return m ? m[0] : ''; } },
    os: { networkInterfaces: () => ({ 'Wi-Fi': [{ family: 'IPv4', address: '192.168.0.10', internal: false }] }) },
    crypto: { randomUUID: uuid, randomInt: (a, b) => a + Math.floor(Math.random() * (b - a)), randomBytes: n => ({ toString: () => hex(n) }) },
    child_process: { exec() {} },
    './lib/qrcode.js': self.qrcode,
  };
  const proc = { argv: ['node', 'server.js', '80'], env: {}, platform: 'demo', exit() {} };
  (function (require, process, __dirname) {
// Quiz Kaizen · servidor local (funciona sem internet, sem dependências externas)
// Uso: node server.js            (porta 80; se ocupada, 8080)
//      node server.js 3000       (porta à escolha)

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const qrcode = require('./lib/qrcode.js');

const ROOT = __dirname;
const PUB = path.join(ROOT, 'public');
const RES_DIR = path.join(ROOT, 'resultados');

// ---------------------------------------------------------------- perguntas
let banco;
function carregarPerguntas() {
  banco = JSON.parse(fs.readFileSync(path.join(ROOT, 'perguntas.json'), 'utf8'));
  for (const q of banco.quizzes) for (const p of q.perguntas) {
    if (!Array.isArray(p.opcoes) || p.opcoes.length < 2 || p.opcoes.length > 4) throw new Error('Pergunta "' + p.texto + '" precisa ter de 2 a 4 opções.');
    if (!(p.correta >= 0 && p.correta < p.opcoes.length)) throw new Error('Pergunta "' + p.texto + '" está com "correta" inválida (use 0 para a 1ª opção).');
  }
}
carregarPerguntas();
// senha do controle do apresentador (definida em perguntas.json → "senhaControle")
const HOST_KEY = banco.senhaControle ? String(banco.senhaControle) : String(crypto.randomInt(100000, 999999));
const LEITURA_MS = () => (banco.tempoLeituraSegundos ?? 5) * 1000;
const RESPOSTA_MS = (p) => (p.tempo ?? banco.tempoRespostaSegundos ?? 20) * 1000;

// ---------------------------------------------------------------- estado do jogo
const G = {
  phase: 'lobby',          // lobby | question | reveal | ranking | final | geral
  quizIds: [], quizNome: '', perguntas: [],
  idx: -1, openAt: 0, closeAt: 0, limitMs: 0,
  players: new Map(),      // id -> jogador
  timers: [], gameId: crypto.randomUUID().slice(0, 8), startedAt: null,
  lastReveal: null,
  rodadasFeitas: [],       // rodadas concluídas [{id, nome, nPerg}] → somadas no ranking geral
  geralSo: null,           // id de uma rodada: mostra o ranking só dela; null = ranking geral (soma)
};
const now = () => Date.now();

function novoJogador(dados) {
  const id = crypto.randomUUID();
  return { id, token: crypto.randomBytes(12).toString('hex'), nome: dados.nome, mat: dados.mat, email: dados.email || '', avatar: dados.avatar,
    score: 0, acertos: 0, tempoTotal: 0, streak: 0, rank: 0, prevRank: 0, respostas: {}, rodadas: {}, conns: new Set(), joinedAt: now() };
}
const conectado = (p) => p.conns.size > 0;
const ordenados = () => [...G.players.values()].sort((a, b) =>
  b.score - a.score || b.acertos - a.acertos || a.tempoTotal - b.tempoTotal || a.joinedAt - b.joinedAt);
const publico = (p) => ({ id: p.id, nome: p.nome, mat: p.mat, avatar: p.avatar, score: p.score, acertos: p.acertos,
  rank: p.rank, prevRank: p.prevRank, tempoTotal: p.tempoTotal, online: conectado(p) });

// ---------------------------------------------------------------- SSE
const hosts = new Set();
function sse(res, ev, data) { try { res.write('event: ' + ev + '\ndata: ' + JSON.stringify(data) + '\n\n'); } catch (e) {} }
function paraHosts(ev, data) { for (const r of hosts) sse(r, ev, data); }
// vários controles podem ficar conectados ao mesmo tempo (celulares da equipe)
function nControles() { let n = 0; for (const r of hosts) if (r._ctl) n++; return n; }
function avisarControles() { const d = { n: nControles() }; for (const r of hosts) if (r._ctl) sse(r, 'controles', d); }
function paraJogador(p, ev, data) { for (const r of p.conns) sse(r, ev, data); }
function paraTodos(ev, data) { for (const p of G.players.values()) paraJogador(p, ev, data); paraHosts(ev, data); }
setInterval(() => { const all = [...hosts]; for (const p of G.players.values()) all.push(...p.conns); for (const r of all) { try { r.write(': ping ' + now() + '\n\n'); } catch (e) {} } }, 15000);

let lobbyTimer = null;
function avisarLobby() { // agrupa entradas para não inundar o telão
  if (lobbyTimer) return;
  lobbyTimer = setTimeout(() => { lobbyTimer = null; paraHosts('players', listaJogadores()); }, 150);
}
const listaJogadores = () => ({ total: G.players.size, online: [...G.players.values()].filter(conectado).length,
  players: [...G.players.values()].map(publico) });

// ---------------------------------------------------------------- snapshots
function perguntaPublica() {
  const p = G.perguntas[G.idx];
  return { idx: G.idx, total: G.perguntas.length, quizNome: G.quizNome, texto: p.texto, opcoes: p.opcoes, openAt: G.openAt, closeAt: G.closeAt,
    limitMs: G.limitMs, serverNow: now() };
}
function estadoParaJogador(p) {
  const base = { phase: G.phase, gameId: G.gameId, titulo: banco.titulo, quizNome: G.quizNome, me: publico(p),
    totalJogadores: G.players.size, serverNow: now() };
  if (G.phase === 'question') { base.q = perguntaPublica(); base.jaRespondeu = !!p.respostas[G.idx]; }
  if (G.phase === 'reveal' || G.phase === 'ranking') base.resultado = resultadoDoJogador(p);
  if (G.phase === 'ranking') base.resultado.top5 = top5Publico();
  if (G.phase === 'final') base.final = finalDoJogador(p);
  if (G.phase === 'geral') base.geral = geralDoJogador(p);
  return base;
}
function estadoParaHost() {
  const base = { phase: G.phase, gameId: G.gameId, titulo: banco.titulo, subtitulo: banco.subtitulo, quizNome: G.quizNome,
    quizzes: banco.quizzes.map(q => ({ id: q.id, nome: q.nome, n: q.perguntas.length })), urls: urlsLocais(), port: PORT, chave: HOST_KEY,
    serverNow: now(), controles: nControles(), ...listaJogadores() };
  if (G.phase === 'question') { base.q = { ...perguntaPublica(), correta: G.perguntas[G.idx].correta }; base.respondidas = contarRespostas(); }
  if (G.phase === 'reveal') base.reveal = G.lastReveal;
  if (G.phase === 'ranking') base.ranking = rankingPayload();
  if (G.phase === 'final') base.final = finalPayload();
  if (G.phase === 'geral') base.geral = geralPayload();
  base.rodadasFeitas = G.rodadasFeitas.map(r => r.id); base.feitas = feitasPub(); base.proxima = proximaRodada();
  return base;
}

// ---------------------------------------------------------------- fluxo
function limparTimers() { for (const t of G.timers) clearTimeout(t); G.timers = []; }

function iniciarJogo(quizIds) {
  const qs = banco.quizzes.filter(q => quizIds.includes(q.id));
  if (!qs.length) throw new Error('Quiz não encontrado');
  limparTimers();
  G.quizIds = qs.map(q => q.id); G.quizNome = qs.map(q => q.nome).join(' + ');
  G.perguntas = qs.flatMap(q => q.perguntas);
  G.idx = -1; G.ordem = []; G.startedAt = new Date(); G.gameId = crypto.randomUUID().slice(0, 8);
  for (const p of G.players.values()) Object.assign(p, { score: 0, acertos: 0, tempoTotal: 0, streak: 0, rank: 0, prevRank: 0, respostas: {} });
  proximaPergunta();
}

function proximaPergunta() {
  limparTimers();
  G.idx++;
  if (G.idx >= G.perguntas.length) return finalizar();
  const p = G.perguntas[G.idx];
  G.phase = 'question';
  G.limitMs = RESPOSTA_MS(p);
  G.openAt = now() + LEITURA_MS();      // todos liberados exatamente neste instante (relógio sincronizado)
  G.closeAt = G.openAt + G.limitMs;
  const payload = perguntaPublica();
  for (const pl of G.players.values()) paraJogador(pl, 'question', { ...payload, jaRespondeu: false });
  paraHosts('question', { ...payload, correta: p.correta, respondidas: contarRespostas() });
  G.timers.push(setTimeout(revelar, G.closeAt - now() + 700)); // pequena folga para a rede
}

function contarRespostas() {
  let n = 0; for (const p of G.players.values()) if (p.respostas[G.idx]) n++;
  const elegiveis = [...G.players.values()].filter(p => conectado(p) || p.respostas[G.idx]).length;
  return { n, de: elegiveis };
}

const FRASES_VEL = [
  [1000, ['Essa foi rápida, hein! ⚡', 'Nem piscou! 👀', 'Reflexo de ninja! 🥷']],
  [2500, ['Rapidinho, hein! 🚀', 'Voou! 💨', 'Que agilidade! ⚡']],
  [5000, ['Boa velocidade! 👏', 'Mandou ligeiro! 🏃']],
  [10000, ['Pensou com calma 🤔', 'Analisou bem antes! 🔍']],
  [Infinity, ['No limite do tempo! 😅', 'Ufa, deu tempo! ⏱️']],
];
const sorteio = (arr) => arr[Math.floor(Math.random() * arr.length)];

function responder(p, idx, escolha, clientElapsed) {
  if (G.phase !== 'question' || idx !== G.idx) return { erro: 'Fora do tempo' };
  if (p.respostas[idx]) return { erro: 'Você já respondeu', ja: true };
  const t = now();
  if (t < G.openAt - 400) return { erro: 'Ainda não liberado' };
  if (t > G.closeAt + 1200) return { erro: 'Tempo esgotado' };
  const pergunta = G.perguntas[idx];
  if (!(escolha >= 0 && escolha < pergunta.opcoes.length)) return { erro: 'Opção inválida' };
  // Tempo medido no celular a partir do instante sincronizado de liberação;
  // o servidor limita ao que é fisicamente possível (não dá para ser mais lento que a chegada).
  const servidor = Math.max(0, t - G.openAt);
  let ms = Number(clientElapsed);
  if (!Number.isFinite(ms) || ms < 0) ms = servidor;
  ms = Math.min(ms, servidor + 250, G.limitMs);
  ms = Math.max(0, Math.round(ms));
  const certo = escolha === pergunta.correta;
  let ordem = 1; for (const x of G.players.values()) if (x.respostas[idx]) ordem++;
  p.respostas[idx] = { escolha, ms, certo, pontos: 0, ordem };
  const frase = sorteio(FRASES_VEL.find(([lim]) => ms < lim)[1]);
  const c = contarRespostas();
  paraHosts('answered', { ...c, avatar: p.avatar });
  if (c.n >= c.de && c.de > 0) { limparTimers(); G.timers.push(setTimeout(revelar, 900)); }
  return { ok: true, ms, frase, ordem };
}

function pontuar() {
  const idx = G.idx;
  for (const p of G.players.values()) {
    const r = p.respostas[idx];
    if (r && r.certo) {
      p.streak++;
      const base = Math.round(1000 * (1 - (r.ms / G.limitMs) / 2));      // 500 a 1000, estilo Kahoot
      const bonus = Math.min(p.streak - 1, 3) * 100;                       // sequência de acertos
      r.pontos = base + bonus; r.bonus = bonus;
      p.score += r.pontos; p.acertos++; p.tempoTotal += r.ms;
    } else {
      p.streak = 0;
      p.tempoTotal += r ? r.ms : G.limitMs;
    }
  }
  const ord = ordenados();
  ord.forEach((p, i) => { p.prevRank = p.rank || (i + 1); p.rank = i + 1; });
  G.ordem = ord;
  if (idx === 0) ord.forEach(p => { p.prevRank = G.players.size; }); // na 1ª rodada todos "sobem" de baixo
}

function revelar() {
  if (G.phase !== 'question') return;
  limparTimers();
  pontuar();
  G.phase = 'reveal';
  const pergunta = G.perguntas[G.idx];
  const contagem = pergunta.opcoes.map(() => 0);
  const acertaram = [];
  for (const p of G.players.values()) {
    const r = p.respostas[G.idx];
    if (r) { contagem[r.escolha]++; if (r.certo) acertaram.push({ ...publico(p), ms: r.ms }); }
  }
  acertaram.sort((a, b) => a.ms - b.ms);
  G.lastReveal = { idx: G.idx, total: G.perguntas.length, texto: pergunta.texto, opcoes: pergunta.opcoes, correta: pergunta.correta,
    contagem, respondidas: contagem.reduce((a, b) => a + b, 0), jogadores: G.players.size, maisRapidos: acertaram.slice(0, 3),
    acertos: acertaram.length, ultima: G.idx === G.perguntas.length - 1 };
  paraHosts('reveal', G.lastReveal);
  for (const p of G.players.values()) paraJogador(p, 'reveal', resultadoDoJogador(p));
  salvarResultados();
}

const MSG_CERTO = ['Mandou bem! 🎯', 'Kaizen na veia! 💪', 'Isso é melhoria contínua! 📈', 'Acertou em cheio! ✅', 'Zero desperdício nessa! ♻️'];
const MSG_ERRO = ['Errar faz parte do PDCA: agora é Agir! 🔄', 'Quase! A próxima é sua 💪', 'Opa! Bora para o próximo ciclo 🔁', 'Não foi dessa vez 😬'];
const MSG_SEM = ['O tempo voou... ⏱️', 'Cochilou? 😴 Fica ligado na próxima!'];

// quem está logo à frente e logo atrás, e a diferença de pontos
function vizinhos(p) {
  const ord = G.ordem && G.ordem.length === G.players.size ? G.ordem : ordenados();
  const i = ord.indexOf(p); if (i < 0) return {};
  const f = ord[i - 1], a = ord[i + 1];
  return { frente: f ? { nome: f.nome, avatar: f.avatar, diff: f.score - p.score } : null,
           atras: a ? { nome: a.nome, avatar: a.avatar, diff: p.score - a.score } : null };
}
function resultadoDoJogador(p) {
  const r = p.respostas[G.idx];
  const pergunta = G.perguntas[G.idx];
  const sub = p.prevRank - p.rank;
  let frasePos = '';
  if (G.idx > 0) {
    if (sub >= 3) frasePos = 'Subiu ' + sub + ' posições! 📈';
    else if (sub > 0) frasePos = 'Subiu ' + sub + (sub === 1 ? ' posição' : ' posições') + ' ⬆️';
    else if (sub < 0) frasePos = (arr => arr[(G.idx + p.nome.length) % arr.length])(['Caiu ' + (-sub) + (sub === -1 ? ' posição' : ' posições') + '. Bora recuperar! 💪', 'Perdeu ' + (-sub) + (sub === -1 ? ' posição' : ' posições') + ', mas o jogo ainda não acabou! 🔥', 'Escorregou ' + (-sub) + (sub === -1 ? ' posição' : ' posições') + '. Hora do Agir do PDCA! 🔁']);
    else frasePos = 'Manteve a posição';
  }
  if (p.rank <= 3) frasePos = (frasePos ? frasePos + ' · ' : '') + 'Você está no pódio! 🏆';
  return { idx: G.idx, total: G.perguntas.length, respondeu: !!r, certo: !!(r && r.certo), escolha: r ? r.escolha : null,
    correta: pergunta.correta, opcaoCorreta: pergunta.opcoes[pergunta.correta], ms: r ? r.ms : null, pontos: r ? r.pontos : 0, bonus: r ? (r.bonus || 0) : 0,
    score: p.score, rank: p.rank, prevRank: p.prevRank, jogadores: G.players.size, streak: p.streak,
    msg: !r ? sorteio(MSG_SEM) : r.certo ? sorteio(MSG_CERTO) : sorteio(MSG_ERRO), frasePos, ultima: G.idx === G.perguntas.length - 1, ...vizinhos(p) };
}

function rankingPayload() {
  const ord = ordenados();
  const top = ord.slice(0, 10).map(p => ({ ...publico(p), ms: p.respostas[G.idx] ? p.respostas[G.idx].ms : null,
    certo: !!(p.respostas[G.idx] && p.respostas[G.idx].certo), pontos: p.respostas[G.idx] ? p.respostas[G.idx].pontos : 0 }));
  // quem estava no top 10 e saiu (para animar a saída)
  const sairam = ord.filter(p => p.prevRank <= 10 && p.rank > 10).map(p => ({ ...publico(p), pontos: p.respostas[G.idx] ? p.respostas[G.idx].pontos : 0 }));
  let subiu = null;
  for (const p of ord) { const d = p.prevRank - p.rank; if (G.idx > 0 && d > 0 && (!subiu || d > subiu.d)) subiu = { ...publico(p), d }; }
  const rapido = G.lastReveal && G.lastReveal.maisRapidos && G.lastReveal.maisRapidos[0] || null;
  return { idx: G.idx, total: G.perguntas.length, top, sairam, subiu, rapido, ultima: G.idx === G.perguntas.length - 1, jogadores: G.players.size };
}
function top5Publico() { return ordenados().slice(0, 5).map(p => ({ id: p.id, nome: p.nome, avatar: p.avatar, score: p.score, rank: p.rank, prevRank: p.prevRank })); }
function mostrarRanking() {
  if (G.phase !== 'reveal') return;
  G.phase = 'ranking';
  paraHosts('ranking', rankingPayload());
  const top5 = top5Publico();
  for (const p of G.players.values()) paraJogador(p, 'ranking', { ...resultadoDoJogador(p), top5 });
}

// ---------------------------------------------------------------- rodadas e ranking geral (Quiz 1 + Quiz 2)
const chaveRodada = () => G.quizIds.join('+');
function proximaRodada() {
  const q = banco.quizzes.find(z => !G.rodadasFeitas.some(r => r.id === z.id));
  return q ? { id: q.id, nome: q.nome, n: q.perguntas.length, num: G.rodadasFeitas.length + 1 } : null;
}
function registrarRodada() {
  const id = chaveRodada(), r = { id, nome: G.quizNome, nPerg: G.perguntas.length };
  const i = G.rodadasFeitas.findIndex(x => x.id === id);
  if (i >= 0) G.rodadasFeitas[i] = r; else G.rodadasFeitas.push(r);   // rodada repetida: vale a última vez
  for (const p of G.players.values()) { p.rodadas = p.rodadas || {}; p.rodadas[id] = { score: p.score, acertos: p.acertos, tempoTotal: p.tempoTotal }; }
}
const rodadasVistas = () => G.geralSo ? G.rodadasFeitas.filter(r => r.id === G.geralSo) : G.rodadasFeitas;
const feitasPub = () => G.rodadasFeitas.map((r, i) => ({ id: r.id, nome: r.nome, num: i + 1 }));
function totalGeral(p) {
  let score = 0, acertos = 0, tempo = 0; const partes = [];
  for (const r of rodadasVistas()) {
    const x = (p.rodadas || {})[r.id];
    partes.push({ nome: r.nome, score: x ? x.score : 0, acertos: x ? x.acertos : 0, jogou: !!x });
    if (x) { score += x.score; acertos += x.acertos; tempo += x.tempoTotal; }
  }
  return { score, acertos, tempo, partes };
}
function ordemGeral() {
  return [...G.players.values()].map(p => ({ p, t: totalGeral(p) }))
    .sort((a, b) => b.t.score - a.t.score || b.t.acertos - a.t.acertos || a.t.tempo - b.t.tempo || a.p.joinedAt - b.p.joinedAt);
}
const nPergGeral = () => rodadasVistas().reduce((a, r) => a + r.nPerg, 0);
const soPub = () => { const i = G.rodadasFeitas.findIndex(r => r.id === G.geralSo); return i < 0 ? null : { id: G.geralSo, nome: G.rodadasFeitas[i].nome, num: i + 1 }; };
let cacheGeral = null; // a ordem só muda quando uma rodada termina
function ordemGeralCache() { if (!cacheGeral) cacheGeral = ordemGeral(); return cacheGeral; }
function geralPayload() {
  const o = ordemGeralCache(), n = nPergGeral();
  return { geral: true, so: soPub(), feitas: feitasPub(), rodadas: rodadasVistas().map(r => r.nome), nPerg: n, jogadores: o.length,
    top: o.slice(0, 10).map(({ p, t }) => ({ id: p.id, nome: p.nome, mat: p.mat, avatar: p.avatar, score: t.score, acertos: t.acertos, partes: t.partes })),
    media: o.length ? o.reduce((a, x) => a + x.t.acertos, 0) / o.length : 0, gabaritaram: o.filter(x => x.t.acertos === n).length };
}
function geralDoJogador(p) {
  let o = ordemGeralCache(), i = o.findIndex(x => x.p === p);
  if (i < 0) { cacheGeral = null; o = ordemGeralCache(); i = o.findIndex(x => x.p === p); if (i < 0) return null; }
  const t = o[i].t, f = o[i - 1], a = o[i + 1];
  return { geral: true, so: soPub(), rank: i + 1, total: o.length, score: t.score, acertos: t.acertos, nPerg: nPergGeral(), partes: t.partes,
    frente: f ? { nome: f.p.nome, avatar: f.p.avatar, diff: f.t.score - t.score } : null,
    atras: a ? { nome: a.p.nome, avatar: a.p.avatar, diff: t.score - a.t.score } : null };
}
function mostrarGeral(so) {
  if (!G.rodadasFeitas.length) return;
  limparTimers(); G.phase = 'geral'; cacheGeral = null;
  G.geralSo = so && G.rodadasFeitas.some(r => r.id === so) ? so : null;   // ranking de uma rodada ou o geral
  paraHosts('geral', geralPayload());
  for (const p of G.players.values()) paraJogador(p, 'geral', geralDoJogador(p));
  if (!G.geralSo) salvarGeral(); else persistir();
}
function finalDoJogador(p) {
  return { rank: p.rank, total: G.players.size, score: p.score, acertos: p.acertos, nPerg: G.perguntas.length, ...vizinhos(p),
    rodada: G.rodadasFeitas.findIndex(r => r.id === chaveRodada()) + 1, nRodadas: banco.quizzes.length, quizNome: G.quizNome, proxima: proximaRodada() };
}

function finalPayload() {
  const ord = ordenados();
  return { top: ord.slice(0, 6).map(publico), jogadores: G.players.size, nPerg: G.perguntas.length,
    rodada: G.rodadasFeitas.findIndex(r => r.id === chaveRodada()) + 1, nRodadas: banco.quizzes.length, proxima: proximaRodada(), feitas: feitasPub(),
    media: G.players.size ? ord.reduce((a, p) => a + p.acertos, 0) / G.players.size : 0,
    gabaritaram: ord.filter(p => p.acertos === G.perguntas.length).length };
}
function finalizar() {
  limparTimers();
  G.phase = 'final';
  G.ordem = ordenados(); G.ordem.forEach((p, i) => { p.rank = i + 1; });
  registrarRodada(); cacheGeral = null;
  paraHosts('final', finalPayload());
  for (const p of G.players.values()) paraJogador(p, 'final', finalDoJogador(p));
  salvarResultados();
}

function voltarAoLobby(limparTodos) {
  limparTimers();
  G.phase = 'lobby'; G.idx = -1; G.perguntas = []; G.quizNome = ''; G.lastReveal = null;
  G.geralSo = null; cacheGeral = null;
  if (limparTodos) { G.rodadasFeitas = []; }   // turma nova: ranking geral começa do zero
  for (const [id, p] of G.players) {
    if (limparTodos) { G.players.delete(id); paraJogador(p, 'kicked', {}); }
    else Object.assign(p, { score: 0, acertos: 0, tempoTotal: 0, streak: 0, rank: 0, prevRank: 0, respostas: {} });
  }
  for (const p of G.players.values()) paraJogador(p, 'state', estadoParaJogador(p));
  paraHosts('state', estadoParaHost());
}

// ---------------------------------------------------------------- resultados em arquivo
function csvCel(v) { const s = String(v ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function gerarCSV() {
  const cab = ['Posição', 'Nome', 'Matrícula', 'E-mail', 'Pontos', 'Acertos', 'Tempo total (s)'];
  G.perguntas.forEach((p, i) => cab.push('P' + (i + 1) + ' resposta', 'P' + (i + 1) + ' acertou', 'P' + (i + 1) + ' tempo (s)', 'P' + (i + 1) + ' pontos'));
  const linhas = [cab];
  ordenados().forEach((p, i) => {
    const l = [i + 1, p.nome, p.mat, p.email || '', p.score, p.acertos, (p.tempoTotal / 1000).toFixed(2).replace('.', ',')];
    G.perguntas.forEach((q, k) => {
      const r = p.respostas[k];
      if (k > G.idx) l.push('', '', '', '');
      else l.push(r ? q.opcoes[r.escolha] : '(sem resposta)', r && r.certo ? 'Sim' : 'Não', r ? (r.ms / 1000).toFixed(2).replace('.', ',') : '', r ? r.pontos : 0);
    });
    linhas.push(l);
  });
  return '﻿' + linhas.map(l => l.map(csvCel).join(';')).join('\r\n');
}
function gerarCSVGeral() { // a planilha do ranking geral sempre traz a soma de todas as rodadas
  const so = G.geralSo; G.geralSo = null;
  try { return csvGeralTodas(); } finally { G.geralSo = so; }
}
function csvGeralTodas() {
  const cab = ['Posição geral', 'Nome', 'Matrícula', 'E-mail'];
  G.rodadasFeitas.forEach(r => cab.push(r.nome + ' · pontos', r.nome + ' · acertos'));
  cab.push('TOTAL de pontos', 'Total de acertos (de ' + nPergGeral() + ')', 'Tempo total (s)');
  const linhas = [cab];
  ordemGeral().forEach(({ p, t }, i) => {
    const l = [i + 1, p.nome, p.mat, p.email || ''];
    t.partes.forEach(x => l.push(x.jogou ? x.score : '(não jogou)', x.jogou ? x.acertos : ''));
    l.push(t.score, t.acertos, (t.tempo / 1000).toFixed(2).replace('.', ','));
    linhas.push(l);
  });
  return '\ufeff' + linhas.map(l => l.map(csvCel).join(';')).join('\r\n');
}
function salvarGeral() {
  persistir();
  try {
    fs.mkdirSync(RES_DIR, { recursive: true });
    const d = new Date(), z = (n) => String(n).padStart(2, '0');
    fs.writeFileSync(path.join(RES_DIR, d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '_' + z(d.getHours()) + 'h' + z(d.getMinutes()) + '_RANKING-GERAL.csv'), gerarCSVGeral());
  } catch (e) { console.error('Não consegui salvar o ranking geral:', e.message); }
}
function nomeArquivo() {
  const d = G.startedAt || new Date(); const z = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '_' + z(d.getHours()) + 'h' + z(d.getMinutes()) + '_' + G.quizNome.replace(/[^\w]+/g, '-');
}
function salvarResultados() {
  persistir();
  try {
    fs.mkdirSync(RES_DIR, { recursive: true });
    fs.writeFileSync(path.join(RES_DIR, nomeArquivo() + '.csv'), gerarCSV());
  } catch (e) { console.error('Não consegui salvar resultados:', e.message); }
}

// ---------------------------------------------------------------- recuperação (se o computador/servidor reiniciar no meio do jogo)
const ESTADO = path.join(RES_DIR, '.estado.json');
let persistTimer = null;
function persistir() {
  if (persistTimer) return;
  persistTimer = setTimeout(() => {
    persistTimer = null;
    try {
      fs.mkdirSync(RES_DIR, { recursive: true });
      const players = [...G.players.values()].map(({ conns, ...p }) => p);
      fs.writeFileSync(ESTADO, JSON.stringify({ salvoEm: now(), phase: G.phase, quizIds: G.quizIds, idx: G.idx, gameId: G.gameId, startedAt: G.startedAt, rodadasFeitas: G.rodadasFeitas, geralSo: G.geralSo, players }));
    } catch (e) {}
  }, 400);
}
function recuperar() {
  try {
    const s = JSON.parse(fs.readFileSync(ESTADO, 'utf8'));
    if (now() - s.salvoEm > 12 * 3600 * 1000) return;
    for (const p of s.players) { p.conns = new Set(); p.rodadas = p.rodadas || {}; G.players.set(p.id, p); }
    G.rodadasFeitas = Array.isArray(s.rodadasFeitas) ? s.rodadasFeitas : [];
    G.geralSo = s.geralSo || null;
    const qs = banco.quizzes.filter(q => (s.quizIds || []).includes(q.id));
    if (qs.length && s.phase !== 'lobby') {
      G.quizIds = qs.map(q => q.id); G.quizNome = qs.map(q => q.nome).join(' + '); G.perguntas = qs.flatMap(q => q.perguntas);
      G.idx = s.idx; G.gameId = s.gameId; G.startedAt = s.startedAt ? new Date(s.startedAt) : new Date();
      if (s.phase === 'question') { // pergunta interrompida: será feita de novo
        for (const p of G.players.values()) delete p.respostas[G.idx];
        G.idx--;
      }
      G.phase = s.phase === 'final' ? 'final' : G.idx >= 0 ? 'ranking' : 'lobby';
      if (G.phase === 'lobby') { G.perguntas = []; G.quizNome = ''; }
      if (G.phase === 'ranking') G.lastReveal = null;
    }
    if (s.phase === 'geral' && G.rodadasFeitas.length) G.phase = 'geral';
    console.log('  Jogo anterior recuperado: ' + G.players.size + ' jogadores' + (G.phase !== 'lobby' ? ', ' + G.quizNome + ', pergunta ' + (G.idx + 1) : '') + '.');
    console.log('  (Para começar do zero, use "Início" > "Limpar jogadores" no telão.)');
  } catch (e) {}
}
recuperar();

// ---------------------------------------------------------------- rede
function urlsLocais() {
  const out = [];
  for (const [nome, lista] of Object.entries(os.networkInterfaces())) for (const a of lista || []) {
    if (a.family !== 'IPv4' && a.family !== 4) continue;
    if (a.internal) continue;
    const priv = /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address);
    const virtual = /vEthernet|VirtualBox|VMware|WSL|Hyper-V|docker|vbox|utun|bridge|Loopback/i.test(nome);
    out.push({ ip: a.address, nome, url: 'http://' + a.address + (PORT === 80 ? '' : ':' + PORT), score: (priv ? 2 : 0) + (virtual ? -3 : 0) + (/^192\.168\./.test(a.address) ? 1 : 0) });
  }
  out.sort((a, b) => b.score - a.score);
  return out;
}
function ehLocal(req) { const a = req.socket.remoteAddress || ''; return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1'; }
function hostAutorizado(req, url) { return ehLocal(req) || url.searchParams.get('chave') === HOST_KEY || req.headers['x-chave'] === HOST_KEY; }

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2' };
const cache = new Map();
function servirArquivo(res, arquivo) {
  const full = path.join(PUB, arquivo);
  if (!full.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(full, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Não encontrado'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
}
function json(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); }
function lerCorpo(req) {
  return new Promise((ok, falha) => { let b = ''; req.on('data', c => { b += c; if (b.length > 20000) { req.destroy(); falha(new Error('grande')); } });
    req.on('end', () => { try { ok(b ? JSON.parse(b) : {}); } catch (e) { falha(e); } }); req.on('error', falha); });
}
const limpa = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
function avatarValido(a) {
  const o = {}; if (!a || typeof a !== 'object') return { cor: 0, olhos: 0, boca: 0, chapeu: 1, extra: 0 };
  for (const k of ['cor', 'forma', 'olhos', 'boca', 'chapeu', 'roupa', 'extra']) o[k] = Math.max(0, Math.min(20, parseInt(a[k], 10) || 0));
  return o;
}
function jogadorDaReq(body) { const p = G.players.get(body.id); return p && p.token === body.token ? p : null; }

function qrSVG(texto) {
  const qr = qrcode(0, 'M'); qr.addData(texto); qr.make();
  const n = qr.getModuleCount(), m = 2; let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 2 * m) + ' ' + (n + 2 * m) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#111"/></svg>';
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const rota = url.pathname;
  try {
    if (req.method === 'GET') {
      if (rota === '/' || rota === '/jogar') return servirArquivo(res, 'play.html');
      if (rota === '/telao' || rota === '/host') return servirArquivo(res, 'host.html');
      if (rota === '/telao2') { // segundo telão: só espelha a tela, pede a senha do controle
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Segundo telão</title>' +
          '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#111;color:#fff;font:18px system-ui">' +
          '<form onsubmit="location.href=\'/telao?espelho=1&chave=\'+encodeURIComponent(s.value);return false" style="display:grid;gap:12px;text-align:center">' +
          '<b style="font-size:24px">Segundo telão</b><span style="opacity:.75">Mostra a mesma tela do telão principal.<br>Digite a senha do controle:</span>' +
          '<input id="s" inputmode="numeric" autofocus style="font-size:24px;padding:10px;border-radius:10px;border:0;text-align:center">' +
          '<button style="font-size:20px;padding:12px;border:0;border-radius:10px;background:#F26522;color:#fff;font-weight:700">Abrir</button></form></body>');
      }
      if (rota === '/controle') return servirArquivo(res, 'controle.html');
      if (rota === '/time') return json(res, 200, { t: now() });
      if (rota === '/favicon.ico') { res.writeHead(204); return res.end(); }
      if (rota === '/qr.svg') { res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store' }); return res.end(qrSVG(url.searchParams.get('u') || '')); }
      if (rota === '/resultados.csv') {
        if (!hostAutorizado(req, url)) return json(res, 403, { erro: 'Somente no computador do telão' });
        const geral = G.phase === 'geral' || url.searchParams.get('geral') === '1';
        res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="' + (geral ? 'RANKING-GERAL' : nomeArquivo()) + '.csv"' });
        return res.end(geral ? gerarCSVGeral() : gerarCSV());
      }
      if (rota === '/events') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no' });
        res.socket.setNoDelay(true); res.socket.setKeepAlive(true);
        res.write('retry: 1500\n\n');
        if (url.searchParams.get('role') === 'host') {
          if (!hostAutorizado(req, url)) { sse(res, 'negado', {}); return res.end(); }
          if (url.searchParams.get('ctl')) { res._ctl = true; }
          hosts.add(res); sse(res, 'state', estadoParaHost());
          if (res._ctl) avisarControles();
          req.on('close', () => { hosts.delete(res); if (res._ctl) avisarControles(); });
          return;
        }
        const p = G.players.get(url.searchParams.get('id'));
        if (!p || p.token !== url.searchParams.get('token')) { sse(res, 'kicked', {}); return res.end(); }
        p.conns.add(res); sse(res, 'state', estadoParaJogador(p)); avisarLobby();
        if (G.phase === 'question') paraHosts('answered', contarRespostas());
        req.on('close', () => { p.conns.delete(res); avisarLobby(); });
        return;
      }
      if (/^\/[\w.-]+\.(js|css|svg|png|ico|woff2)$/.test(rota)) return servirArquivo(res, rota.slice(1));
      res.writeHead(302, { Location: '/' }); return res.end();
    }

    if (req.method === 'POST') {
      const body = await lerCorpo(req);
      if (rota === '/api/join') {
        const nome = limpa(body.nome, 24), mat = limpa(body.mat, 20), email = limpa(body.email, 80).toLowerCase();
        if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(res, 400, { erro: 'E-mail inválido' });
        if (nome.length < 2) return json(res, 400, { erro: 'Digite seu nome' });
        if (!mat) return json(res, 400, { erro: 'Digite sua matrícula' });
        let p = jogadorDaReq(body);
        if (!p) { // mesma matrícula volta para o mesmo jogador (trocou de aparelho / limpou o navegador)
          for (const x of G.players.values()) if (x.mat && x.mat.replace(/^0+/, '').toLowerCase() === mat.replace(/^0+/, '').toLowerCase()) p = x;
        }
        if (!p) { p = novoJogador({ nome, mat, email, avatar: avatarValido(body.avatar) }); G.players.set(p.id, p); if (G.phase !== 'lobby' && G.phase !== 'final') p.rank = p.prevRank = G.players.size; }
        else { p.nome = nome; p.mat = mat; p.email = email; p.avatar = avatarValido(body.avatar); }
        avisarLobby(); persistir();
        return json(res, 200, { id: p.id, token: p.token });
      }
      if (rota === '/api/avatar') {
        const p = jogadorDaReq(body); if (!p) return json(res, 401, { erro: 'sessão' });
        p.avatar = avatarValido(body.avatar); avisarLobby(); persistir(); return json(res, 200, { ok: true });
      }
      if (rota === '/api/answer') {
        const p = jogadorDaReq(body); if (!p) return json(res, 401, { erro: 'sessão' });
        return json(res, 200, responder(p, body.idx, body.escolha, body.ms));
      }
      if (rota === '/api/me') {
        const p = jogadorDaReq(body); if (!p) return json(res, 401, { erro: 'sessão' });
        return json(res, 200, estadoParaJogador(p));
      }
      if (rota.startsWith('/api/host/')) {
        if (!hostAutorizado(req, url)) return json(res, 403, { erro: 'Somente no computador do telão' });
        const acao = rota.slice(10);
        // Com vários controles, um toque atrasado (feito vendo uma fase que já passou) é ignorado,
        // para dois toques quase juntos em "Próxima" não pularem uma pergunta.
        if (body.de && (body.de !== G.phase || (body.idx != null && body.idx !== G.idx)))
          return json(res, 200, { ok: true, ignorado: true });
        if (acao === 'start') iniciarJogo(Array.isArray(body.quizzes) ? body.quizzes : [body.quizzes]);
        else if (acao === 'next') { if (G.phase === 'reveal') mostrarRanking(); else if (G.phase === 'ranking') proximaPergunta(); }
        else if (acao === 'skip') { if (G.phase === 'question') revelar(); }
        else if (acao === 'ranking') mostrarRanking();
        else if (acao === 'final') { if (G.phase === 'reveal' || G.phase === 'ranking') finalizar(); }
        else if (acao === 'geral') { if (G.phase === 'final' || G.phase === 'lobby' || G.phase === 'geral') mostrarGeral(body.rodada); }
        else if (acao === 'lobby') voltarAoLobby(!!body.limpar);
        else if (acao === 'kick') { const p = G.players.get(body.id); if (p) { G.players.delete(p.id); paraJogador(p, 'kicked', {}); for (const r of p.conns) r.end(); avisarLobby(); } }
        else if (acao === 'reload') { carregarPerguntas(); paraHosts('state', estadoParaHost()); }
        else return json(res, 404, { erro: 'ação?' });
        persistir();
        return json(res, 200, { ok: true });
      }
    }
    json(res, 404, { erro: 'não encontrado' });
  } catch (e) {
    console.error(e);
    json(res, 500, { erro: e.message });
  }
});
server.keepAliveTimeout = 65000;
server.headersTimeout = 70000;
server.maxConnections = 2000;
server.requestTimeout = 0;

const portaArg = process.argv.slice(2).find(a => /^\d+$/.test(a));
let PORT = parseInt(portaArg || process.env.PORT || '80', 10);
const tentativas = portaArg ? [PORT] : [80, 8080, 3000];
function ouvir(i) {
  PORT = tentativas[i];
  server.once('error', (e) => {
    if ((e.code === 'EADDRINUSE' || e.code === 'EACCES') && i + 1 < tentativas.length) return ouvir(i + 1);
    console.error('\nNão foi possível abrir a porta ' + PORT + ': ' + e.message); process.exit(1);
  });
  server.listen(PORT, '0.0.0.0', () => {
    const u = urlsLocais();
    const p = PORT === 80 ? '' : ':' + PORT;
    console.log('\n==============================================================');
    console.log('  QUIZ KAIZEN está no ar!  (' + banco.titulo + ')');
    console.log('==============================================================');
    console.log('  TELÃO (abra neste computador):  http://localhost' + p + '/telao');
    console.log('  CELULARES entram em:            ' + (u[0] ? u[0].url : '(sem rede! conecte o Wi-Fi/cabo do roteador)'));
    for (const x of u.slice(1)) console.log('                                   ' + x.url + '   (' + x.nome + ')');
    console.log('  CONTROLE (só a apresentadora): abra ' + (u[0] ? u[0].url : '') + '/controle  ·  senha: ' + HOST_KEY);
    console.log('  Telão em outro computador: ' + (u[0] ? u[0].url : '') + '/telao?chave=' + HOST_KEY);
    console.log('  Resultados são salvos em: ' + RES_DIR);
    console.log('  Para encerrar: feche esta janela (ou Ctrl+C).');
    console.log('==============================================================\n');
    if (process.argv.includes('--abrir')) {
      const alvo = 'http://localhost' + p + '/telao';
      const cmd = process.platform === 'win32' ? 'start "" "' + alvo + '"' : process.platform === 'darwin' ? 'open "' + alvo + '"' : 'xdg-open "' + alvo + '"';
      require('child_process').exec(cmd, () => {});
    }
  });
}
ouvir(0);

    self.__chaveControle = HOST_KEY;
  })(m => MODS[m], proc, '/app');

  class ES {
    constructor(url) {
      this.url = url; this.L = {}; this.readyState = 0; this.onopen = null; this.onerror = null; this.buf = ''; this.d = lat();
      this.req = mkReq('GET', url);
      const self_ = this;
      const res = { writeHead() { return res; }, socket: this.req.socket, write(c) { self_._feed(c); return true; }, end(c) { if (c) self_._feed(c); } };
      setTimeout(() => { if (this.readyState === 2) return; this.readyState = 1; if (this.onopen) this.onopen({}); handler(this.req, res); }, this.d);
    }
    _feed(c) {
      this.buf += c; let i;
      while ((i = this.buf.indexOf('\n\n')) >= 0) {
        const b = this.buf.slice(0, i); this.buf = this.buf.slice(i + 2);
        const ev = (b.match(/^event: (.*)$/m) || [])[1], d = (b.match(/^data: (.*)$/m) || [])[1];
        if (ev) setTimeout(() => { if (this.readyState !== 2) (this.L[ev] || []).forEach(f => f({ data: d })); }, this.d);
      }
    }
    addEventListener(e, f) { (this.L[e] = this.L[e] || []).push(f); }
    close() { if (this.readyState === 2) return; this.readyState = 2; this.req._emit('close'); }
  }
  function dfetch(url, o) {
    o = o || {};
    return new Promise(ok => {
      const req = mkReq((o.method || 'GET').toUpperCase(), String(url));
      let st = 200, b = '';
      const r = { socket: req.socket, writeHead(c) { st = c; return r; }, write(c) { b += c; return true; },
        end(c) { if (c) b += c; setTimeout(() => ok({ ok: st < 400, status: st, json: async () => JSON.parse(b), text: async () => b }), lat()); } };
      setTimeout(() => { handler(req, r); setTimeout(() => { if (o.body) req._emit('data', o.body); req._emit('end'); }, 0); }, lat());
    });
  }
  function qr(texto) {
    const q = self.qrcode(0, 'M'); q.addData(texto); q.make();
    const n = q.getModuleCount(), m = 2; let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 2 * m) + ' ' + (n + 2 * m) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#111"/></svg>';
  }

  // ---------- jogadores simulados ----------
  const CORRETA = {};
  for (const z of JSON.parse(PERG_TXT).quizzes) for (const p of z.perguntas) CORRETA[p.texto] = p.correta;
  const NOMES = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elaine', 'Felipe', 'Gabriela', 'Hugo', 'Isabela', 'João', 'Karina', 'Lucas', 'Marina', 'Nathan', 'Olívia', 'Paulo', 'Rafael', 'Sabrina', 'Tiago', 'Vitor', 'Wesley', 'Yasmin', 'Beatriz', 'Caio', 'Daniela', 'Eduardo', 'Fernanda', 'Gustavo', 'Helena', 'Igor'];
  const SOB = 'SAPMRLCOFBDGTV';
  let criados = 0, ativos = 0;
  async function bot() {
    const i = criados++;
    const nome = NOMES[i % NOMES.length] + ' ' + SOB[Math.floor(i / NOMES.length) % SOB.length] + '.';
    const r = await (await dfetch('/api/join', { method: 'POST', body: JSON.stringify({ nome, mat: String(30100 + i), avatar: self.Avatar.aleatorio() }) })).json();
    botIds.add(r.id); ativos++; Demo.onBots(ativos);
    const es = new ES('/events?id=' + r.id + '&token=' + r.token);
    const hab = Math.random();
    let ultimo = -1;
    const agenda = (d) => {
      if (!d || d.idx === ultimo) return; ultimo = d.idx;
      const c = CORRETA[d.texto], n = d.opcoes.length;
      const esc = Math.random() < 0.4 + hab * 0.5 ? c : (c + 1 + Math.floor(Math.random() * (n - 1))) % n;
      if (Math.random() < 0.04) return; // alguns se distraem
      const espera = Math.max(0, d.openAt - Date.now()) + 300 + Math.random() * (1500 + (1 - hab) * 9000);
      setTimeout(() => dfetch('/api/answer', { method: 'POST', body: JSON.stringify({ id: r.id, token: r.token, idx: d.idx, escolha: esc, ms: Date.now() - d.openAt }) }), espera);
    };
    es.addEventListener('question', e => { const d = JSON.parse(e.data); if (!d.jaRespondeu) agenda(d); });
    es.addEventListener('state', e => { const s = JSON.parse(e.data); if (s.phase === 'question' && !s.jaRespondeu) agenda(s.q); });
    es.addEventListener('kicked', () => { es.close(); ativos--; Demo.onBots(ativos); });
  }
  // ---------- telão automático (para jogar só pelo celular) ----------
  const botIds = new Set();
  function controleAuto() {
    const h = new ES('/events?role=host');
    let fase = 'lobby', marca = 0, timer = null, prox = null;
    const depois = (ms, f) => { clearTimeout(timer); const m = ++marca; timer = setTimeout(() => { if (m === marca && Demo.auto) f(); }, ms); };
    const acao = (n, b) => dfetch('/api/host/' + n, { method: 'POST', body: JSON.stringify(b || {}) });
    const humano = (lista) => (lista || []).some(p => p.online && !botIds.has(p.id));
    const lobby = (s) => { fase = 'lobby'; if (humano(s.players)) depois(4500, () => { if (fase === 'lobby') acao('start', { quizzes: [(prox || { id: 'quiz1' }).id] }); }); };
    h.addEventListener('state', e => { const s = JSON.parse(e.data); fase = s.phase; prox = s.proxima; if (s.phase === 'lobby') lobby(s); else if (s.phase === 'reveal') depois(5000, () => acao('next')); else if (s.phase === 'ranking') depois(8000, () => acao(s.ranking && s.ranking.ultima ? 'final' : 'next')); });
    h.addEventListener('players', e => { if (fase === 'lobby') lobby(JSON.parse(e.data)); });
    h.addEventListener('question', () => { fase = 'question'; ++marca; });
    h.addEventListener('reveal', () => { fase = 'reveal'; depois(5500, () => acao('next')); });
    h.addEventListener('ranking', e => { fase = 'ranking'; const d = JSON.parse(e.data); depois(8500, () => acao(d.ultima ? 'final' : 'next')); });
    h.addEventListener('final', e => { fase = 'final'; const f = JSON.parse(e.data); depois(9000, () => { if (fase === 'final') acao(f.proxima ? 'start' : 'geral', f.proxima ? { quizzes: [f.proxima.id] } : {}); }); });
    h.addEventListener('geral', () => { fase = 'geral'; ++marca; });
  }
  const Demo = self.Demo = {
    fetch: dfetch, ES, qr, auto: true, mkReq, handle: (req, res) => handler(req, res),
    nBots: () => ativos,
    onBots() {},
    mostrarCSV() {},
    bots(n, em) { n = Math.max(0, Math.min(n, 115 - ativos)); for (let k = 0; k < n; k++) setTimeout(bot, em ? Math.random() * em : k * 25); },
    async csv() { const t = await (await dfetch('/resultados.csv')).text(); Demo.mostrarCSV(t.replace(/^﻿/, '')); },
  };
  setTimeout(controleAuto, 300);
})();
