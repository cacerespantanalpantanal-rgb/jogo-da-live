// Atualização automática do jogo.
// A "fonte" (em atualizacao.json) é um endereço na internet com o versao.json mais novo e os arquivos do jogo.
// Só troca arquivos cujo conteúdo mudou, confere cada um pelo código (sha256) antes de trocar,
// e nunca mexe em minha-config.json (o @ de cada sócio).

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const RAIZ = __dirname;
const TEMP = path.join(RAIZ, ".atualizacao");
const SERVIDOR = new Set(["servidor.js", "atualizar.js", "package.json"]);

const le = (f, padrao) => { try { return JSON.parse(fs.readFileSync(path.join(RAIZ, f), "utf8")); } catch { return padrao; } };
const hash = buf => crypto.createHash("sha256").update(buf).digest("hex");
const fonte = () => String(process.env.FONTE_ATUALIZACAO || le("atualizacao.json", {}).fonte || "").replace(/\/+$/, "");
const seguro = nome => !nome.includes("..") && !path.isAbsolute(nome) && !/^(node_modules|node[\\/]|minha-config\.json|\.atualizacao)/.test(nome);

function versaoLocal() { return le("versao.json", {}).versao || "dev"; }

async function baixa(url) {
  const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`a internet respondeu ${r.status} em ${url.split("/").pop()}`);
  return Buffer.from(await r.arrayBuffer());
}

async function manifesto() {
  const f = fonte();
  if (!f) throw new Error("a fonte de atualização ainda não foi configurada");
  return JSON.parse((await baixa(`${f}/versao.json?t=${Date.now()}`)).toString("utf8"));
}

async function verifica() {
  const m = await manifesto();
  const atual = versaoLocal();
  return { atual, nova: m.versao, temNova: m.versao !== atual, notas: m.notas || "" };
}

async function aplica() {
  const m = await manifesto();
  const f = fonte();
  const mudou = Object.entries(m.arquivos || {}).filter(([nome, h]) => {
    if (!seguro(nome)) return false;
    try { return hash(fs.readFileSync(path.join(RAIZ, nome))) !== h; } catch { return true; }
  });
  fs.rmSync(TEMP, { recursive: true, force: true });
  // 1) baixa tudo para uma pasta temporária e confere; se algo falhar, nada é trocado
  for (const [nome, h] of mudou) {
    const buf = await baixa(`${f}/${nome.split("/").map(encodeURIComponent).join("/")}?v=${h.slice(0, 12)}`);
    if (hash(buf) !== h) throw new Error(`o arquivo ${nome} chegou errado; tente de novo`);
    const dest = path.join(TEMP, nome);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, buf);
  }
  // 2) troca os arquivos
  for (const [nome] of mudou) {
    const dest = path.join(RAIZ, nome);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(TEMP, nome), dest);
  }
  fs.writeFileSync(path.join(RAIZ, "versao.json"), JSON.stringify({ versao: m.versao, notas: m.notas || "", arquivos: m.arquivos }, null, 2));
  fs.rmSync(TEMP, { recursive: true, force: true });
  return { versao: m.versao, trocados: mudou.map(([n]) => n), trocouServidor: mudou.some(([n]) => SERVIDOR.has(n)) };
}

module.exports = { versaoLocal, verifica, aplica, hash };
