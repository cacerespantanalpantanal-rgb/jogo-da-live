// =====================================================================
//  ENGAJAMENTO: mecânicas do próprio jogo para animar a live.
//  Nada aqui finge ser gente de verdade: tudo aparece como coisa do jogo.
//   1. Meta de curtidas: barra que, cheia, dá um prêmio ao lado das curtidas
//   2. Desafio relâmpago: 30 s de curtidas x comentários, quem fizer mais ganha
//   3. Palpite: no começo da rodada, "digite 1 ou 2"; quem acertar aparece no fim
//   4. Lance automático: se a live ficar parada, o jogo cria um lance sozinho
//   (5. o recado de "siga" fica nas chamadas de cada jogo)
//  Uso: const E = ENGAJA.cria({...}); window.evento chama E.evento(e)
// =====================================================================
(() => {
  const CSS = `
  .eng-meta { position: absolute; z-index: 4; padding: 6px 12px 8px; background: #120D22e6; text-align: center;
    box-shadow: 0 0 0 6px #1B1410, 0 0 0 10px #FF8FAB, 0 12px 0 10px #0006; font-family: "Jersey", monospace; color: #FFF6E0; }
  .eng-meta .t { font-size: 28px; line-height: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .eng-meta .tubo { height: 18px; margin: 6px 0 0; background: #2A2440; box-shadow: 0 0 0 4px #1B1410; overflow: hidden; }
  .eng-meta .tubo i { display: block; height: 100%; width: 0; background: repeating-linear-gradient(90deg, #FF8FAB 0 12px, #FF5C8A 12px 24px); transition: width .3s steps(6); }
  .eng-meta .p { display: none; font-size: 26px; line-height: 1; opacity: .85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .eng-meta.cheia { animation: engPisca .25s steps(2) 6; }
  @keyframes engPisca { 50% { filter: brightness(1.8); } }
  .eng-card { position: absolute; z-index: 7; display: none; padding: 14px 22px; background: #120D22f0; color: #FFF6E0;
    box-shadow: 0 0 0 6px #1B1410, 0 0 0 12px #FFD23F, 0 18px 0 12px #0008; font-family: "Jersey", monospace; }
  .eng-card.on { display: block; animation: engEntra .35s cubic-bezier(.34, 1.56, .64, 1); }
  @keyframes engEntra { from { transform: scale(.6) rotate(-3deg); opacity: 0; } }
  .eng-card h3 { font-family: "Arcade", monospace; font-weight: 400; font-size: 30px; line-height: 1.1; color: #FFD23F; white-space: nowrap; display: flex; justify-content: space-between; gap: 16px; }
  .eng-card h3 .rel { color: #FFF6E0; }
  .eng-card h3 .rel.fim { color: #FF5A5F; }
  .eng-card .sub { font-size: 29px; line-height: 1.05; margin: 6px 0 4px; }
  .eng-card .lin { display: grid; grid-template-columns: 300px 1fr 70px; align-items: center; gap: 14px; font-size: 30px; margin-top: 6px; }
  .eng-card .lin .nm { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .eng-card .lin .bar { height: 24px; background: #2A2440; box-shadow: 0 0 0 4px #1B1410; }
  .eng-card .lin .bar i { display: block; height: 100%; width: 0; transition: width .25s steps(5); }
  .eng-card .lin .n { text-align: right; font-family: "Arcade", monospace; font-size: 28px; }
  .eng-acertos { font-size: 40px; color: #9BE7FF; max-width: 960px; padding: 0 30px; line-height: 1.15; }
  `;

  function cria(o) {
    const C = Object.assign({}, (window.CONFIG && window.CONFIG.engaja) || {});
    // ?engaja=rapido: tudo acontece em poucos segundos (só para testar)
    if (new URLSearchParams(location.search).get("engaja") === "rapido")
      Object.assign(C, { segundosPalpite: 6, primeiroDesafio: 1, intervaloDesafio: 20, segundosDesafio: 8, lanceAposSegundos: 4, lanceIntervalo: 5 });
    if (C.ligado === false) return { evento() {}, rodada() {}, mostraAcertos() {} };
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    const T = o.T, LC = o.ladoCurtida, LM = o.ladoComentario, esc = o.esc;
    const agora = () => performance.now();
    const px = r => Object.entries(r).map(([k, v]) => `${k}:${v}px`).join(";");

    // ---------- 1. meta de curtidas ----------
    let meta = C.metaCurtidas ?? 300, cont = 0;
    const passo = C.metaPasso ?? 100;
    const m = document.createElement("div"); m.className = "eng-meta"; m.style.cssText = px(o.meta);
    m.innerHTML = `<div class="t"></div><div class="tubo"><i></i></div><div class="p"></div>`;
    o.palco.appendChild(m);
    function desenhaMeta() {
      m.querySelector(".t").textContent = `❤️ ${Math.min(cont, meta)}/${meta} = ${o.premioMeta.curto || o.premioMeta.nome}`;
      m.querySelector("i").style.width = Math.min(100, (cont / meta) * 100) + "%";
      m.querySelector(".p").textContent = `= ${o.premioMeta.nome}`;
    }
    desenhaMeta();

    // ---------- cartão (desafio e palpite) ----------
    const card = document.createElement("div"); card.className = "eng-card"; card.style.cssText = px(o.cartao);
    o.palco.appendChild(card);
    const mostra = html => { if (!card.classList.contains("on")) card.classList.add("on"); card.innerHTML = html; };
    const esconde = () => card.classList.remove("on");
    const relogio = fim => { const s = Math.max(0, Math.ceil((fim - agora()) / 1000)); return `<span class="rel${s <= 5 ? " fim" : ""}">0:${String(s).padStart(2, "0")}</span>`; };
    const linha = (rot, cor, v, max, n) =>
      `<div class="lin"><span class="nm" style="color:${cor}">${rot}</span><span class="bar"><i style="width:${max ? Math.round(v / max * 100) : 0}%;background:${cor}"></i></span><span class="n">${n}</span></div>`;

    // ---------- 2. desafio relâmpago ----------
    const DUR_DESAFIO = (C.segundosDesafio ?? 30) * 1000;
    let desafio = null, proxDesafio = agora() + (C.primeiroDesafio ?? 75) * 1000;
    function abreDesafio() {
      desafio = { fim: agora() + DUR_DESAFIO, pts: [0, 0] };
      o.aviso("DESAFIO RELÂMPAGO!", "#FFD23F"); o.som("alerta", 0.9);
      o.feed(`⚡ <b>Desafio relâmpago!</b> ${esc(T[0].nome)} x ${esc(T[1].nome)}: 30 s de torcida`, "#FFD23F");
    }
    function desenhaDesafio() {
      const p = desafio.pts, max = Math.max(1, p[0], p[1]);
      mostra(`<h3><span>⚡ DESAFIO RELÂMPAGO</span>${relogio(desafio.fim)}</h3>
        <div class="sub">Curta e comente pelo seu lado! Quem tiver mais torcida ganha <b>${esc(o.premioDesafio.nome)}</b></div>
        ${linha(`❤️💬 ${esc(T[0].nome)}`, T[0].cor, p[0], max, Math.round(p[0]))}
        ${linha(`❤️💬 ${esc(T[1].nome)}`, T[1].cor, p[1], max, Math.round(p[1]))}`);
    }
    function fechaDesafio() {
      const p = desafio.pts; desafio = null; esconde();
      proxDesafio = agora() + (C.intervaloDesafio ?? 150) * 1000;
      if (p[0] + p[1] < 1) { o.feed(`⚡ Desafio sem torcida… o próximo vale de novo!`, "#FFD23F"); return; }
      const w = p[0] === p[1] ? (Math.random() < .5 ? 0 : 1) : (p[0] > p[1] ? 0 : 1);
      o.feed(`⚡ <b>A torcida ${T[w].artigo === "a" ? "da" : "do"} ${esc(T[w].nome)} venceu o desafio!</b>`, T[w].cor);
      o.premioDesafio.da(w);
    }

    // ---------- 3. palpite do começo da rodada ----------
    let palpite = null, palpitesFechados = null;
    const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const chaves = () => T.map(t => (t.palavras || norm(t.nome).split(/\s+/)).map(norm).filter(w => w.length >= 3));   // lido na hora: os times podem mudar
    function voto(texto) {
      const t = norm(texto).trim();
      if (/^1\b/.test(t)) return 0;
      if (/^2\b/.test(t)) return 1;
      const hit = chaves().map(ws => ws.some(w => t.includes(w)));
      return hit[0] !== hit[1] ? (hit[0] ? 0 : 1) : -1;
    }
    function desenhaPalpite() {
      const v = [0, 0]; palpite.votos.forEach(x => v[x.v]++);
      const max = Math.max(1, v[0], v[1]);
      mostra(`<h3><span>🗳️ QUEM VENCE?</span>${relogio(palpite.fim)}</h3>
        <div class="sub">Digite <b>1</b> ou <b>2</b> no chat. Quem acertar aparece no fim!</div>
        ${linha(`1 · ${esc(T[0].nome)}`, T[0].cor, v[0], max, v[0])}
        ${linha(`2 · ${esc(T[1].nome)}`, T[1].cor, v[1], max, v[1])}`);
    }

    // ---------- 4. lance automático quando a live fica parada ----------
    let ultimoMov = agora(), ultimoLance = agora();

    // ---------- relógio interno ----------
    setInterval(() => {
      const t = agora();
      if (!o.ativo()) { if (desafio) { desafio = null; } if (palpite) { palpitesFechados = palpite.votos; palpite = null; } esconde(); return; }
      if (palpite) {
        if (t >= palpite.fim) {
          palpitesFechados = palpite.votos; const n = palpite.votos.size; palpite = null; esconde();
          o.feed(n ? `🗳️ Palpites fechados: ${n} ${n === 1 ? "pessoa votou" : "pessoas votaram"}. Boa sorte!` : `🗳️ Palpites fechados`, "#9BE7FF");
        } else desenhaPalpite();
      } else if (desafio) {
        if (t >= desafio.fim) fechaDesafio(); else desenhaDesafio();
      } else if (t >= proxDesafio && (!o.podeDesafio || o.podeDesafio())) abreDesafio();
      if (o.lanceAuto && t - ultimoMov > (C.lanceAposSegundos ?? 12) * 1000 && t - ultimoLance > (C.lanceIntervalo ?? 15) * 1000) {
        ultimoLance = t; o.lanceAuto();
      }
    }, 250);

    return {
      evento(e) {
        if (e.tipo === "entrou" || e.tipo === "publico" || e.tipo === "status") return;
        ultimoMov = agora();
        if (!o.ativo()) return;
        if (e.tipo === "curtida") {
          const n = Math.max(1, e.qtd | 0);
          if (desafio) desafio.pts[o.ladoDe ? o.ladoDe(e) : LC] += n * (C.pesoCurtida ?? 0.2);
          cont += n;
          if (cont >= meta) {
            cont = 0; meta += passo;
            m.classList.remove("cheia"); void m.offsetWidth; m.classList.add("cheia");
            o.feed(`❤️ <b>Meta de curtidas batida!</b> ${esc(o.premioMeta.nome)}`, "#FF8FAB");
            o.premioMeta.da(LC);
          }
          desenhaMeta();
        } else if (e.tipo === "chat") {
          if (desafio) { const l = o.ladoDe ? o.ladoDe(e) : LM; if (l === 0 || l === 1) desafio.pts[l] += (C.pesoComentario ?? 1); }
          if (palpite) { const v = voto(e.texto); if (v >= 0) palpite.votos.set(e.user, { nick: e.nick, v }); }
        }
      },
      // chame no começo de cada rodada (corrida ou partida)
      rodada() {
        palpitesFechados = null; desafio = null;
        palpite = { fim: agora() + (C.segundosPalpite ?? 40) * 1000, votos: new Map() };
        proxDesafio = Math.max(proxDesafio, palpite.fim + 20000);
      },
      // no fim da rodada: põe "Acertaram: ..." dentro do elemento dado (v = índice do vencedor, -1 = empate)
      mostraAcertos(dentro, v) {
        let el = dentro.querySelector(".eng-acertos");
        if (!el) {
          el = document.createElement("div"); el.className = "eng-acertos";
          const ref = dentro.querySelector(".torcedor");
          if (ref) ref.after(el); else dentro.appendChild(el);
        }
        const votos = palpitesFechados || (palpite && palpite.votos) || new Map();
        const certos = v < 0 ? [] : [...votos.values()].filter(x => x.v === v).map(x => x.nick);
        el.textContent = !votos.size ? "" : certos.length
          ? `🎯 Acertaram: ${certos.slice(0, 5).join(", ")}${certos.length > 5 ? ` +${certos.length - 5}` : ""}`
          : "🎯 Ninguém acertou o palpite!";
      },
    };
  }
  window.ENGAJA = { cria };
})();
