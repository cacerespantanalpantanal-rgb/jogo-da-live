// =====================================================================
//  CONFIGURAÇÃO DA CORRIDA  —  mude aqui os times, presentes e regras.
//  Depois de salvar, é só recarregar a página do jogo.
// =====================================================================
window.CONFIG = {
  titulo: "Quem Chega Primeiro?",

  // Visual: "pixel" (estilo videogame antigo) ou "liso" (desenho normal).
  // Também dá para trocar pelo endereço: ?estilo=liso ou ?estilo=pixel
  estilo: "pixel",

  // Os dois corredores. "tipo" = qual boneco desenhar: "vovo", "garoto" (e os antigos "lula", "bolsonaro", "topetao", "camarada").
  // "artigo" = como se fala: "pro Papai Lula", "pro Bolsomito". "palavras": o que o chat digita para torcer.
  times: [
    // 03/12/2026: PT x PL (camiseta vermelha 13 x camiseta branca 22), para testar numa conta de teste.
    { nome: "PT", tipo: "pt", cor: "#FF3B42", artigo: "o", curto: "PT", chamar: "PT", palavras: ["pt", "lula", "13", "vermelho", "papai"] },
    { nome: "PL", tipo: "pl", cor: "#2EB84F", artigo: "o", curto: "PL", chamar: "PL", palavras: ["pl", "bolsonaro", "bolso", "mito", "jair", "22", "branco"] },
    // Versão neutra (sem político):
    // { nome: "Vovô Foguete", tipo: "vovo",   cor: "#FF5A5F", artigo: "o", curto: "VOVÔ",   palavras: ["vovo", "foguete", "vermelho", "1"] },
    // { nome: "Garoto Turbo", tipo: "garoto", cor: "#2EB84F", artigo: "o", curto: "GAROTO", palavras: ["garoto", "turbo", "verde", "2"] },
    // { nome: "Papai Lula", tipo: "lula",      cor: "#FF5A5F", artigo: "o", curto: "LULA", chamar: "LULA", palavras: ["lula", "papai", "13", "pt"] },
    // { nome: "Bolsomito",  tipo: "bolsonaro", cor: "#2EB84F", artigo: "o", curto: "MITO", chamar: "BOLSONARO", palavras: ["bolso", "mito", "bozo", "jair", "22"] },
  ],

  // Engajamento (engaja.js), nos dois jogos. Tempos em segundos.
  engaja: {
    ligado: true,
    metaCurtidas: 500, metaPasso: 250,        // a meta cresce cada vez que é batida
    primeiroDesafio: 75, intervaloDesafio: 150, segundosDesafio: 30,
    pesoCurtida: 0.06, pesoComentario: 2,     // no desafio: ~33 toques valem o mesmo que 1 comentário
    segundosPalpite: 40,                      // palpite "1 ou 2" no começo de cada rodada
    lanceAposSegundos: 12, lanceIntervalo: 15 // lance automático se a live ficar parada
  },
  // JOGO DO DIA (só no modo futebol, futebol.html): antes de abrir a live, o Claude procura
  // o jogo de futebol do dia e coloca os dois times aqui. A corrida é sempre Vovô x Garoto.
  // Só nome e cores, sem escudo oficial.
  //   camisa / listra (cor das listras) / listras: "vertical" ou "horizontal" / calcao / meia
  // Horário de Brasília. A corrida vira futebol "antesMin" minutos antes (no fim de uma corrida)
  // e volta pra corrida "depoisMin" minutos depois do início do jogo. trocaCorrida: false desliga a troca.
  jogoDoDia: {
    ativo: true, trocaCorrida: true, antesMin: 60, depoisMin: 120,
    data: "2026-12-03", campeonato: "Copa do Mundo Sub-17", horario: "12:00", emoji: "⚽",
    fase: "Oitavas de final", local: "Doha, Catar", onde: "SporTV, SporTV2 e CazéTV",
    // aviso do jogo na tela: aparece a cada "cadaMin" minutos, por "segundos" segundos (?avisojogo=1 mostra logo)
    aviso: { cadaMin: 20, segundos: 25, primeiroSeg: 60 },
    times: [
      { nome: "Brasil",   camisa: "#FFDF00", calcao: "#1D3E9E", meia: "#FFFFFF", numero: "#009C3B", gola: "#009C3B", cor: "#FFDF00", palavras: ["brasil", "brazil", "selecao", "canarinho", "canarinhos"] },
      { nome: "Marrocos", camisa: "#C1272D", calcao: "#006233", meia: "#C1272D", numero: "#FFFFFF", gola: "#006233", cor: "#FF5A5F", artigo: "o", palavras: ["marrocos", "morocco", "maroc", "marroquino"] },
    ],
  },

  // Quem cada coisa empurra: 0 = Papai Lula, 1 = Bolsomito.
  curtidaPara: 0,          // toda curtida empurra o Papai Lula
  comentarioPara: 1,       // todo comentário empurra o Bolsomito

  distancia: 600,          // metros até a chegada
  velocidadeBase: 2.2,     // metros por segundo sem ajuda nenhuma (a corrida nunca para)
  impulsoMaximo: 18,       // limite de ajuda acumulada (evita corrida acabar rápido demais)
  segundosEntreCorridas: 15,
  tempoMaximo: 210,        // segundos (3min30): se ninguém chegar, ganha quem estiver na frente

  curtidaForca: 0.06,      // quanto cada curtida empurra
  legendaPresentes: { mostra: 0, esconde: 300 },   // lista do que cada presente faz (com preço). 0 = nunca mostra: o TikTok puniu a live por isso (03/12/2026)
  comentarioIntervaloSeg: 3, // cada pessoa empurra no máximo 1 comentário a cada 3 s (quem repete sem parar não domina)
  comentarioForca: 3,      // quanto cada comentário empurra (vale ~50 curtidas)
  comentarioNomeBonus: 1.5, // comentar o nome do personagem ("lula", "bolsonaro", "13", "22") vale 1,5x um comentário qualquer
  // A diferença de apoio é o que abre distância; apoio dos dois lados ao mesmo tempo quase não acelera a corrida.
  ganhoDiferenca: 0.9, ganhoComum: 0.2,
  // Live animada = corrida mais longa: segundos a mais por interação, até "maximo" (a chegada se afasta junto).
  tempoExtra: { comentario: 1, curtida: 0.03, seguir: 5, presente: 3, porMoeda: 0.5, maximo: 240, avisoCada: 30 },
  seguirForca: 1.5,        // seguir a live empurra quem está atrás

  // Meta coletiva: quando a soma de moedas da corrida chega aqui,
  // o time que está atrás ganha uma "chuva de turbo".
  metaMoedas: 100,

  // O QUE CADA PRESENTE FAZ depende SÓ do valor em moedas (nunca do corredor):
  // presentes de mesmo valor fazem a mesma coisa, e dentro de cada faixa
  // o mais caro dura/empurra mais.
  faixasPresente: [
    // "curto": o que aparece embaixo do desenho do presente nas colunas laterais ("LULA VELOZ")
    { de: 1,   acao: "impulso",   nome: "Impulso",         curto: "VELOZ",       forca: 2 },    // 1 a 4 moedas
    { de: 5,   acao: "turbo",     nome: "Turbo",           curto: "TURBO",       forca: 6 },    // 5 a 29
    { de: 30,  acao: "escorrega", nome: "Derruba o rival", curto: "ESCORREGA",   forca: 2.5 },  // 30 a 99
    { de: 100, acao: "turbo",     nome: "Turbo forte",     curto: "SUPER",       forca: 25 },   // 100 a 499
    { de: 500, acao: "mega",      nome: "MEGA",            curto: "MEGA",        forca: 25 },   // 500 ou mais: turbo forte + rival cai
  ],

  // PARES NA TELA: para cada efeito, um presente de cada corredor, com o MESMO valor.
  //   time: 0 = Papai Lula, 1 = Bolsomito. O nome é em inglês, como o TikTok envia.
  //   (se trocar um, troque o par por outro de mesmo valor; a lista com valores está em presentes-tiktok.js)
  presentes: {
    "Rose":                { rotulo: "Rosa",              icone: "🌹", time: 0 },  // 1 moeda
    "Ice Cream Cone":      { rotulo: "Sorvete",           icone: "🍦", time: 1 },  // 1 moeda
    "Hi Bear":             { rotulo: "Ursinho",           icone: "🐻", time: 0 },  // 10 moedas
    "Friendship Necklace": { rotulo: "Colar da amizade",  icone: "📿", time: 1 },  // 10 moedas
    "Doughnut":            { rotulo: "Rosquinha",         icone: "🍩", time: 0 },  // 30 moedas
    "Capybara":            { rotulo: "Capivara",          icone: "🦫", time: 1 },  // 30 moedas
    "Hand Heart":          { rotulo: "Mão de coração",    icone: "🫶", time: 0 },  // 100 moedas
    "Confetti":            { rotulo: "Confete",           icone: "🎉", time: 1 },  // 100 moedas
    "Money Gun":           { rotulo: "Arma de dinheiro",  icone: "💸", time: 0 },  // 500 moedas
    "Gem Gun":             { rotulo: "Arma de joias",     icone: "💎", time: 1 },  // 500 moedas
  },
  // Todos os outros presentes do TikTok também valem, pela mesma tabela de valor;
  // o lado de cada um é fixo (metade para cada corredor) e o aviso na tela diz para quem foi.

  // Musiquinha de fundo (videogame, feita pelo próprio jogo). false desliga.
  // Também dá para desligar pelo endereço: ?musica=0
  musica: true,
  volumeMusica: 0.16,      // 0 a 1

  // Voz lendo os presentes (também pode ligar com ?voz=1 no endereço).
  voz: false,

  // Tremor de tela nos efeitos grandes: 0 = desligado, 1 = normal.
  // (?calmo=1 no endereço desliga tremor e piscadas)
  tremor: 1,

  // ---------- FUTEBOL (futebol.html) ----------
  // Sem jogo do dia ativo, cada partida sorteia um clássico brasileiro desta lista (não repete os últimos).
  // Camisas aproximadas, sem escudo oficial (o escudinho é só a cor e a inicial).
  // "palavras": o que a pessoa pode comentar para torcer pelo time.
  // "fora": uniforme usado quando as duas camisas ficam parecidas.
  futebol: {
    // O que cada presente faz NO FUTEBOL (a corrida usa faixasPresente, lá em cima).
    // "chance" = chance de gol do pênalti antes do chat digitar GOL (cada GOL soma 3%, até 95%).
    faixas: [
      { de: 1,   acao: "chute",     nome: "Chute" },
      { de: 5,   acao: "arrancada", nome: "Arrancada" },
      { de: 10,  acao: "falta",     nome: "Falta" },
      { de: 30,  acao: "penalti",   nome: "Pênalti" },
      { de: 100, acao: "penalti",   nome: "Pênalti 70%", chance: 0.7 },
      { de: 500, acao: "golaco",    nome: "Golaço" },
    ],
    classicos: (() => {
      const t = {
        flamengo:    { nome: "Flamengo", camisa: "#C8102E", listra: "#111111", listras: "horizontal", calcao: "#FFFFFF", meia: "#C8102E", numero: "#FFFFFF", gola: "#111111", cor: "#E5383B", palavras: ["flamengo", "mengo", "mengao", "fla"] },
        fluminense:  { nome: "Fluminense", camisa: "#7A1E2E", listra: "#00843D", calcao: "#FFFFFF", meia: "#FFFFFF", numero: "#FFFFFF", gola: "#FFFFFF", cor: "#C23A55", palavras: ["fluminense", "flu", "nense"] },
        corinthians: { nome: "Corinthians", camisa: "#F4F4F4", calcao: "#111111", meia: "#111111", numero: "#111111", gola: "#111111", cor: "#F4F4F4", palavras: ["corinthians", "corintians", "timao", "coringao"],
                       fora: { camisa: "#111111", calcao: "#FFFFFF", meia: "#111111", numero: "#FFFFFF", gola: "#FFFFFF", cor: "#BDBDBD" } },
        palmeiras:   { nome: "Palmeiras", camisa: "#006437", calcao: "#FFFFFF", meia: "#006437", numero: "#FFFFFF", gola: "#FFFFFF", cor: "#2EB84F", palavras: ["palmeiras", "verdao", "porco", "palestra"] },
        saopaulo:    { nome: "São Paulo", camisa: "#F4F4F4", calcao: "#FFFFFF", meia: "#F4F4F4", numero: "#E31B23", gola: "#E31B23", cor: "#E31B23", palavras: ["sao paulo", "spfc", "soberano", "tricolor paulista"],
                       fora: { camisa: "#E31B23", listra: "#111111", calcao: "#111111", meia: "#111111", numero: "#FFFFFF", gola: "#FFFFFF" } },
        santos:      { nome: "Santos", camisa: "#F4F4F4", calcao: "#F4F4F4", meia: "#F4F4F4", numero: "#111111", gola: "#111111", cor: "#E0E0E0", palavras: ["santos", "peixe", "santista"],
                       fora: { camisa: "#111111", listra: "#FFFFFF", calcao: "#111111", meia: "#111111", numero: "#FFFFFF", gola: "#FFFFFF", cor: "#BDBDBD" } },
        gremio:      { nome: "Grêmio", camisa: "#0D80BF", listra: "#111111", calcao: "#111111", meia: "#FFFFFF", numero: "#FFFFFF", gola: "#FFFFFF", cor: "#3AA0E0", palavras: ["gremio", "imortal", "tricolor gaucho"] },
        inter:       { nome: "Internacional", camisa: "#E30613", calcao: "#FFFFFF", meia: "#E30613", numero: "#FFFFFF", gola: "#FFFFFF", cor: "#FF3B3B", palavras: ["internacional", "inter", "colorado"] },
        vasco:       { nome: "Vasco", camisa: "#111111", calcao: "#111111", meia: "#111111", numero: "#FFFFFF", gola: "#FFFFFF", cor: "#F4F4F4", palavras: ["vasco", "vascao", "gigante da colina"] },
        botafogo:    { nome: "Botafogo", camisa: "#111111", listra: "#FFFFFF", calcao: "#111111", meia: "#888888", numero: "#FFFFFF", gola: "#FFFFFF", cor: "#F4F4F4", palavras: ["botafogo", "fogao", "glorioso"] },
        cruzeiro:    { nome: "Cruzeiro", camisa: "#1B3F94", calcao: "#FFFFFF", meia: "#FFFFFF", numero: "#FFFFFF", gola: "#FFFFFF", cor: "#3B6FE0", palavras: ["cruzeiro", "cabuloso", "raposa"] },
        atletico:    { nome: "Atlético-MG", camisa: "#111111", listra: "#FFFFFF", calcao: "#111111", meia: "#111111", numero: "#FFFFFF", gola: "#FFFFFF", cor: "#F4F4F4", palavras: ["atletico", "galo", "atletico mineiro"] },
      };
      return [
        [t.flamengo, t.fluminense], [t.corinthians, t.palmeiras], [t.gremio, t.inter], [t.flamengo, t.vasco],
        [t.saopaulo, t.corinthians], [t.cruzeiro, t.atletico], [t.palmeiras, t.saopaulo], [t.flamengo, t.palmeiras],
        [t.santos, t.corinthians], [t.botafogo, t.flamengo],
      ];
    })(),
  },
};
