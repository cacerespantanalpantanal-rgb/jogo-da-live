// =====================================================================
//  MÚSICA DE FUNDO: musiquinha de videogame feita aqui mesmo (sem arquivo
//  de fora, sem direito autoral). Uso:  MUSICA.inicia(volume)
// =====================================================================
(() => {
  let ctx = null, BPM = 132, TR = 0, DESL = 0;
  // muda andamento, tom e ordem da melodia (a cada partida/corrida)
  function ajusta({ bpm = 132, tr = 0, desl = 0 } = {}) { BPM = bpm; TR = tr; DESL = desl; }
  function inicia(volume = 0.16, bpm) {
    if (bpm) BPM = bpm;
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    const vol = ctx.createGain(); vol.gain.value = volume; vol.connect(ctx.destination);
    const hz = n => 440 * Math.pow(2, (n + TR - 69) / 12);
    const acordes = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
    const baixo = [36, 33, 29, 31];
    const mel = [
      [72, 0, 76, 79, 0, 76, 72, 74], [76, 0, 72, 69, 0, 72, 76, 0],
      [77, 0, 76, 74, 72, 0, 69, 72], [74, 0, 71, 74, 79, 0, 77, 74],
      [72, 76, 79, 84, 0, 79, 76, 0], [81, 0, 79, 76, 72, 0, 76, 0],
      [77, 81, 84, 81, 77, 0, 74, 77], [79, 0, 0, 74, 71, 0, 67, 0],
    ];
    function nota(tipo, f, t, dur, v) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tipo; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g); g.connect(vol); o.start(t); o.stop(t + dur + 0.02);
    }
    function chimbal(t, v) {
      const n = ctx.createBufferSource(), b = ctx.createBuffer(1, 2205, 44100), d = b.getChannelData(0);
      for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / d.length);
      const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 6000;
      const g = ctx.createGain(); g.gain.value = v;
      n.buffer = b; n.connect(f); f.connect(g); g.connect(vol); n.start(t);
    }
    let compasso = 0, proximo = ctx.currentTime + 0.1;
    (function agenda() {
      while (proximo < ctx.currentTime + 1.2) {
        const colc = 60 / BPM / 2;
        const c = (compasso + DESL) % 8, a = c % 4;
        for (let k = 0; k < 8; k++) {
          const t = proximo + k * colc;
          if (k % 2 === 0) nota("triangle", hz(baixo[a] + (k === 4 ? 7 : 0)), t, colc * 1.8, 0.5);
          if (k === 2 || k === 6 || (k === 3 && c % 2)) nota("square", hz(acordes[a][k % 3]), t, colc * 0.7, 0.05);
          const m = mel[c][k]; if (m) nota("square", hz(m), t, colc * 0.9, 0.09);
          chimbal(t, k % 2 ? 0.05 : 0.11);
        }
        proximo += 8 * colc; compasso++;
      }
      setTimeout(agenda, 300);
    })();
    // navegador comum só toca depois de um clique; o LIVE Studio toca direto
    if (ctx.state === "suspended") addEventListener("pointerdown", () => ctx.resume(), { once: true });
  }
  window.MUSICA = { inicia, ajusta };
})();
