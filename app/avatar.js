// Bonequinho "Kaizinho" personalizável (SVG). Usado no celular e no telão.
(function (g) {
  const CORES = ['#F26522', '#E5383B', '#F15BB5', '#8B5CF6', '#3A86FF', '#00BBF9', '#2DC653', '#A3E635', '#FFD000', '#A0673C', '#4B5563', '#E9ECEF'];
  const NOMES = {
    cor: ['Laranja', 'Vermelho', 'Rosa', 'Roxo', 'Azul', 'Ciano', 'Verde', 'Lima', 'Amarelo', 'Marrom', 'Grafite', 'Branco'],
    forma: ['Gota', 'Bolinha', 'Orelhinhas'],
    olhos: ['Fofo', 'Feliz', 'Determinado', 'Piscando', 'Estrelas', 'Sonolento', 'Apaixonado'],
    boca: ['Sorriso', 'Gargalhada', 'Língua', 'Surpreso', 'De lado', 'Dentinhos', 'Gatinho'],
    chapeu: ['Nenhum', 'Capacete mina', 'Capacete branco', 'Boné', 'Coroa', 'Gorro de Natal', 'Cartola', 'Fone', 'Festa', 'Topete', 'Laço'],
    roupa: ['Nenhuma', 'Colete EPI', 'Uniforme', 'Terno', 'Jaleco', 'Cachecol'],
    extra: ['Nenhum', 'Óculos', 'Óculos escuros', 'Óculos de segurança', 'Bigode', 'Sardas', 'Curativo'],
  };
  const K = '#1a1a1a';
  function tom(hex, f) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    const t = f < 0 ? 0 : 255, p = Math.abs(f);
    r = Math.round((t - r) * p + r); gg = Math.round((t - gg) * p + gg); b = Math.round((t - b) * p + b);
    return '#' + ((1 << 24) + (r << 16) + (gg << 8) + b).toString(16).slice(1);
  }
  // ---- definições compartilhadas (uma vez por página, nunca escondidas) ----
  const FORMAS = [
    '<rect x="22" y="34" width="76" height="86" rx="38"/>',
    '<ellipse cx="60" cy="80" rx="43" ry="42"/>',
    '<rect x="22" y="36" width="76" height="84" rx="34"/>',
  ];
  function garantirDefs() {
    if (typeof document === 'undefined' || document.getElementById('kz-defs')) return;
    let defs = '';
    CORES.forEach((c, i) => {
      defs += '<radialGradient id="kz-c' + i + '" cx=".34" cy=".26" r=".9"><stop offset="0" stop-color="' + tom(c, .42) + '"/><stop offset=".5" stop-color="' + c + '"/><stop offset="1" stop-color="' + tom(c, -.28) + '"/></radialGradient>';
    });
    FORMAS.forEach((f, i) => { defs += '<clipPath id="kz-f' + i + '" clipPathUnits="userSpaceOnUse">' + f + '</clipPath>'; });
    defs += '<linearGradient id="kz-ouro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE680"/><stop offset="1" stop-color="#E3A400"/></linearGradient>';
    defs += '<linearGradient id="kz-amar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE14D"/><stop offset="1" stop-color="#F2B100"/></linearGradient>';
    defs += '<linearGradient id="kz-vidro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#9AD8FF" stop-opacity=".35"/></linearGradient>';
    const d = document.createElement('div');
    d.id = 'kz-defs'; d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    d.innerHTML = '<svg width="0" height="0"><defs>' + defs + '</defs></svg>';
    const st = document.createElement('style');
    st.textContent = '.kz-olhos{transform-box:fill-box;transform-origin:center;animation:kzPisca 5.2s infinite}' +
      '@keyframes kzPisca{0%,45%,49%,100%{transform:scaleY(1)}47%{transform:scaleY(.08)}}' +
      '.kz-bd{transform-box:fill-box;transform-origin:10% 10%}.acena .kz-bd{animation:kzAcena .5s ease-in-out infinite alternate}' +
      '@keyframes kzAcena{from{transform:rotate(0)}to{transform:rotate(-55deg)}}' +
      '@media (prefers-reduced-motion:reduce){.kz-olhos,.kz-bd{animation:none!important}}';
    (document.body || document.documentElement).appendChild(d);
    document.head.appendChild(st);
  }

  const olho = (x, y) => '<ellipse cx="' + x + '" cy="' + y + '" rx="9.5" ry="11" fill="#fff" stroke="' + K + '" stroke-width="2.2"/><circle cx="' + (x + 1) + '" cy="' + (y + 2) + '" r="6.4" fill="' + K + '"/><circle cx="' + (x + 3.4) + '" cy="' + (y - 1.6) + '" r="2.6" fill="#fff"/><circle cx="' + (x - 1.6) + '" cy="' + (y + 5) + '" r="1.3" fill="#fff"/>';
  function estrela(x, y, r, c) {
    let d = ''; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); }
    return '<path d="' + d + 'Z" fill="' + c + '" stroke="' + K + '" stroke-width="1.8" stroke-linejoin="round"/>';
  }
  const coracao = (x, y) => '<path d="M' + x + ' ' + (y + 8) + 'c-9-6-11-10-11-14a5.5 5.5 0 0 1 11-2a5.5 5.5 0 0 1 11 2c0 4-2 8-11 14z" fill="#FF3D7F" stroke="' + K + '" stroke-width="1.8"/><circle cx="' + (x - 5) + '" cy="' + (y - 5) + '" r="1.8" fill="#fff"/>';
  const OLHOS = [
    () => olho(47, 70) + olho(73, 70),
    () => '<path d="M38 73q9-11 18 0M64 73q9-11 18 0" stroke="' + K + '" stroke-width="4" fill="none" stroke-linecap="round"/>',
    () => olho(47, 71) + olho(73, 71) + '<path d="M36 57l18 6M84 57l-18 6" stroke="' + K + '" stroke-width="4.5" stroke-linecap="round"/>',
    () => olho(47, 70) + '<path d="M64 71q9 7 18 0" stroke="' + K + '" stroke-width="4" fill="none" stroke-linecap="round"/>',
    () => estrela(47, 70, 10.5, '#FFD23F') + estrela(73, 70, 10.5, '#FFD23F'),
    () => '<path d="M37.5 69a9.5 9.5 0 0 0 19 0z" fill="#fff" stroke="' + K + '" stroke-width="2.2"/><path d="M63.5 69a9.5 9.5 0 0 0 19 0z" fill="#fff" stroke="' + K + '" stroke-width="2.2"/><circle cx="47" cy="73" r="3.8" fill="' + K + '"/><circle cx="73" cy="73" r="3.8" fill="' + K + '"/><path d="M36 69h22M62 69h22" stroke="' + K + '" stroke-width="3.4" stroke-linecap="round"/>',
    () => coracao(47, 68) + coracao(73, 68),
  ];
  const BOCAS = [
    () => '<path d="M50 87q10 10 20 0" stroke="' + K + '" stroke-width="3.6" fill="none" stroke-linecap="round"/>',
    () => '<path d="M46 84h28q-1 16-14 16t-14-16z" fill="#4A0E14" stroke="' + K + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M52 95q8-6 16 0q-3 5-8 5t-8-5z" fill="#FF6B81"/>',
    () => '<path d="M49 86q11 9 22 0" stroke="' + K + '" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M56 90h9v6a4.5 4.5 0 0 1-9 0z" fill="#FF6B81" stroke="' + K + '" stroke-width="2"/>',
    () => '<ellipse cx="60" cy="90" rx="5.5" ry="7" fill="#4A0E14" stroke="' + K + '" stroke-width="2"/>',
    () => '<path d="M51 90q10 5 20-5" stroke="' + K + '" stroke-width="3.6" fill="none" stroke-linecap="round"/>',
    () => '<path d="M47 85q13 14 26 0z" fill="#4A0E14" stroke="' + K + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M55 85.5h10v4.5h-10z" fill="#fff"/><path d="M60 85.5v4.5" stroke="' + K + '" stroke-width="1"/>',
    () => '<path d="M49 86q5.5 6 11 0q5.5 6 11 0" stroke="' + K + '" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  ];
  // roupas: desenhadas dentro do formato do corpo (clip)
  const ROUPAS = [
    () => '',
    (c) => '<rect x="0" y="98" width="120" height="40" fill="#FF7A00"/><rect x="0" y="106" width="120" height="4.5" fill="#E8EDF2"/><rect x="0" y="115" width="120" height="4.5" fill="#E8EDF2"/><rect x="56" y="98" width="8" height="40" fill="' + c + '"/><path d="M56 98v40M64 98v40" stroke="' + K + '" stroke-width="1.6"/>',
    () => '<rect x="0" y="99" width="120" height="40" fill="#F26522"/><path d="M45 99l15 10 15-10" fill="#fff" stroke="' + K + '" stroke-width="1.8" stroke-linejoin="round"/><circle cx="60" cy="114" r="1.8" fill="' + K + '"/><circle cx="60" cy="120" r="1.8" fill="' + K + '"/><rect x="68" y="111" width="10" height="7" rx="1.5" fill="#111" opacity=".25"/>',
    () => '<rect x="0" y="99" width="120" height="40" fill="#27272A"/><path d="M49 99l11 20 11-20z" fill="#fff"/><path d="M57.5 102h5l2 11-4.5 5-4.5-5z" fill="#D7261E" stroke="' + K + '" stroke-width="1.2"/>',
    () => '<rect x="0" y="99" width="120" height="40" fill="#F4F4F5"/><path d="M50 99l10 18 10-18" fill="none" stroke="#A1A1AA" stroke-width="2"/><path d="M60 117v20" stroke="#A1A1AA" stroke-width="1.6"/><rect x="70" y="112" width="11" height="9" rx="1.5" fill="none" stroke="#A1A1AA" stroke-width="1.6"/><path d="M73 112v-4" stroke="#2F7BF5" stroke-width="2"/>',
    () => '',
  ];
  const CACHECOL = '<path d="M24 95q36 11 72 0v9q-36 11-72 0z" fill="#D7261E" stroke="' + K + '" stroke-width="2"/><path d="M36 99.5v8M48 102v8M60 102.5v8M72 102v8M84 99.5v8" stroke="#fff" stroke-width="2.4" opacity=".8"/><path d="M70 104l5 19 9-2-5-18z" fill="#D7261E" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><path d="M73 120l11-2" stroke="#fff" stroke-width="2.4"/>';
  const CHAPEUS = [
    () => '',
    () => '<path d="M25 46q0-35 35-35t35 35z" fill="url(#kz-amar)" stroke="' + K + '" stroke-width="2.6"/><path d="M60 12v33" stroke="#D99A00" stroke-width="4"/><path d="M16 45h88q4 0 4 4.5t-4 4.5H16q-4 0-4-4.5t4-4.5z" fill="#F2B100" stroke="' + K + '" stroke-width="2.6"/><rect x="49" y="19" width="22" height="14" rx="4" fill="#3F3F46" stroke="' + K + '" stroke-width="2"/><circle cx="60" cy="26" r="5" fill="#FFF7B0" stroke="#FFE14D" stroke-width="1.5"/>',
    () => '<path d="M25 46q0-35 35-35t35 35z" fill="#F8FAFC" stroke="' + K + '" stroke-width="2.6"/><path d="M60 12v33M44 15q-4 14-3 30M76 15q4 14 3 30" stroke="#D4D4D8" stroke-width="3"/><path d="M16 45h88q4 0 4 4.5t-4 4.5H16q-4 0-4-4.5t4-4.5z" fill="#E4E4E7" stroke="' + K + '" stroke-width="2.6"/><rect x="64" y="30" width="10" height="7" rx="2" fill="#F26522"/>',
    () => '<path d="M27 47q0-30 33-30t33 30z" fill="#F26522" stroke="' + K + '" stroke-width="2.6"/><path d="M60 17v30" stroke="#C2410C" stroke-width="2.4"/><path d="M62 44q30-5 44 4q-16 8-44 3z" fill="#C2410C" stroke="' + K + '" stroke-width="2.4" stroke-linejoin="round"/><circle cx="60" cy="17.5" r="4" fill="#C2410C" stroke="' + K + '" stroke-width="2"/>',
    () => '<path d="M33 44l-4-26 15 12 16-20 16 20 15-12-4 26z" fill="url(#kz-ouro)" stroke="' + K + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M33 44h54" stroke="#B8860B" stroke-width="3"/><circle cx="60" cy="33" r="4" fill="#E5383B" stroke="' + K + '" stroke-width="1.6"/><circle cx="44" cy="37" r="3" fill="#3A86FF" stroke="' + K + '" stroke-width="1.4"/><circle cx="76" cy="37" r="3" fill="#2DC653" stroke="' + K + '" stroke-width="1.4"/><circle cx="29" cy="17" r="2.6" fill="#FFE680" stroke="' + K + '" stroke-width="1.4"/><circle cx="91" cy="17" r="2.6" fill="#FFE680" stroke="' + K + '" stroke-width="1.4"/><circle cx="60" cy="9" r="3" fill="#FFE680" stroke="' + K + '" stroke-width="1.4"/>',
    () => '<path d="M28 44q4-34 36-32q22 2 30 26l6 6q-10-3-14-12q-8-6-24-6q-24 0-34 18z" fill="#E5383B" stroke="' + K + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M84 29q12 2 16 15" fill="none" stroke="#E5383B" stroke-width="7" stroke-linecap="round"/><circle cx="101" cy="46" r="7" fill="#fff" stroke="' + K + '" stroke-width="2.2"/><rect x="22" y="39" width="76" height="12" rx="6" fill="#fff" stroke="' + K + '" stroke-width="2.2"/>',
    () => '<rect x="38" y="0" width="44" height="40" rx="3" fill="#1F1F23" stroke="' + K + '" stroke-width="2"/><rect x="38" y="28" width="44" height="8" fill="#F26522"/><rect x="20" y="37" width="80" height="9" rx="4.5" fill="#1F1F23" stroke="' + K + '" stroke-width="2"/><path d="M44 4v22" stroke="#fff" stroke-width="2" opacity=".25"/>',
    () => '<path d="M23 66q0-46 37-46t37 46" stroke="#27272A" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M23 66q0-46 37-46t37 46" stroke="#52525B" stroke-width="2.4" fill="none"/><rect x="11" y="57" width="16" height="26" rx="7" fill="#F26522" stroke="' + K + '" stroke-width="2.4"/><rect x="93" y="57" width="16" height="26" rx="7" fill="#F26522" stroke="' + K + '" stroke-width="2.4"/>',
    () => '<path d="M43 40l17-38 17 38z" fill="#8B5CF6" stroke="' + K + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M47.5 30h25M52 20h16" stroke="#FFD23F" stroke-width="3.4"/><circle cx="60" cy="3" r="5" fill="#FFD23F" stroke="' + K + '" stroke-width="2"/><circle cx="52" cy="36" r="1.8" fill="#00BBF9"/><circle cx="66" cy="25" r="1.8" fill="#F15BB5"/>',
    (c) => '<path d="M32 46q-4-26 22-32q-6 10 4 12q4-14 20-12q-8 8 2 14q12 0 10 18z" fill="' + tom(c, -.55) + '" stroke="' + K + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M46 26q6-6 12-4" stroke="#fff" stroke-width="2" opacity=".35" fill="none" stroke-linecap="round"/>',
    () => '<path d="M60 36l-17-11v22zM60 36l17-11v22z" fill="#F15BB5" stroke="' + K + '" stroke-width="2.4" stroke-linejoin="round"/><circle cx="60" cy="36" r="5" fill="#D6268F" stroke="' + K + '" stroke-width="2.2"/>',
  ];
  const EXTRAS = [
    () => '',
    () => '<circle cx="47" cy="70" r="12.5" fill="rgba(255,255,255,.2)" stroke="' + K + '" stroke-width="3"/><circle cx="73" cy="70" r="12.5" fill="rgba(255,255,255,.2)" stroke="' + K + '" stroke-width="3"/><path d="M59.5 69h1M34.5 67l-10-3M85.5 67l10-3" stroke="' + K + '" stroke-width="3" stroke-linecap="round"/>',
    () => '<path d="M33 62h54v5q-1 13-13 13q-10 0-12.5-10h-3q-2.5 10-12.5 10q-12 0-13-13z" fill="#111"/><path d="M38 66l6 0M64 66l6 0" stroke="#fff" stroke-width="2.4" opacity=".55" stroke-linecap="round"/><path d="M33 63l-10-4M87 63l10-4" stroke="#111" stroke-width="3"/>',
    () => '<path d="M22 66q38-10 76 0" stroke="#F26522" stroke-width="5" fill="none"/><path d="M33 59q27-6 54 0q3 12-6 19q-10 4-21-2q-11 6-21 2q-9-7-6-19z" fill="url(#kz-vidro)" stroke="' + K + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M40 62q6-2 12-1" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
    () => '<path d="M60 84q-7-6-15-1q-6 4-10 0q2 9 11 8q9-1 14-5q5 4 14 5q9 1 11-8q-4 4-10 0q-8-5-15 1z" fill="#3F2A1C" stroke="' + K + '" stroke-width="1.4"/>',
    () => [[38, 80], [42, 84], [35, 85], [82, 80], [78, 84], [85, 85]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1.5" fill="#8B4513" opacity=".7"/>').join(''),
    () => '<g transform="rotate(-25 80 52)"><rect x="68" y="47" width="24" height="10" rx="5" fill="#F5D0A9" stroke="' + K + '" stroke-width="1.8"/><rect x="76" y="47" width="8" height="10" fill="#E8B98A"/><circle cx="78" cy="50" r=".8" fill="#A0673C"/><circle cx="82" cy="54" r=".8" fill="#A0673C"/></g>',
  ];
  const nItens = { cor: CORES.length, forma: FORMAS.length, olhos: OLHOS.length, boca: BOCAS.length, chapeu: CHAPEUS.length, roupa: ROUPAS.length, extra: EXTRAS.length };
  const v = (a, k) => ((a[k] | 0) % nItens[k] + nItens[k]) % nItens[k];

  function svg(a, opts) {
    garantirDefs();
    a = a || {}; opts = opts || {};
    const ci = v(a, 'cor'), c = CORES[ci], f = v(a, 'forma');
    const atraso = ((ci * 7 + v(a, 'olhos') * 13 + v(a, 'boca') * 17 + v(a, 'chapeu') * 19 + v(a, 'extra') * 23 + v(a, 'roupa') * 29) % 50) / 10;
    const contorno = c === '#E9ECEF' ? '#3F3F46' : K;
    const pes = '<ellipse cx="44" cy="121" rx="13" ry="7.5" fill="#2A2A2E" stroke="' + K + '" stroke-width="2.4"/><ellipse cx="76" cy="121" rx="13" ry="7.5" fill="#2A2A2E" stroke="' + K + '" stroke-width="2.4"/><ellipse cx="41" cy="118.5" rx="5" ry="2" fill="#fff" opacity=".25"/><ellipse cx="73" cy="118.5" rx="5" ry="2" fill="#fff" opacity=".25"/>';
    const braco = (d) => '<path d="' + d + '" stroke="' + K + '" stroke-width="11" stroke-linecap="round" fill="none"/><path d="' + d + '" stroke="' + tom(c, -.12) + '" stroke-width="6" stroke-linecap="round" fill="none"/>';
    const orelhas = f === 2 ? '<path d="M30 50L24 16l28 18z" fill="url(#kz-c' + ci + ')" stroke="' + contorno + '" stroke-width="2.8" stroke-linejoin="round"/><path d="M33 42l-3-17 14 10z" fill="#FF9EB5"/><path d="M90 50l6-34-28 18z" fill="url(#kz-c' + ci + ')" stroke="' + contorno + '" stroke-width="2.8" stroke-linejoin="round"/><path d="M87 42l3-17-14 10z" fill="#FF9EB5"/>' : '';
    const corpo = FORMAS[f].replace('/>', ' fill="url(#kz-c' + ci + ')" stroke="' + contorno + '" stroke-width="2.8"/>');
    const roupa = ROUPAS[v(a, 'roupa')](c);
    const dentro = '<g clip-path="url(#kz-f' + f + ')"><ellipse cx="60" cy="104" rx="22" ry="13" fill="#fff" opacity=".2"/>' + roupa + '<ellipse cx="96" cy="100" rx="30" ry="52" fill="#000" opacity=".1"/></g>';
    const contornoTopo = FORMAS[f].replace('/>', ' fill="none" stroke="' + contorno + '" stroke-width="2.8"/>');
    const brilho = '<ellipse cx="42" cy="50" rx="12" ry="6.5" fill="#fff" opacity=".45" transform="rotate(-32 42 50)"/><circle cx="54" cy="42" r="2.4" fill="#fff" opacity=".5"/>';
    const bochechas = '<ellipse cx="36" cy="84" rx="6.5" ry="4" fill="#FF6B8B" opacity=".45"/><ellipse cx="84" cy="84" rx="6.5" ry="4" fill="#FF6B8B" opacity=".45"/>';
    const olhos = '<g class="kz-olhos" style="animation-delay:-' + atraso + 's">' + OLHOS[v(a, 'olhos')]() + '</g>';
    const r = v(a, 'roupa');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 132" class="' + (opts.cls || 'av') + '"' + (opts.size ? ' width="' + opts.size + '" height="' + opts.size + '"' : '') + ' aria-hidden="true">' +
      '<ellipse cx="60" cy="127" rx="36" ry="4.5" fill="rgba(0,0,0,.22)"/>' + pes +
      braco('M27 86q-13 3-14 18') + orelhas + corpo + dentro + contornoTopo +
      '<g class="kz-bd">' + braco('M93 86q13 3 14 18') + '</g>' +
      brilho + bochechas + olhos + BOCAS[v(a, 'boca')]() + EXTRAS[v(a, 'extra')]() + (r === 5 ? CACHECOL : '') + CHAPEUS[v(a, 'chapeu')](c) + '</svg>';
  }
  function aleatorio() {
    const r = (n) => Math.floor(Math.random() * n);
    return { cor: r(CORES.length), forma: r(FORMAS.length), olhos: r(OLHOS.length), boca: r(BOCAS.length), chapeu: r(CHAPEUS.length), roupa: r(ROUPAS.length), extra: r(EXTRAS.length) };
  }
  g.Avatar = { svg, aleatorio, NOMES, CORES, n: nItens, cor: (a) => CORES[v(a || {}, 'cor')] };
})(window);
