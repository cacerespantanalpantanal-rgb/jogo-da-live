// =====================================================================
//  FUNDO EM PIXEL: céu, sol/lua, nuvens e um MUNDO QUE PASSA (prédios,
//  árvores, gente na calçada) atrás da pista.
//  Desenhado numa tela pequena (180 x 244) e ampliada 6x sem suavizar,
//  então cada "pixel" vira um quadradinho de 6 px na live.
//
//  Camadas, da mais longe para a mais perto (cada uma anda numa velocidade):
//    céu fixo -> silhueta ao longe (devagar) -> prédios/árvores (médio)
//    -> calçada com torcida (rápido) -> mureta e pista (mais rápido).
//
//  CENÁRIOS: cada corrida pode usar um cenário diferente (hora do dia, clima,
//  tipo de lugar). FUNDO_PIXEL.cenario(id) troca; FUNDO_PIXEL.CENARIOS lista.
// =====================================================================
(() => {
  const L = 180, A = 244, ESC = 6;
  const FW = 360, MW = 480, CW = 300;          // larguras das faixas que se repetem
  let ctx, ceu, astro, longeImg, meioImg, gente = [], times, cen, parts = [], tAnt = 0;

  // ---------- os cenários ----------
  const CENARIOS = {
    pordosol: {
      nome: "Pôr do sol na cidade", emoji: "🌅", tema: "cidade",
      ceu: ["#2B1B4A", "#3F2257", "#58275E", "#7A2E5E", "#A8355F", "#D63E5B", "#EE5A45", "#FF7A3A", "#FF9A45", "#FFB45C"],
      estrelas: 30, astro: ["#FFB13B", "#FFD36B", "#FFF1B8"], nuvem: ["#F7C6D9", "#D99ABF"], aves: "#1B1410",
      longe: "#4A2850", janelaLonge: "#6A3A60", predios: ["#5A3550", "#6E3A4E", "#7C4A5A", "#4E3A64", "#8A5060"], topo: "#2A1630",
      janela: "#3A2238", acesa: "#FFD36B", pAcesa: 0.35, calcada: ["#5E4A5A", "#4A3848"],
      pista: ["#B8462E", "#A93F29", "#C9573B", "#FFF6E0"], borda: "#1E3A24",
    },
    noite: {
      nome: "Corrida à noite", emoji: "🌙", tema: "cidade", noite: true,
      ceu: ["#04061A", "#070A22", "#0A0E2A", "#0D1232", "#10163A", "#131A42", "#161E4A", "#1A2352", "#1E285A", "#232E62"],
      estrelas: 80, astro: ["#9FB2D9", "#D6E0F5", "#F4F7FF"], lua: true, nuvem: ["#26305A", "#1B2346"], aves: null,
      longe: "#141A38", janelaLonge: "#FFE08A", predios: ["#1E2448", "#262C52", "#2C2440", "#1A2A44", "#30284A"], topo: "#0B0D1E",
      janela: "#141830", acesa: "#FFE08A", pAcesa: 0.7, calcada: ["#2A2C40", "#1E2032"],
      pista: ["#7A3324", "#6B2C1F", "#8A4030", "#E8E4D0"], borda: "#0E2416",
    },
    dia: {
      nome: "Dia de sol na cidade", emoji: "☀️", tema: "cidade",
      ceu: ["#2F6FD0", "#3779D6", "#4183DB", "#4C8EE0", "#5899E4", "#66A5E8", "#75B1EC", "#86BDF0", "#98C9F3", "#ACD6F6"],
      estrelas: 0, astro: ["#FFC93B", "#FFE27A", "#FFF8D6"], nuvem: ["#FFFFFF", "#D6E6F5"], aves: "#203048",
      longe: "#8FB0D8", janelaLonge: "#B8D0EC", predios: ["#E8B07A", "#D9805E", "#F2D6A2", "#9CC5A8", "#C9A0C8", "#E07A6A"], topo: "#6A4A3A",
      janela: "#5E8FC0", acesa: "#CFE8FF", pAcesa: 0.15, calcada: ["#B8B4AC", "#9C988F"],
      pista: ["#C8502F", "#B6472A", "#D8623F", "#FFFFFF"], borda: "#2E6B34",
    },
    chuva: {
      nome: "Corrida na chuva", emoji: "🌧️", tema: "cidade", clima: "chuva", escorrega: true,
      ceu: ["#2A2F3A", "#2F3540", "#353B47", "#3B424E", "#424955", "#49505C", "#505864", "#58606C", "#606874", "#68717C"],
      estrelas: 0, astro: ["#4A525E", "#5E6773", "#737C88"], nuvem: ["#5A626E", "#444B57"], aves: null,
      longe: "#4A515C", janelaLonge: "#5C6470", predios: ["#5A606C", "#6A6470", "#566270", "#6E6A62", "#5E5868"], topo: "#2A2E36",
      janela: "#3A404A", acesa: "#FFE9A8", pAcesa: 0.45, calcada: ["#4A505A", "#3C424C"],
      pista: ["#8E3A2A", "#7E3324", "#5F6F86", "#D8DEE6"], borda: "#22372A", poca: true,
    },
    neve: {
      nome: "Corrida na neve", emoji: "❄️", tema: "neve", clima: "neve", escorrega: true,
      ceu: ["#7D93B5", "#8599BA", "#8EA0BF", "#97A8C5", "#A0B0CA", "#AAB8D0", "#B4C0D6", "#BEC9DC", "#C9D2E2", "#D4DCE8"],
      estrelas: 0, astro: ["#C9D2E2", "#E2E8F0", "#F6F8FB"], nuvem: ["#EEF2F8", "#C8D2E0"], aves: null,
      longe: "#6E7FA0", acesa: "#FFD36B", calcada: ["#F4F8FC", "#DCE6F0"],
      pista: ["#E6EEF5", "#D3DFEA", "#BFD0E0", "#7FA3C8"], borda: "#F4F8FC",
    },
    praia: {
      nome: "Corrida na praia", emoji: "🏖️", tema: "praia",
      ceu: ["#1E88C8", "#2793CE", "#329ED4", "#3EA9D9", "#4BB3DE", "#5ABDE2", "#6AC6E6", "#7BCFEA", "#8ED7EE", "#A2DFF1"],
      estrelas: 0, astro: ["#FFB93B", "#FFDA6B", "#FFF5C8"], nuvem: ["#FFFFFF", "#D8EEF8"], aves: "#244050",
      longe: "#3E8A6A", calcada: ["#E9CF95", "#D9BB7C"],
      pista: ["#E8C98A", "#DDBA78", "#F2D9A4", "#FFFFFF"], borda: "#C9A666",
    },
    grama: {
      nome: "Corrida no campo", emoji: "🌱", tema: "campo",
      ceu: ["#3C6FB8", "#4579BE", "#4F83C4", "#5A8ECA", "#6699CF", "#73A4D4", "#82AFD9", "#92BBDE", "#A3C6E3", "#B5D1E8"],
      estrelas: 0, astro: ["#FFB93B", "#FFD86B", "#FFF3C2"], nuvem: ["#FFFFFF", "#D2E2F0"], aves: "#203048",
      longe: "#5E9A5A", calcada: ["#5DAA4B", "#4E9A3E"],
      pista: ["#4E9A3E", "#438A35", "#5DAA4B", "#F4F8EC"], borda: "#2F6626",
    },
    terra: {
      nome: "Corrida no deserto", emoji: "🌵", tema: "deserto", poeira: true,
      ceu: ["#5B3A6E", "#6A4174", "#7A4878", "#8B507A", "#9C597B", "#AD627A", "#BE6C78", "#CF7776", "#DF8474", "#EE9372"],
      estrelas: 12, astro: ["#FF9A3B", "#FFC46B", "#FFE8B8"], nuvem: ["#F5C1B0", "#D69A8E"], aves: "#1B1410",
      longe: "#A0524A", calcada: ["#B98A58", "#A57A4A"],
      pista: ["#9A6A3E", "#8A5D35", "#AD7A4A", "#F2E2C6"], borda: "#5A3E22",
    },
  };

  function px(c, x, y, w = 1, h = 1, cor) { c.fillStyle = cor; c.fillRect(x, y, w, h); }
  function tela(w, h) { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; return [cv, cv.getContext("2d")]; }
  function sorte(seed) {                     // sorteio repetível (o mesmo cenário sai igual)
    return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const de = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const um = (r, lista) => lista[Math.floor(r() * lista.length)];
  const mod = (a, n) => ((a % n) + n) % n;

  function preparaCeu() {
    let c; [ceu, c] = tela(L, 100);
    const faixas = cen.ceu, h = 10;
    faixas.forEach((cor, k) => {
      px(c, 0, k * h, L, h, cor);
      if (k > 0) for (let x = 0; x < L; x++) {          // pontilhado entre as faixas
        if (x % 2 === 0) px(c, x, k * h, 1, 1, faixas[k - 1]);
        if (x % 4 === 1) px(c, x, k * h + 1, 1, 1, faixas[k - 1]);
      }
    });
    for (let k = 0; k < cen.estrelas; k++) {
      const x = (k * 53 + k * k * 7) % L, y = (k * 31) % (cen.estrelas > 40 ? 60 : 22);
      px(c, x, y, 1, 1, k % 3 ? "#FFF6E0" : "#FFD36B");
    }
  }

  function preparaAstro() {
    let c; [astro, c] = tela(41, 41);
    const [fora, meio, dentro] = cen.astro;
    for (let y = -20; y <= 20; y++) for (let x = -20; x <= 20; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > 19.5) continue;
      px(c, x + 20, y + 20, 1, 1, d > 17 ? fora : d > 12 ? meio : dentro);
    }
    if (cen.lua) [[-8, -6, 4], [6, 4, 3], [-3, 9, 2], [9, -9, 2]].forEach(([cx, cy, r]) => {
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++)
        if (x * x + y * y <= r * r) px(c, cx + x + 20, cy + y + 20, 1, 1, meio);
    });
  }

  // ---------- faixa de longe: skyline, montanhas, morros, mesas ----------
  function preparaLonge() {
    const [cv, c] = tela(FW, 124), r = sorte(11);
    const coluna = (fn, cor, neve) => {
      for (let x = 0; x < FW; x++) {
        const h = Math.max(0, Math.round(fn(x)));
        if (!h) continue;
        px(c, x, 112 - h, 1, h + 4, cor);
        if (neve && h > 18) px(c, x, 112 - h, 1, Math.min(5, h - 18), "#F4F8FC");
      }
    };
    const ciclo = (x, p, fase = 0) => Math.sin((x / FW) * Math.PI * 2 * p + fase);   // fecha a volta sem emenda
    if (cen.tema === "cidade") {
      for (let x = 0; x < FW - 6;) {
        const w = de(r, 8, 20), h = de(r, 16, 48), topo = 112 - h;
        px(c, x, topo, w, h + 4, cen.longe);
        if (r() < 0.3) px(c, x + Math.floor(w / 2), topo - 5, 1, 5, cen.longe);     // antena
        for (let y = topo + 3; y < 110; y += 4) for (let xx = x + 2; xx < x + w - 1; xx += 3)
          if (r() < 0.55) px(c, xx, y, 1, 1, r() < cen.pAcesa ? cen.janelaLonge : cen.longe);
        x += w + de(r, 0, 3);
      }
    } else if (cen.tema === "neve") {
      coluna(x => 22 + 14 * ciclo(x, 3) + 8 * ciclo(x, 7, 1) + 5 * Math.abs(ciclo(x, 11, 2)), cen.longe, true);
    } else if (cen.tema === "campo") {
      coluna(x => 14 + 6 * ciclo(x, 2) + 4 * ciclo(x, 5, 1), cen.longe);
      for (let k = 0; k < 14; k++) { const x = de(r, 0, FW - 4), y = 112 - Math.round(14 + 6 * ciclo(x, 2) + 4 * ciclo(x, 5, 1)); px(c, x, y - 3, 3, 3, "#3F7A3E"); }
    } else if (cen.tema === "deserto") {
      coluna(x => { const m = mod(x, 120); return m < 50 ? Math.min(28, m * 1.2) : m < 80 ? 28 : Math.max(0, 28 - (m - 80) * 1.2); }, cen.longe);
      for (let x = 0; x < FW; x += 120) px(c, x + 24, 84, 56, 2, "#B86A58");
    } else if (cen.tema === "praia") {
      coluna(x => Math.max(0, 9 * ciclo(x, 2, 0.6) + 2), cen.longe);
    }
    longeImg = cv;
  }

  // ---------- faixa do meio: prédios, árvores, casas, quiosques... ----------
  function arvore(c, x, base, r, verdes = ["#2E7D32", "#43A047"]) {
    px(c, x + 3, base - 12, 2, 12, "#6B4423");
    for (let y = -5; y <= 5; y++) for (let k = -5; k <= 5; k++)
      if (k * k + y * y <= 26) px(c, x + 4 + k, base - 17 + y, 1, 1, (k + y) < -2 ? verdes[1] : verdes[0]);
  }
  function poste(c, x, base) {
    px(c, x, base - 22, 1, 22, "#2A2A33"); px(c, x - 1, base - 23, 3, 1, "#2A2A33"); px(c, x - 1, base - 22, 3, 1, cen.acesa || "#FFF6E0");
    if (cen.noite || cen.clima === "chuva") { c.fillStyle = "rgba(255,230,160,.18)"; c.fillRect(x - 4, base - 22, 9, 8); }
  }
  function coqueiro(c, x, base) {
    for (let y = base - 30; y < base; y++) px(c, x + Math.floor((y - base + 30) / 12), y, 2, 1, "#7A5230");
    [[-8, 0], [-6, -2], [2, -2], [4, 0], [-4, 2], [2, 2]].forEach(([dx, dy]) => px(c, x + dx, base - 31 + dy, 6, 2, "#2E8B3E"));
    px(c, x, base - 29, 2, 2, "#6B4A20");
  }
  function pinheiro(c, x, base, alto) {
    px(c, x + 3, base - 4, 2, 4, "#5A3A22");
    for (let k = 0; k < 3; k++) {
      const y0 = base - 4 - (k + 1) * alto, larg = 9 - k * 2;
      for (let y = 0; y < alto + 2; y++) { const w = Math.round(larg * (y / (alto + 2))); px(c, x + 4 - w, y0 + y, w * 2, 1, "#1F5134"); }
      px(c, x + 3, y0, 2, 1, "#F4F8FC"); px(c, x + 4 - Math.round(larg * 0.6), y0 + alto, 3, 1, "#F4F8FC");
    }
  }
  function preparaMeio() {
    const [cv, c] = tela(MW, 124), r = sorte(29), B = 116;   // B = chão da faixa do meio
    const t = cen.tema;
    for (let x = de(r, 0, 4); x < MW - 30;) {
      const v = r();
      if (t === "cidade") {
        if (v < 0.72) {
          const w = de(r, 22, 38), h = de(r, 30, 56), topo = B - h, cor = um(r, cen.predios);
          px(c, x, topo, w, h, cor); px(c, x - 1, topo, w + 2, 2, cen.topo);
          for (let y = topo + 5; y < B - 16; y += 6) for (let xx = x + 3; xx < x + w - 4; xx += 6)
            px(c, xx, y, 3, 3, r() < cen.pAcesa ? cen.acesa : cen.janela);
          const toldo = um(r, [["#E74C3C", "#FFF6E0"], ["#2E86DE", "#FFF6E0"], ["#27AE60", "#F2D6A2"], ["#F39C12", "#5A3550"]]);
          for (let xx = x; xx < x + w; xx += 2) px(c, xx, B - 13, 2, 3, toldo[(xx - x) / 2 % 2]);
          px(c, x + 3, B - 9, Math.floor(w / 2) - 4, 5, cen.noite ? cen.acesa : "#9BD3E6");   // vitrine
          px(c, x + w - 9, B - 9, 5, 9, "#3A2A20");                                          // porta
          x += w + de(r, 2, 5);
          if (r() < 0.45) { poste(c, x - 2, B); }
        } else { arvore(c, x, B, r); x += 12; }
      } else if (t === "neve") {
        if (v < 0.35) {
          const w = de(r, 18, 24), h = 12, topo = B - h;
          px(c, x, topo, w, h, "#7A4A2A"); px(c, x + 3, topo + 3, 4, 4, cen.acesa); px(c, x + w - 7, topo + 3, 4, 4, cen.acesa);
          px(c, x + Math.floor(w / 2) - 2, B - 6, 4, 6, "#3A2214");
          for (let k = 0; k <= Math.ceil(w / 2) + 1; k++) px(c, x - 1 + k, topo - k / 1.4, w + 2 - 2 * k, 1, k ? "#F4F8FC" : "#C8D2E0");
          x += w + de(r, 3, 7);
        } else { pinheiro(c, x, B, de(r, 6, 9)); x += de(r, 9, 13); }
      } else if (t === "praia") {
        if (v < 0.3) {
          const w = 18; px(c, x, B - 10, w, 10, "#E8B04A"); px(c, x + 2, B - 8, w - 4, 3, "#5BC0EB");
          for (let k = 0; k < 4; k++) px(c, x - 2 + k, B - 14 + k, w + 4 - 2 * k, 1, "#C08A3A");
          x += w + 6;
        } else if (v < 0.6) {
          const cor = um(r, ["#E74C3C", "#F1C40F", "#2E86DE", "#FF6B81"]);
          px(c, x + 5, B - 14, 1, 14, "#EDE6D6");
          for (let k = 0; k < 4; k++) px(c, x + 1 + k, B - 16 + (k === 0 ? 1 : 0) - (k > 1 ? 0 : 0), 0, 0, cor);
          px(c, x + 1, B - 15, 9, 2, cor); px(c, x + 3, B - 16, 5, 1, cor); px(c, x + 1, B - 15, 2, 2, "#FFF6E0"); px(c, x + 7, B - 15, 2, 2, "#FFF6E0");
          x += 12;
        } else if (v < 0.7) {
          px(c, x, B - 18, 1, 18, "#8A6A4A"); px(c, x + 7, B - 18, 1, 18, "#8A6A4A"); px(c, x - 1, B - 24, 10, 7, "#E74C3C"); px(c, x + 1, B - 22, 6, 3, "#FFF6E0");
          x += 14;
        } else { coqueiro(c, x + 6, B); x += de(r, 12, 18); }
      } else if (t === "campo") {
        if (v < 0.22) {
          const w = 26, h = 18, topo = B - h;
          px(c, x, topo, w, h, "#B03A2E"); for (let k = 0; k < 6; k++) px(c, x - 1 + k, topo - 6 + k, w + 2 - 2 * k, 1, "#7A1E1E");
          px(c, x + 9, B - 10, 8, 10, "#FFF6E0"); px(c, x + 10, B - 9, 6, 8, "#8A2A22");
          for (let k = 0; k < 8; k++) { px(c, x + 10 + k * 0.75, B - 9 + k, 1, 1, "#FFF6E0"); px(c, x + 15 - k * 0.75, B - 9 + k, 1, 1, "#FFF6E0"); }
          x += w + 8;
        } else if (v < 0.4) {
          for (let k = 0; k < 4; k++) px(c, x + k, B - 6 + k, 10 - 2 * k, 1, k ? "#E8C04A" : "#F2D46A"); px(c, x - 1, B - 3, 12, 3, "#D9AE3A");
          x += 14;
        } else if (v < 0.55) {                                                   // vaquinha
          px(c, x, B - 7, 9, 4, "#FFFFFF"); px(c, x + 2, B - 7, 3, 2, "#1B1410"); px(c, x + 6, B - 6, 2, 2, "#1B1410");
          px(c, x + 9, B - 9, 3, 3, "#FFFFFF"); px(c, x + 11, B - 8, 1, 1, "#F2A0A0");
          px(c, x, B - 3, 1, 3, "#1B1410"); px(c, x + 2, B - 3, 1, 3, "#1B1410"); px(c, x + 6, B - 3, 1, 3, "#1B1410"); px(c, x + 8, B - 3, 1, 3, "#1B1410");
          x += 16;
        } else { arvore(c, x, B, r, ["#2F7A2E", "#4EA048"]); x += de(r, 11, 16); }
      } else if (t === "deserto") {
        if (v < 0.5) {
          const h = de(r, 12, 20);
          px(c, x + 3, B - h, 3, h, "#3E8E41"); px(c, x + 4, B - h, 1, h, "#5BAE5E");
          px(c, x, B - h + 6, 3, 2, "#3E8E41"); px(c, x, B - h + 2, 2, 5, "#3E8E41");
          px(c, x + 6, B - h + 8, 3, 2, "#3E8E41"); px(c, x + 7, B - h + 4, 2, 5, "#3E8E41");
          x += de(r, 12, 20);
        } else if (v < 0.75) {
          px(c, x, B - 5, 9, 5, "#8A6A5A"); px(c, x + 2, B - 7, 5, 2, "#9C7C6A"); x += 13;
        } else {
          const w = 22; px(c, x, B - 14, w, 14, "#8A5A3A"); for (let y = B - 14; y < B; y += 3) px(c, x, y, w, 1, "#6E4428");
          px(c, x - 2, B - 16, w + 4, 2, "#5A3A22"); px(c, x + 8, B - 8, 6, 8, "#3A2214"); x += w + 7;
        }
      }
    }
    meioImg = cv;
  }

  // ---------- gente na calçada (anda junto com a pista) ----------
  function preparaGente() {
    const r = sorte(7), peles = ["#F2D3B8", "#E0A878", "#B97A4E", "#8A5634", "#5E3A22"];
    const cabelos = ["#2B211B", "#1B1410", "#6B4423", "#C9A05A", "#8A8A8A"];
    const calcas = ["#2C3E66", "#3A2A20", "#4A4A55", "#1F5134"];
    const extra = cen.clima === "chuva" ? ["#FFD36B", "#FF6B81", "#5BC0EB"] : cen.clima === "neve" ? ["#C0392B", "#2E86DE", "#27AE60"] : ["#FFF6E0", "#FFD36B", "#7FD1C7", "#B48CFF"];
    gente = [];
    for (let x = de(r, 0, 5); x < CW - 10;) {
      const grupo = de(r, 2, 7);
      for (let k = 0; k < grupo; k++) {
        const time = r() < 0.5 ? 0 : 1, v = r();
        gente.push({
          x: x + k * 3, fundo: k % 2 === 1, pele: um(r, peles), cabelo: um(r, cabelos), calca: um(r, calcas),
          camisa: r() < 0.7 ? times[time].cor : um(r, extra), time,
          tipo: v < 0.4 ? "pula" : v < 0.7 ? "acena" : v < 0.82 ? "bandeira" : v < 0.9 ? "cartaz" : "olha",
          fase: r() * 6.28, vel: 5 + r() * 4,
          guardachuva: cen.clima === "chuva" && r() < 0.35, gorro: cen.clima === "neve" && r() < 0.6,
        });
      }
      x += grupo * 3 + de(r, 5, 18);
    }
    gente.sort((a, b) => (b.fundo ? 1 : 0) - (a.fundo ? 1 : 0));   // fila de trás primeiro
  }

  function pessoa(c, p, x, t, agito) {
    const yb = p.fundo ? 120 : 123;
    const anima = p.tipo === "pula" || agito > 0.3;
    const pula = anima && Math.sin(t * p.vel + p.fase) > (0.55 - agito * 0.6) ? 1 : 0;
    const y = yb - pula;
    px(c, x, y - 2, 2, 2, p.calca);
    px(c, x, y - 5, 2, 3, p.camisa);
    px(c, x, y - 7, 2, 2, p.pele); px(c, x, y - 7, 2, 1, p.cabelo);
    if (p.gorro) px(c, x, y - 8, 2, 1, "#C0392B");
    const onda = Math.floor(t * 6 + p.fase) % 2;
    if (p.tipo === "acena" || agito > 0.5) { px(c, x - 1, y - 6 - onda, 1, 2, p.pele); px(c, x + 2, y - 6 - (1 - onda), 1, 2, p.pele); }
    if (p.tipo === "bandeira") { px(c, x + 2, y - 11, 1, 8, "#1B1410"); px(c, x + 3, y - 11 + onda, 4, 3, times[p.time].cor); }
    if (p.tipo === "cartaz") { px(c, x, y - 9, 1, 3, "#8A6A4A"); px(c, x - 2, y - 13, 6, 4, "#FFF6E0"); px(c, x - 1, y - 12, 4, 2, times[p.time].cor); }
    if (p.guardachuva) { px(c, x - 2, y - 10, 6, 1, p.camisa); px(c, x - 1, y - 11, 4, 1, p.camisa); px(c, x + 1, y - 9, 1, 2, "#1B1410"); }
  }

  function cenario(id) {
    cen = CENARIOS[id] || CENARIOS.pordosol;
    parts = [];
    if (ctx) { preparaCeu(); preparaAstro(); preparaLonge(); preparaMeio(); preparaGente(); }
    return cen;
  }

  function inicia(canvas, T, id) {
    times = T;
    canvas.width = L; canvas.height = A;
    ctx = canvas.getContext("2d");
    cenario(id || (cen && Object.keys(CENARIOS).find(k => CENARIOS[k] === cen)) || "pordosol");
  }

  // partículas de clima (chuva, neve) por cima de tudo
  function clima(c, t) {
    const dt = Math.min(0.1, Math.max(0, t - tAnt)); tAnt = t;
    if (!cen.clima) return;
    const alvo = cen.clima === "chuva" ? 90 : 70;
    while (parts.length < alvo) parts.push({ x: Math.random() * (L + 40), y: Math.random() * A, v: 0.6 + Math.random() * 0.6, f: Math.random() * 6.28 });
    parts.forEach(p => {
      if (cen.clima === "chuva") {
        p.y += dt * 160 * p.v; p.x -= dt * 40 * p.v;
        px(c, Math.floor(p.x), Math.floor(p.y), 1, 3, "#B8C8DC");
      } else {
        p.y += dt * 18 * p.v; p.x += Math.sin(t * 1.5 + p.f) * dt * 8;
        px(c, Math.floor(p.x), Math.floor(p.y), p.v > 0.9 ? 2 : 1, p.v > 0.9 ? 2 : 1, "#FFFFFF");
      }
      if (p.y > A || p.x < -5) { p.y = -4; p.x = Math.random() * (L + 40); }
    });
  }

  // repete uma faixa na horizontal, deslocada
  function faixa(c, img, desl) {
    const w = img.width;
    for (let x = mod(Math.floor(desl), w) - w; x < L; x += w) c.drawImage(img, x, 0);
  }

  // chao/longe: deslocamento em px da live (para a pista e o fundo andarem)
  // agito: 0..1, a torcida pula mais depois de presentes grandes
  function desenha(chao, longe, t, agito) {
    const c = ctx, P = cen.pista;
    const dPista = chao / ESC, dGente = dPista * 0.8, dMeio = dPista * 0.4, dLonge = dPista * 0.12;
    c.drawImage(ceu, 0, 0);
    px(c, 0, 100, L, 24, cen.ceu[9]);
    c.drawImage(astro, 130, 6);

    // nuvens de pixel (na chuva são mais e mais escuras)
    const nuvens = cen.clima === "chuva" ? [[10, 14, 0.4], [60, 26, 0.3], [110, 8, 0.5], [150, 34, 0.35], [30, 44, 0.45]] : [[20, 30, 0.6], [95, 18, 0.35], [160, 40, 0.5], [60, 56, 0.8]];
    nuvens.forEach(([x0, y, v]) => {
      const x = Math.floor(mod(x0 + longe / ESC * v + t * v * 1.5, L + 40)) - 30;
      px(c, x + 4, y, 14, 3, cen.nuvem[0]); px(c, x, y + 2, 24, 3, cen.nuvem[0]); px(c, x + 2, y + 4, 20, 1, cen.nuvem[1]);
    });
    if (cen.clima === "chuva" && Math.sin(t * 0.7) > 0.995) { c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(0, 0, L, 100); }
    if (cen.aves) for (let k = 0; k < 3; k++) {
      const x = Math.floor(((t * (6 + k * 2) + k * 70) % (L + 20))) - 10, y = 22 + k * 9;
      const asa = Math.floor(t * 5 + k) % 2;
      px(c, x, y + asa, 1, 1, cen.aves); px(c, x + 1, y + 1, 1, 1, cen.aves); px(c, x + 2, y + asa, 1, 1, cen.aves);
    }

    if (cen.tema === "praia") {                                       // mar com ondas e barquinho
      faixa(c, longeImg, dLonge);
      px(c, 0, 96, L, 20, "#1C6FA8");
      for (let x = 0; x < L; x += 2) {
        const o = Math.floor(Math.sin(x * 0.25 + t * 2) * 1.2);
        px(c, x, 99 + o, 2, 1, "#5BC0EB"); px(c, mod(x + 7 + Math.floor(dLonge), L), 106 + o, 1, 1, "#BFE9FA");
      }
      const bx = Math.floor(mod(t * 3 + dLonge * 2, L + 30)) - 15;
      px(c, bx, 97, 10, 2, "#FFF6E0"); px(c, bx + 4, 89, 1, 8, "#5A3A22"); px(c, bx + 5, 90, 4, 6, "#FF6B81");
    } else {
      faixa(c, longeImg, dLonge);
    }
    faixa(c, meioImg, dMeio);

    // calçada
    const [cal, junta] = cen.calcada;
    px(c, 0, 116, L, 8, cal);
    for (let x = mod(Math.floor(dGente), 8) - 8; x < L; x += 8) px(c, x, 117 + (cen.tema === "cidade" ? 0 : 3), 1, cen.tema === "cidade" ? 7 : 1, junta);

    // torcida na calçada
    const dg = Math.floor(dGente);
    gente.forEach(p => {
      const x = mod(p.x + dg, CW) - 8;
      if (x < L + 2) pessoa(c, p, x, t, agito);
    });

    // placas de propaganda na mureta (andam junto com a pista)
    const dp = Math.floor(dPista), o = mod(dp, 60);
    for (let x = o - 60; x < L; x += 30) {
      const cor = times[Math.round((x - o + 60) / 30) % 2].cor;
      px(c, x, 124, 30, 4, cor); px(c, x + 3, 125, 24, 2, "#FFF6E0");
      for (let k = 0; k < 6; k++) px(c, x + 5 + k * 4, 125, 2, 2, cor);
    }

    // pista com duas raias
    px(c, 0, 128, L, 114, P[0]);
    const passo = 30, off = mod(dp, passo);
    for (let x = off - passo; x < L; x += passo) { px(c, x, 129, 10, 56, P[1]); px(c, x + 15, 186, 10, 55, P[1]); }
    for (let x = 0; x < L; x += 2) { px(c, mod(x + dp, L), 129 + (x % 4 === 0 ? 20 : 40), 1, 1, P[2]); }  // textura da pista
    if (cen.poca) for (let x = off - passo; x < L; x += passo) {
      px(c, x + 4, 160, 12, 2, P[2]); px(c, x + 6, 162, 8, 1, "#8FA2BC");
      px(c, x + 19, 214, 10, 2, P[2]); px(c, x + 21, 216, 6, 1, "#8FA2BC");
    }
    if (cen.poeira) for (let x = off - passo; x < L; x += passo) { px(c, x + 3, 150, 2, 1, P[2]); px(c, x + 22, 205, 3, 1, P[2]); }
    px(c, 0, 128, L, 1, P[3]); px(c, 0, 185, L, 1, P[3]); px(c, 0, 241, L, 1, P[3]);
    px(c, 0, 242, L, 2, cen.borda);

    clima(c, t);
  }

  window.FUNDO_PIXEL = { inicia, desenha, cenario, CENARIOS, ESC };
})();
