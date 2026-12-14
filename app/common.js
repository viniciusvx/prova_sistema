// Relógio sincronizado com o servidor: todos os aparelhos liberam as opções no MESMO instante.
(function (g) {
  let offset = 0, melhorRtt = Infinity, amostras = 0;
  async function amostra() {
    const t0 = performance.now(), d0 = Date.now();
    const r = await fetch('/time?_=' + Math.random(), { cache: 'no-store' });
    const { t } = await r.json();
    const rtt = performance.now() - t0;
    const est = t + rtt / 2 - (d0 + rtt);           // servidor - local
    amostras++;
    if (rtt <= melhorRtt * 1.2 || amostras < 3) { // fica com as amostras de menor atraso
      if (rtt < melhorRtt) melhorRtt = rtt;
      offset = amostras === 1 ? est : offset * 0.5 + est * 0.5;
    }
    return rtt;
  }
  async function sincronizar(n) {
    melhorRtt = Infinity; amostras = 0;
    for (let i = 0; i < (n || 6); i++) { try { await amostra(); } catch (e) {} await new Promise(r => setTimeout(r, 60)); }
  }
  const agora = () => Date.now() + offset;
  setInterval(() => { sincronizar(4); }, 30000);

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const seg = (ms) => (ms / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + 's';
  const FORMAS = ['▲', '◆', '●', '■'];
  const CORES_OP = ['#E21B3C', '#1368CE', '#D89E00', '#26890C'];
  const formaSVG = (i) => [
    '<svg viewBox="0 0 24 24"><path d="M12 3l10 18H2z" fill="#fff"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 2l10 10-10 10L2 12z" fill="#fff"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#fff"/></svg>',
    '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" fill="#fff"/></svg>'][i];
  g.Q = { sincronizar, agora, esc, seg, FORMAS, CORES_OP, formaSVG, get offset() { return offset; }, get rtt() { return melhorRtt; } };
})(window);
