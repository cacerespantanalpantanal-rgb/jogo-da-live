// Ponte entre a sua live do TikTok e o jogo.
// Uso:  node servidor.js seu_usuario      (ou sem nada: usa o @ salvo no painel)
// Painel:  http://localhost:8787/painel.html
// No TikTok LIVE Studio / OBS use a fonte de navegador (1080x1920) com o link que o painel mostra.
//
// Atenção: a leitura da live usa uma ferramenta NÃO oficial (tiktok-live-connector).
// Ela pode parar de funcionar quando o TikTok muda algo.

const http = require("http");
const fs = require("fs");
const path = require("path");
const { TikTokLiveConnection, WebcastEvent, ControlEvent } = require("tiktok-live-connector");
const atualiza = require("./atualizar.js");

const PORTA = Number(process.env.PORTA || 8787);
const ARQ_CONFIG = path.join(__dirname, "minha-config.json"); // só desta máquina; a atualização nunca mexe nele

function leConfig() { try { return JSON.parse(fs.readFileSync(ARQ_CONFIG, "utf8")); } catch { return {}; } }
function salvaConfig(c) { fs.writeFileSync(ARQ_CONFIG, JSON.stringify(c, null, 2)); }
const limpa = u => String(u || "").replace(/^@/, "").trim().replace(/[^\w.]/g, "");

let usuario = limpa(process.argv[2] || leConfig().usuario);
// jogo que o link único /live mostra no LIVE Studio ("corrida" ou "futebol"); o sócio escolhe no painel
let jogo = leConfig().jogo === "futebol" ? "futebol" : "corrida";
const linkDoJogo = () => jogo === "futebol" ? "/futebol.html?live=1" : "/?jogo=0&live=1";
let claudeVisto = 0, claudeNota = "";

// ---------- desenhos oficiais dos presentes (o TikTok manda a lista quando a live conecta) ----------
const ARQ_IMG = path.join(__dirname, "imagens-presentes.json");
let imagens = (() => { try { return JSON.parse(fs.readFileSync(ARQ_IMG, "utf8")); } catch { return {}; } })();
function guardaImagens(resposta) {
  const novas = {};
  const anda = (o, prof = 0) => {
    if (!o || typeof o !== "object" || prof > 8) return;
    if (Array.isArray(o)) return o.forEach(x => anda(x, prof + 1));
    const img = o.image || o.icon || {};
    const url = (img.url_list || img.urlList || [])[0];
    if (typeof o.name === "string" && typeof url === "string" && url.startsWith("https://")) novas[o.name] = url;
    for (const v of Object.values(o)) if (v && typeof v === "object") anda(v, prof + 1);
  };
  anda(resposta);
  const n = Object.keys(novas).length;
  if (!n) return 0;
  imagens = { ...imagens, ...novas };
  try { fs.writeFileSync(ARQ_IMG, JSON.stringify(imagens)); } catch {}
  envia({ tipo: "imagens", mapa: novas });
  return n;
}

// ---------- envia eventos para as páginas abertas ----------
const clientes = new Set();
let ultimoStatus = usuario ? "conectando…" : "nenhum usuário informado (só modo de teste)";
function envia(obj) {
  const linha = `data: ${JSON.stringify(obj)}\n\n`;
  if (obj.tipo === "presente") console.log(`[presente] ${obj.nick}: ${obj.presente} x${obj.qtd} (${obj.moedas} moedas)`);
  if (obj.tipo === "seguiu") console.log(`[seguiu] ${obj.nick}`);
  for (const res of clientes) res.write(linha);
}
function status(texto) { ultimoStatus = texto; console.log("[live] " + texto); envia({ tipo: "status", texto }); }

// ---------- painel (só aceita pedidos desta própria máquina) ----------
const local = req => ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress);
function json(res, cod, obj) { res.writeHead(cod, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-cache" }); res.end(JSON.stringify(obj)); }
function corpo(req) {
  return new Promise(r => { let s = ""; req.on("data", d => { s += d; if (s.length > 1e5) req.destroy(); }); req.on("end", () => { try { r(JSON.parse(s || "{}")); } catch { r({}); } }); });
}
async function api(req, res, rota) {
  if (!local(req)) return json(res, 403, { erro: "só nesta máquina" });
  if (rota === "estado") return json(res, 200, {
    usuario, jogo, status: ultimoStatus, versao: atualiza.versaoLocal(), porta: PORTA, pasta: __dirname,
    claude: claudeVisto ? { haSeg: Math.round((Date.now() - claudeVisto) / 1000), nota: claudeNota } : null,
  });
  if (rota === "imagens") return json(res, 200, imagens);
  if (req.method !== "POST") return json(res, 405, { erro: "use POST" });
  const dados = await corpo(req);
  if (rota === "claude") { // o Claude avisa que está conectado (ver CLAUDE.md)
    claudeVisto = Date.now();
    claudeNota = String(dados.nota || "").slice(0, 200);
    envia({ tipo: "claude", nota: claudeNota });
    return json(res, 200, { ok: true, usuario, status: ultimoStatus });
  }
  if (rota === "usuario") {
    usuario = limpa(dados.usuario);
    salvaConfig({ ...leConfig(), usuario });
    reconecta();
    return json(res, 200, { usuario, status: ultimoStatus });
  }
  if (rota === "jogo") { // escolhe o jogo da live; a página aberta no LIVE Studio troca sozinha
    if (dados.jogo === "corrida" || dados.jogo === "futebol") {
      jogo = dados.jogo;
      salvaConfig({ ...leConfig(), jogo });
      envia({ tipo: "jogo", jogo, link: linkDoJogo() });
    }
    return json(res, 200, { jogo });
  }
  if (rota === "verificar") {
    try { return json(res, 200, await atualiza.verifica()); }
    catch (e) { return json(res, 200, { erro: e.message }); }
  }
  if (rota === "atualizar") {
    try {
      const r = await atualiza.aplica();
      json(res, 200, r);
      if (r.trocouServidor) setTimeout(() => process.exit(3), 800); // o atalho reinicia o servidor
      return;
    } catch (e) { return json(res, 200, { erro: e.message }); }
  }
  json(res, 404, { erro: "rota desconhecida" });
}

// ---------- servidor de arquivos ----------
const tipos = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".woff2": "font/woff2", ".css": "text/css; charset=utf-8" };
const proibidos = /^(node_modules|node|minha-config\.json|\.atualizacao)/;
http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/eventos") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
    res.write(`data: ${JSON.stringify({ tipo: "status", texto: ultimoStatus })}\n\n`);
    clientes.add(res);
    req.on("close", () => clientes.delete(res));
    return;
  }
  if (url.pathname === "/live") { res.writeHead(302, { Location: linkDoJogo(), "Cache-Control": "no-cache" }); return res.end(); }
  if (url.pathname.startsWith("/api/")) return void api(req, res, url.pathname.slice(5));
  const nome = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname.slice(1));
  const arq = path.join(__dirname, nome);
  if (!arq.startsWith(__dirname) || proibidos.test(nome) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) {
    res.writeHead(404); return res.end("não encontrado");
  }
  res.writeHead(200, { "Content-Type": tipos[path.extname(arq)] || "application/octet-stream", "Cache-Control": "no-cache" });
  fs.createReadStream(arq).pipe(res);
}).on("error", e => {
  if (e.code === "EADDRINUSE") { console.log(`\n  O jogo já está aberto (porta ${PORTA} ocupada). Use o painel: http://localhost:${PORTA}/painel.html\n`); process.exit(2); }
  throw e;
}).listen(PORTA, () => {
  console.log(`\n  Painel:          http://localhost:${PORTA}/painel.html`);
  console.log(`  Jogo aberto em:  http://localhost:${PORTA}`);
  console.log(`  Teste sem live:  http://localhost:${PORTA}/?teste=1\n`);
});

// mantém as conexões vivas
setInterval(() => { for (const res of clientes) res.write(": ping\n\n"); }, 20000);

// ---------- ligação com a live ----------
let conexao = null, geracao = 0, espera = null;
function reconecta() {
  geracao++;
  clearTimeout(espera);
  if (conexao) { try { conexao.removeAllListeners?.(); conexao.disconnect(); } catch {} conexao = null; }
  if (usuario) liga(); else status("nenhum usuário informado (só modo de teste)");
}
if (usuario) liga();

function pessoa(d) {
  const u = d.user || {};
  // versões novas do leitor usam displayId/id; as antigas, uniqueId/userId
  const id = u.displayId || u.uniqueId || u.id || u.userId || "anonimo";
  return { user: id, nick: u.nickname || id || "Alguém" };
}

function liga() {
  const minha = geracao;
  const tenta = () => { if (minha === geracao) { espera = setTimeout(() => minha === geracao && liga(), 30000); } };
  const c = new TikTokLiveConnection(usuario, { enableExtendedGiftInfo: false });
  conexao = c;
  status(`conectando em @${usuario}…`);

  c.connect()
    .then(() => {
      if (minha !== geracao) return;
      status(`conectado na live de @${usuario}`);
      // pega os desenhos oficiais de todos os presentes desta live (o jogo troca os emojis por eles)
      c.fetchAvailableGifts().then(r => { const n = guardaImagens(r); if (n) console.log(`[live] ${n} desenhos de presentes recebidos`); }).catch(() => {});
    })
    .catch(err => {
      if (minha !== geracao) return;
      status(`não conectou (${err && err.message ? err.message.split("\n")[0] : err}). Nova tentativa em 30 s. A live precisa estar aberta.`);
      tenta();
    });

  const so = fn => d => { if (minha === geracao) fn(d); };
  c.on(WebcastEvent.CHAT, so(d => envia({ tipo: "chat", ...pessoa(d), texto: d.content || d.comment || "" })));
  c.on(WebcastEvent.LIKE, so(d => envia({ tipo: "curtida", ...pessoa(d), qtd: d.count || d.likeCount || 1 })));
  c.on(WebcastEvent.FOLLOW, so(d => envia({ tipo: "seguiu", ...pessoa(d) })));
  c.on(WebcastEvent.MEMBER, so(d => envia({ tipo: "entrou", ...pessoa(d) })));
  c.on(WebcastEvent.ROOM_USER, so(d => envia({ tipo: "publico", n: d.viewerCount || d.totalUser || 0 })));
  c.on(WebcastEvent.GIFT, so(d => {
    const det = d.giftDetails || {};
    const g = d.gift || {};
    // presentes em sequência: só conta quando a sequência termina
    const tipoPresente = g.type ?? det.giftType;
    if (tipoPresente === 1 && !d.repeatEnd) return;
    const ext = d.extendedGiftInfo || {};
    envia({
      tipo: "presente", ...pessoa(d),
      presente: g.name || det.giftName || ext.name || `Presente ${d.giftId}`,
      moedas: g.diamondCount || det.diamondCount || ext.diamond_count || 1,
      qtd: d.repeatCount || 1,
      // imagem oficial do presente (o jogo troca o emoji da coluna por ela)
      imagem: (det.giftImage && det.giftImage.giftPictureUrl) || (g.image && (g.image.urlList || g.image.url_list || [])[0])
        || (ext.image && (ext.image.url_list || [])[0]) || "",
    });
  }));
  c.on(ControlEvent.DISCONNECTED, so(() => {
    status("a live caiu ou terminou. Nova tentativa em 30 s.");
    tenta();
  }));
  c.on(WebcastEvent.STREAM_END, so(() => status("a live terminou.")));
}
