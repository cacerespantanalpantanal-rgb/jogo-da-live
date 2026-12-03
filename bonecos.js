// =====================================================================
//  BONECOS: personagens desenhados em partes (coxa, canela, braço,
//  antebraço, tronco, cabeça) para as pernas e braços mexerem de verdade.
//  Visto de lado, olhando para a direita. O quadril fica no ponto (0, 0);
//  os pés tocam o chão em y = 124.
// =====================================================================
(() => {
  const TIPOS = {
    topetao: {
      pele: "#F2A65A", peleEsc: "#D9884A", paleto: "#1F2A55", calca: "#1A2347",
      gravata: "#D62828", gravataLonga: true, gordo: true,
    },
    camarada: {
      pele: "#F2D3B8", peleEsc: "#DDB596", paleto: "#3A3D45", calca: "#2B2D33",
      gravata: "#2E4A7D", gravataLonga: false, gordo: false,
    },
    // barba e cabelo brancos, terno escuro, gravata vermelha, mais encorpado
    lula: {
      pele: "#D9A07A", peleEsc: "#B9805C", paleto: "#232B3D", calca: "#1C2232",
      gravata: "#D62828", gravataLonga: true, gordo: true,
      broche: `<path transform="translate(10,-80)" d="M0 -5 L1.5 -1.5 L5 -1.5 L2.2 1 L3.2 4.6 L0 2.5 L-3.2 4.6 L-2.2 1 L-5 -1.5 L-1.5 -1.5Z" fill="#E8242B"/>`,
    },
    // Vovô Foguete: careca com tufos brancos, bigodão, óculos redondos, faixa na testa, agasalho vermelho
    vovo: {
      pele: "#EDBB94", peleEsc: "#CF9A72", paleto: "#D9302F", calca: "#B8242A",
      agasalho: true, listra: "#FFFFFF", tenis: "#F4F4F4", gordo: false,
    },
    // Garoto Turbo: jovem de cabelo espetado, sorrisão, sardas, agasalho verde
    garoto: {
      pele: "#C98D62", peleEsc: "#A9714A", paleto: "#1E9E45", calca: "#167A35",
      agasalho: true, listra: "#FFFFFF", tenis: "#F4F4F4", gordo: false,
    },
    // PT x PL: rosto do Lula / Bolsonaro, de camiseta do partido (vermelha 13 / branca 22), jeans e tênis.
    pt: {
      rosto: "lula", pele: "#D9A07A", peleEsc: "#B9805C", paleto: "#D9232B", calca: "#2B4A7A",
      camiseta: true, estampa: "#FFFFFF", gola: "#A8161D", num: "13", tenis: "#F4F4F4", gordo: false,
    },
    pl: {
      rosto: "bolsonaro", pele: "#F1C7A2", peleEsc: "#D9A882", paleto: "#F7F7F4", calca: "#2B4A7A",
      camiseta: true, estampa: "#0B7A3B", estampa2: "#F6C800", gola: "#1E5FB4", num: "22", tenis: "#F4F4F4", gordo: false,
    },
    // cabelo escuro de lado, sem barba, terno azul-marinho, camisa branca, gravata verde
    bolsonaro: {
      pele: "#F1C7A2", peleEsc: "#D9A882", paleto: "#1E2B4A", calca: "#18223B",
      gravata: "#1E8F3E", gravataLonga: true, gordo: false,
      broche: `<g transform="translate(6,-82)"><rect x="-6" y="-4" width="12" height="8" fill="#009C3B"/><path d="M-4 0 L0 -3 L4 0 L0 3Z" fill="#FFDF00"/><circle r="1.6" fill="#002776"/></g>`,
    },
  };

  // ---------- jogador de futebol: contorno escuro, rosto com olho, cabelos variados ----------
  const OL = "#1B1410";
  function cabecaJog(c) {
    const cab = c.cabelo || "#2B211B", sombra = "#0E0A08";
    const estilos = {
      curto: `<path d="M-31 10 Q-37 -28 -6 -35 Q24 -39 34 -14 Q22 -21 8 -20 Q-10 -18 -18 -4 Q-21 4 -22 12 Z" fill="${cab}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
              <path d="M-14 -28 Q4 -34 22 -27" stroke="#fff" stroke-width="3" fill="none" opacity=".18" stroke-linecap="round"/>`,
      topete: `<path d="M-31 10 Q-37 -26 -8 -33 Q6 -48 26 -40 Q40 -34 38 -16 Q24 -22 8 -20 Q-10 -18 -18 -4 Q-21 4 -22 12 Z" fill="${cab}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
              <path d="M4 -40 Q20 -44 32 -34" stroke="#fff" stroke-width="3" fill="none" opacity=".2" stroke-linecap="round"/>`,
      afro: `<g stroke="${OL}" stroke-width="3"><circle cx="-14" cy="-14" r="22" fill="${cab}"/><circle cx="6" cy="-26" r="20" fill="${cab}"/><circle cx="24" cy="-22" r="13" fill="${cab}"/><circle cx="-26" cy="4" r="12" fill="${cab}"/></g>
              <g fill="${cab}"><circle cx="-14" cy="-14" r="19"/><circle cx="6" cy="-26" r="17"/><circle cx="24" cy="-22" r="10"/><circle cx="-26" cy="4" r="9"/><circle cx="-4" cy="-10" r="16"/></g>
              <g fill="#fff" opacity=".12"><circle cx="2" cy="-34" r="5"/><circle cx="-16" cy="-28" r="4"/></g>`,
      raspado: `<path d="M-30 8 Q-34 -26 -4 -32 Q22 -35 31 -16 Q20 -20 6 -19 Q-10 -17 -18 -4 Q-20 2 -21 8 Z" fill="${cab}" opacity=".7"/>`,
      rabo: `<path d="M-31 10 Q-37 -28 -6 -35 Q24 -39 34 -14 Q22 -21 8 -20 Q-10 -18 -18 -4 Q-21 4 -22 12 Z" fill="${cab}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
              <path d="M-30 -10 Q-48 -6 -46 14 Q-40 6 -32 4 Z" fill="${cab}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`,
    };
    return `
      <ellipse cx="3" cy="3" rx="32" ry="33" fill="${OL}"/>
      <ellipse cx="3" cy="3" rx="29.5" ry="30.5" fill="${c.pele}"/>
      <path d="M10 16 Q16 34 30 30 Q38 26 35 12 Z" fill="${c.pele}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-24 16 Q-10 34 12 32" stroke="${c.peleEsc}" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/>
      <ellipse cx="-7" cy="4" rx="7" ry="9.5" fill="${c.pele}" stroke="${OL}" stroke-width="2.5"/>
      <path d="M-8 0 q-3 4 0 8" stroke="${c.peleEsc}" stroke-width="2.5" fill="none"/>
      <g class="cabelo">${estilos[c.estilo] || estilos.curto}</g>
      <path d="M12 -11 q8 -5 17 -1" stroke="${c.estilo === "raspado" ? sombra : cab}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="21" cy="-1" rx="5.5" ry="5.2" fill="#fff"/>
      <circle cx="23" cy="-0.5" r="3" fill="${OL}"/><circle cx="24" cy="-1.6" r="1" fill="#fff"/>
      <path d="M30 -4 Q41 6 35 13 Q32 15 29 11" fill="${c.pele}" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M20 21 q7 3 12 -2" stroke="#7A3B2E" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="13" cy="10" rx="5" ry="3.5" fill="#E07A5F" opacity=".35"/>`;
  }

  function cabeca(tipo) {
    const c = TIPOS[tipo];
    if (c.jogador) return cabecaJog(c);
    if (c.rosto) return cabeca(c.rosto);
    if (tipo === "topetao") return `
      <ellipse cx="14" cy="22" rx="22" ry="14" fill="${c.pele}"/>
      <circle r="34" fill="${c.pele}"/>
      <ellipse cx="-6" cy="4" rx="8" ry="11" fill="${c.peleEsc}"/>
      <ellipse cx="20" cy="-3" rx="4.5" ry="3" fill="#2a1a10"/>
      <path d="M12 -13 q10 -5 19 0" stroke="#D9A93B" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M31 -6 q10 7 2 13" fill="${c.pele}" stroke="${c.peleEsc}" stroke-width="2"/>
      <ellipse cx="27" cy="18" rx="5.5" ry="4.5" fill="#A0442C"/>
      <g class="cabelo">
        <path d="M-35 6 Q-42 -40 -2 -45 Q38 -49 52 -18 Q42 -26 30 -24 Q14 -22 4 -15 Q-14 -18 -26 -2 Z"
              fill="#F4D35E" stroke="#D9A93B" stroke-width="3" stroke-linejoin="round"/>
        <path d="M-20 -30 Q8 -40 40 -26" stroke="#FBE7A1" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>
      </g>`;
    if (tipo === "vovo") return `
      <ellipse cx="4" cy="4" rx="33" ry="33" fill="${c.pele}"/>
      <ellipse cx="4" cy="-21" rx="15" ry="6" fill="#fff" opacity=".35"/>
      <g class="cabelo">
        <path d="M-31 18 Q-38 -4 -27 -18 Q-20 -24 -12 -22 Q-20 -12 -20 2 Q-20 10 -16 18 Z" fill="#F2F2EC" stroke="#C9C9C2" stroke-width="2"/>
        <path d="M-33 -4 Q4 -22 38 -9 L37 -1 Q4 -13 -32 4 Z" fill="#D9302F"/>
        <path d="M-32 -1 Q4 -17 37 -5" stroke="#fff" stroke-width="2.5" fill="none"/>
      </g>
      <ellipse cx="-8" cy="7" rx="7" ry="9.5" fill="${c.peleEsc}"/>
      <ellipse cx="-8" cy="7" rx="3.5" ry="5.5" fill="#B57F58"/>
      <ellipse cx="14" cy="14" rx="6" ry="4" fill="#E8826A" opacity=".55"/>
      <path d="M15 -14 q10 -6 21 -1" stroke="#F2F2EC" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="25" cy="1" r="8.5" fill="#fff" fill-opacity=".25" stroke="#2A1A10" stroke-width="3"/>
      <path d="M16 0 L-2 -2" stroke="#2A1A10" stroke-width="2.5"/>
      <circle cx="27" cy="1" r="2.8" fill="#2A1A10"/>
      <path d="M33 -1 Q47 6 42 15 Q38 18 33 13" fill="${c.pele}" stroke="${c.peleEsc}" stroke-width="2.5"/>
      <path d="M14 20 Q22 11 33 15 Q44 10 50 20 Q44 29 34 22 Q24 29 14 20 Z" fill="#F7F7F2" stroke="#C8C8C1" stroke-width="2"/>
      <path d="M27 29 q6 5 13 0" stroke="#7A3B2E" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (tipo === "garoto") return `
      <ellipse cx="3" cy="3" rx="30" ry="32" fill="${c.pele}"/>
      <path d="M8 18 Q14 33 29 30 Q37 26 35 14 Z" fill="${c.pele}"/>
      <ellipse cx="-8" cy="5" rx="7" ry="9.5" fill="${c.peleEsc}"/>
      <ellipse cx="-8" cy="5" rx="3.5" ry="5.5" fill="#8E5C38"/>
      <g class="cabelo">
        <path d="M-30 12 L-37 -12 L-25 -10 L-30 -32 L-13 -23 L-10 -44 L2 -29 L12 -46 L18 -28 L34 -40 L31 -20 L44 -18 L33 -9 Q20 -19 4 -17 Q-13 -14 -19 0 Q-21 6 -21 12 Z"
              fill="#3B2416" stroke="#24150C" stroke-width="2" stroke-linejoin="round"/>
        <path d="M-6 -34 L0 -24 M12 -38 L14 -26 M26 -32 L24 -22" stroke="#7A5236" stroke-width="3" stroke-linecap="round"/>
      </g>
      <path d="M14 -9 q8 -5 17 -1" stroke="#3B2416" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="22" cy="1" rx="5.5" ry="6.2" fill="#fff"/>
      <circle cx="24" cy="1.5" r="3.2" fill="#2A1A10"/><circle cx="25" cy="0.2" r="1.1" fill="#fff"/>
      <path d="M31 -3 Q40 6 35 12 Q32 14 29 11" fill="${c.pele}" stroke="${c.peleEsc}" stroke-width="2.5"/>
      <path d="M17 18 Q28 30 39 17 Z" fill="#fff" stroke="#6E2E22" stroke-width="2.5" stroke-linejoin="round"/>
      <g fill="#8E5C38" opacity=".8"><circle cx="11" cy="10" r="1.4"/><circle cx="15" cy="13" r="1.4"/><circle cx="9" cy="14" r="1.2"/></g>`;
    // Lula: careca em cima, cabelo branco só dos lados e atrás, barba branca cheia,
    // bigodão, sobrancelha grossa grisalha, nariz grande e bochecha corada.
    if (tipo === "lula") return `
      <ellipse cx="4" cy="6" rx="34" ry="33" fill="${c.pele}"/>
      <ellipse cx="2" cy="-20" rx="16" ry="7" fill="#fff" opacity=".22"/>
      <path d="M-4 -26 q10 -3 20 0" stroke="${c.peleEsc}" stroke-width="2" fill="none" opacity=".6"/>
      <path d="M-2 -19 q9 -3 17 0" stroke="${c.peleEsc}" stroke-width="2" fill="none" opacity=".5"/>
      <g class="cabelo">
        <path d="M-31 18 Q-38 -6 -26 -22 Q-16 -31 -4 -31 Q-14 -24 -18 -14 Q-20 -2 -16 16 Z" fill="#D9D9D3" stroke="#AEAEA7" stroke-width="2"/>
        <path d="M-28 4 q-2 -10 3 -18" stroke="#F4F4EF" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>
      <ellipse cx="-8" cy="4" rx="7" ry="10" fill="${c.peleEsc}"/>
      <ellipse cx="-8" cy="4" rx="3.5" ry="6" fill="#9E6A4C"/>
      <path d="M-15 8 Q-18 40 6 47 Q30 52 42 30 Q44 22 40 18 Q32 22 24 20 Q14 22 8 16 Q0 12 -4 4 Z"
            fill="#ECECE6" stroke="#B9B9B2" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M-8 22 q4 14 16 20" stroke="#C8C8C1" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M8 30 q8 8 20 6" stroke="#C8C8C1" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="25" cy="8" rx="7" ry="5" fill="#E08A6E" opacity=".6"/>
      <path d="M16 15 Q28 8 44 16 Q38 23 28 21 Q20 22 16 15 Z" fill="#F7F7F2" stroke="#B9B9B2" stroke-width="2"/>
      <path d="M30 24 q6 2 10 -1" stroke="#7A3B2E" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M13 -10 q11 -7 22 -1" stroke="#A9A9A2" stroke-width="6.5" fill="none" stroke-linecap="round"/>
      <path d="M14 -12 q10 -5 19 -1" stroke="#E4E4DE" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="25" cy="-2" rx="4" ry="3.2" fill="#2a1a10"/>
      <circle cx="26.5" cy="-3" r="1.2" fill="#fff"/>
      <path d="M17 3 q-4 2 -5 5" stroke="${c.peleEsc}" stroke-width="2" fill="none"/>
      <path d="M33 -6 Q48 2 44 12 Q40 16 33 12" fill="${c.pele}" stroke="${c.peleEsc}" stroke-width="2.5"/>`;
    // Bolsonaro: rosto mais comprido, queixo marcado, cabelo escuro curto repartido
    // de lado com fios brancos nas têmporas, sobrancelha reta e grossa, meio sorriso.
    if (tipo === "bolsonaro") return `
      <ellipse cx="3" cy="2" rx="30" ry="34" fill="${c.pele}"/>
      <path d="M8 18 Q14 34 30 30 Q38 26 36 14 Z" fill="${c.pele}"/>
      <path d="M10 26 Q20 35 32 29" stroke="${c.peleEsc}" stroke-width="2.5" fill="none" opacity=".8"/>
      <ellipse cx="-8" cy="4" rx="7" ry="10" fill="${c.peleEsc}"/>
      <ellipse cx="-8" cy="4" rx="3.5" ry="6" fill="#C9906E"/>
      <path d="M12 10 q4 10 10 12" stroke="${c.peleEsc}" stroke-width="2" fill="none" opacity=".7"/>
      <path d="M20 20 q8 4 14 -3" stroke="#8E4A3C" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M34 17 l3 -3" stroke="#8E4A3C" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M12 -12 L34 -12" stroke="#2A2522" stroke-width="6" stroke-linecap="round"/>
      <path d="M19 -4 q5 -3 10 0" stroke="#2a1a10" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M31 -6 Q42 6 38 14 Q34 16 30 12" fill="${c.pele}" stroke="${c.peleEsc}" stroke-width="2.5"/>
      <g class="cabelo">
        <path d="M-30 10 Q-38 -30 -6 -38 Q22 -44 36 -22 Q34 -18 28 -20 Q12 -26 -2 -22 Q-16 -18 -20 -6 Q-22 2 -22 10 Z"
              fill="#2F2B28" stroke="#1E1B19" stroke-width="2" stroke-linejoin="round"/>
        <path d="M-2 -36 Q-6 -28 -4 -22" stroke="#5A544F" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M2 -33 Q18 -37 32 -24" stroke="#4A4541" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M-27 4 Q-30 -8 -24 -16" stroke="#A8A29C" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M-21 -2 Q-22 -8 -19 -12" stroke="#8C8680" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>`;
    return `
      <circle r="31" fill="${c.pele}"/>
      <path d="M8 10 q10 10 20 4" fill="none" stroke="${c.peleEsc}" stroke-width="3" opacity=".7"/>
      <ellipse cx="-6" cy="4" rx="7" ry="10" fill="${c.peleEsc}"/>
      <path d="M-31 10 Q-35 -22 -16 -30 Q-8 -32 -1 -31 Q-20 -24 -23 10 Z" fill="${c.cabelo || "#C8A57A"}"/>
      <path d="M-8 -30 q12 -4 24 0" stroke="${c.cabelo || "#C8A57A"}" stroke-width="3" fill="none" opacity=".55"/>
      <ellipse cx="2" cy="-21" rx="13" ry="5" fill="#fff" opacity=".35"/>
      <path d="M15 -3 h10" stroke="#2a1a10" stroke-width="4" stroke-linecap="round"/>
      <path d="M12 -11 q8 -3 15 1" stroke="#A88A62" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M29 -7 q8 8 0 13" fill="${c.pele}" stroke="${c.peleEsc}" stroke-width="2"/>
      <path d="M17 16 q6 1 11 -2" stroke="#9C5A4A" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }

  const bracoJog = c => `
    <g transform="translate(4,-86)"><g class="sup">
      <rect x="-10" y="-4" width="20" height="52" rx="10" fill="${c.pele}" stroke="${OL}" stroke-width="3"/>
      <path d="M-13 -8 Q-13 -14 0 -14 Q13 -14 13 -8 L13 20 Q13 24 9 24 L-9 24 Q-13 24 -13 20 Z" fill="${c.paleto}" stroke="${OL}" stroke-width="3"/>
      <rect x="-12" y="17" width="24" height="5" fill="${c.gola || "#fff"}"/>
      <g transform="translate(0,46)"><g class="ant">
        <rect x="-9" y="-4" width="18" height="44" rx="9" fill="${c.luva ? c.paleto : c.pele}" stroke="${OL}" stroke-width="3"/>
        <circle cx="1" cy="47" r="${c.luva ? 14 : 10.5}" fill="${c.luva || c.pele}" stroke="${OL}" stroke-width="3"/>
        ${c.luva ? `<rect x="-12" y="38" width="26" height="5" fill="#fff" opacity=".5"/>` : ""}
      </g></g>
    </g></g>`;
  // camiseta: manga curta da cor da camisa, resto do braço de pele
  const bracoCamiseta = c => `
    <g transform="translate(4,-86)"><g class="sup">
      <rect x="-10" y="-4" width="20" height="52" rx="10" fill="${c.pele}"/>
      <path d="M-13 -8 Q-13 -14 0 -14 Q13 -14 13 -8 L13 20 Q13 24 9 24 L-9 24 Q-13 24 -13 20 Z" fill="${c.paleto}"/>
      <rect x="-13" y="18" width="26" height="5" fill="${c.gola}"/>
      <g transform="translate(0,46)"><g class="ant">
        <rect x="-9" y="-4" width="18" height="44" rx="9" fill="${c.pele}"/>
        <circle cx="1" cy="47" r="10.5" fill="${c.pele}"/>
      </g></g>
    </g></g>`;
  const braco = c => c.jogador ? bracoJog(c) : c.camiseta ? bracoCamiseta(c) : `
    <g transform="translate(4,-86)"><g class="sup">
      <rect x="-11" y="-6" width="22" height="54" rx="11" fill="${c.paleto}"/>
      ${c.listra ? `<rect x="5" y="-2" width="4" height="48" fill="${c.listra}"/>` : ""}
      <g transform="translate(0,46)"><g class="ant">
        <rect x="-10" y="-4" width="20" height="44" rx="10" fill="${c.jogador ? c.pele : c.paleto}"/>
        ${c.listra ? `<rect x="4" y="-2" width="4" height="36" fill="${c.listra}"/>` : ""}
        ${c.jogador ? "" : `<rect x="-10" y="34" width="20" height="8" rx="3" fill="#fff"/>`}
        <circle cx="0" cy="50" r="11" fill="${c.pele}"/>
      </g></g>
    </g></g>`;

  const pernaJog = c => `
    <g class="sup">
      <rect x="-12" y="-4" width="24" height="64" rx="11" fill="${c.pele}" stroke="${OL}" stroke-width="3"/>
      <path d="M-16 -10 L16 -10 L17 26 Q17 30 13 30 L-13 30 Q-17 30 -17 26 Z" fill="${c.calca}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="9" y="-8" width="5" height="36" fill="${c.gola || "#fff"}" opacity=".85"/>
      <g transform="translate(0,60)"><g class="ant">
        <rect x="-11" y="-6" width="22" height="16" rx="8" fill="${c.pele}" stroke="${OL}" stroke-width="3"/>
        <rect x="-11" y="4" width="22" height="52" rx="6" fill="${c.meia || "#fff"}" stroke="${OL}" stroke-width="3"/>
        <rect x="-10" y="10" width="20" height="6" fill="${c.gola || "#fff"}" opacity=".8"/>
        <path d="M-13 50 h28 q15 0 15 10 q0 8 -10 8 h-33 z" fill="${c.chuteira || "#15151A"}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M-6 54 h18" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>
        <g fill="${OL}"><rect x="-8" y="67" width="5" height="4"/><rect x="4" y="67" width="5" height="4"/><rect x="18" y="66" width="5" height="4"/></g>
      </g></g>
    </g>`;
  const perna = c => c.jogador ? pernaJog(c) : `
    <g class="sup">
      <rect x="-13" y="-4" width="26" height="66" rx="12" fill="${c.jogador ? c.pele : c.calca}"/>
      ${c.jogador ? `<rect x="-14" y="-6" width="28" height="34" rx="8" fill="${c.calca}"/>` : ""}
      ${c.listra ? `<rect x="6" y="-2" width="4" height="62" fill="${c.listra}"/>` : ""}
      <g transform="translate(0,60)"><g class="ant">
        <rect x="-11" y="-4" width="22" height="60" rx="10" fill="${c.jogador ? c.meia || "#fff" : c.calca}"/>
        ${c.jogador ? `<rect x="-11" y="-4" width="22" height="16" rx="8" fill="${c.pele}"/>` : ""}
        ${c.listra ? `<rect x="5" y="-2" width="4" height="54" fill="${c.listra}"/>` : ""}
        <path d="M-12 52 h30 q14 0 14 10 q0 8 -10 8 h-34 z" fill="${c.jogador ? c.chuteira || "#15151A" : c.tenis || "#15151A"}"/>
        ${c.tenis ? `<path d="M-12 66 h34" stroke="#C9C9C9" stroke-width="4"/><path d="M0 56 h10" stroke="${c.paleto}" stroke-width="3" stroke-linecap="round"/>` : ""}
      </g></g>
    </g>`;

  function tronco(tipo) {
    const c = TIPOS[tipo];
    if (c.jogador) {
      const L = c.listra, W = 50;
      let listras = "";
      if (L && c.listras === "horizontal") for (let y = -84; y < 8; y += 24) listras += `<rect x="-24" y="${y}" width="${W}" height="11" fill="${L}"/>`;
      else if (L) for (let x = -16; x < 26; x += 14) listras += `<rect x="${x}" y="-100" width="7" height="108" fill="${L}"/>`;
      const forma = "M-24 -86 Q-24 -102 -8 -102 L12 -102 Q28 -102 28 -86 L27 4 Q27 10 21 10 L-18 10 Q-24 10 -24 4 Z";
      const camisa = `<clipPath id="cam${tipo}"><path d="${forma}"/></clipPath>
        <path d="${forma}" fill="${c.paleto}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>
        <g clip-path="url(#cam${tipo})">${listras}
          <rect x="-26" y="-104" width="12" height="116" fill="#000" opacity=".16"/>
          <rect x="16" y="-104" width="6" height="116" fill="#fff" opacity=".14"/>
          <rect x="-26" y="2" width="56" height="10" fill="#000" opacity=".12"/></g>
        <path d="${forma}" fill="none" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M4 -102 L13 -90 L22 -102" stroke="${c.gola || "#fff"}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <text x="0" y="-46" font-size="28" font-weight="900" font-family="Arial Black,Arial" fill="${c.numero || "#fff"}" stroke="${OL}" stroke-width="2" paint-order="stroke" text-anchor="middle">${c.num || 10}</text>`;
      return `<rect x="0" y="-122" width="20" height="26" fill="${c.pele}" stroke="${OL}" stroke-width="3"/>${camisa}
      <g transform="translate(8,-140)"><g class="cabeca">${cabeca(tipo)}<text class="estrelas" x="-30" y="-46" font-size="40">💫</text></g></g>`;
    }
    // camiseta do partido: gola redonda, estrela ou faixa, número grande nas costas/peito
    if (c.camiseta) {
      const estrela = "M0 -16 L4.7 -5 L16 -5 L7 2 L10 14 L0 7 L-10 14 L-7 2 L-16 -5 L-4.7 -5Z";
      const marca = c.estampa2
        ? `<rect x="-24" y="-30" width="50" height="7" fill="${c.estampa}"/><rect x="-24" y="-23" width="50" height="5" fill="${c.estampa2}"/>`
        : `<path transform="translate(4,-78) scale(.9)" d="${estrela}" fill="${c.estampa}"/>`;
      return `
      <rect x="-24" y="-100" width="50" height="108" rx="16" fill="${c.paleto}"/>
      <rect x="-24" y="-100" width="12" height="108" rx="6" fill="#000" opacity=".12"/>
      ${marca}
      <text x="3" y="${c.estampa2 ? -40 : -36}" font-size="${c.estampa2 ? 34 : 26}" font-weight="900" font-family="Arial Black,Arial" fill="${c.estampa2 ? c.estampa : c.estampa}" text-anchor="middle">${c.num}</text>
      <rect x="-2" y="-120" width="22" height="22" fill="${c.pele}"/>
      <path d="M-4 -101 Q9 -90 24 -101" stroke="${c.gola}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g transform="translate(20,-98)"><g class="gravata"></g></g>
      <g transform="translate(8,-140)"><g class="cabeca">${cabeca(tipo)}<text class="estrelas" x="-30" y="-46" font-size="40">💫</text></g></g>`;
    }
    // agasalho esportivo: jaqueta com zíper, gola alta e listras brancas, sem gravata
    if (c.agasalho) return `
      <rect x="-24" y="-100" width="50" height="108" rx="18" fill="${c.paleto}"/>
      <rect x="-24" y="-100" width="12" height="108" rx="6" fill="#000" opacity=".14"/>
      <path d="M18 -98 L18 6" stroke="${c.listra}" stroke-width="5"/>
      <path d="M24 -92 L24 2" stroke="${c.listra}" stroke-width="3" opacity=".7"/>
      <path d="M-2 -104 Q10 -110 22 -104 L22 -94 Q10 -99 -2 -94 Z" fill="${c.calca}"/>
      <path d="M10 -98 L10 6" stroke="#000" stroke-width="2" opacity=".25"/>
      <rect x="-2" y="-120" width="22" height="20" fill="${c.pele}"/>
      <g transform="translate(20,-98)"><g class="gravata"></g></g>
      <g transform="translate(8,-140)"><g class="cabeca">${cabeca(tipo)}<text class="estrelas" x="-30" y="-46" font-size="40">💫</text></g></g>`;
    const corpo = c.gordo
      ?`<path d="M-30 -98 Q-38 -40 -28 8 L30 8 Q50 -34 30 -98 Q0 -108 -30 -98Z" fill="${c.paleto}"/>
         <path d="M18 -100 L32 -96 Q42 -66 38 -46 L22 -46Z" fill="#fff"/>`
      : `<rect x="-24" y="-100" width="50" height="108" rx="18" fill="${c.paleto}"/>
         <path d="M14 -100 L26 -98 L26 -62 L14 -62Z" fill="#fff"/>`;
    const gravata = c.gravataLonga
      ? `<path d="M-5 0 h10 l-2 8 l6 96 l-9 12 l-9 -12 l6 -96 z" fill="${c.gravata}"/>`
      : `<path d="M-4 0 h8 l-2 7 l4 50 l-6 8 l-6 -8 l4 -50 z" fill="${c.gravata}"/>`;
    return `${corpo}${c.broche || ""}
      <rect x="-2" y="-120" width="22" height="26" fill="${c.pele}"/>
      <g transform="translate(${c.gordo ? 28 : 20},-98)"><g class="gravata">${gravata}</g></g>
      <g transform="translate(8,-140)"><g class="cabeca">${cabeca(tipo)}<text class="estrelas" x="-30" y="-46" font-size="40">💫</text></g></g>`;
  }

  // Cria o boneco. "fantasmas" = cópias atrás dele para o efeito de turbo.
  function cria(tipo, id, fantasmas = true) {
    const c = TIPOS[tipo];
    const usos = fantasmas ? [1, 2, 3].map(k =>
      `<use href="#${id}" class="fantasma" transform="translate(${-48 * k} 0)" opacity="0"/>`).join("") : "";
    const wrap = document.createElement("div");
    wrap.innerHTML = `<svg viewBox="-110 -205 220 340" class="boneco-svg" overflow="visible">
      ${usos}
      <g id="${id}"><g class="raiz">
        <g class="tronco-mov bTras tras">${braco(c)}</g>
        <g class="pTras tras">${perna(c)}</g>
        <g class="tronco-mov">${tronco(tipo)}</g>
        <g class="pFrente">${perna(c)}</g>
        <g class="tronco-mov bFrente">${braco(c)}</g>
      </g></g>
    </svg>`;
    const svg = wrap.firstElementChild;
    const q = s => svg.querySelector(`#${id} ${s}`);
    return {
      svg,
      raiz: q(".raiz"),
      troncos: [...svg.querySelectorAll(`#${id} .tronco-mov`)],
      pF: [q(".pFrente .sup"), q(".pFrente .ant")],
      pT: [q(".pTras .sup"), q(".pTras .ant")],
      bF: [q(".bFrente .sup"), q(".bFrente .ant")],
      bT: [q(".bTras .sup"), q(".bTras .ant")],
      gravata: q(".gravata"), cabeca: q(".cabeca"), cabelo: q(".cabelo"), estrelas: q(".estrelas"),
      fantasmas: [...svg.querySelectorAll(".fantasma")],
      fase: 0, jog: !!c.jogador,
    };
  }

  const rad = g => g * Math.PI / 180;
  const pe = (coxa, joelho) => 60 * Math.cos(rad(coxa)) + 64 * Math.cos(rad(coxa + joelho));
  const rot = (el, a) => el && el.setAttribute("transform", `rotate(${a.toFixed(1)})`);

  // Uma pose por quadro.
  //  e.vel01   : 0 parado/andando devagar ... 1 correndo no máximo
  //  e.impulso : 0..1 (rajada curta de esforço)
  //  e.turbo   : true/false
  //  e.queda   : null ou 0..1 (progresso da queda: cai, fica no chão, levanta)
  //  e.vitoria : true/false (braços para cima)
  function posa(b, e, dt, t) {
    const s = Math.max(0, Math.min(1, e.vel01));
    const imp = e.impulso || 0;
    const turbo = !!e.turbo;

    // fantasmas do turbo
    b.fantasmas.forEach((f, k) => f.setAttribute("opacity", turbo ? [0.34, 0.2, 0.1][k] : 0));
    if (b.estrelas) b.estrelas.style.display = e.queda != null ? "block" : "none";

    if (e.vitoria) {
      const onda = Math.sin(t * 9) * 14;
      rot(b.bF[0], -165 + onda); rot(b.bF[1], -15);
      rot(b.bT[0], -150 - onda); rot(b.bT[1], -15);
      rot(b.pF[0], -6); rot(b.pF[1], 4); rot(b.pT[0], 6); rot(b.pT[1], 4);
      b.troncos.forEach(g => g.setAttribute("transform", "rotate(-4)"));
      rot(b.gravata, 8 + Math.sin(t * 6) * 6); rot(b.cabeca, -8); rot(b.cabelo, 0);
      b.raiz.setAttribute("transform", "translate(0,0)");
      return;
    }

    if (e.queda != null) {
      const p = e.queda;
      const ang = p < 0.22 ? 88 * (1 - Math.pow(1 - p / 0.22, 3))          // tropeça e cai
                : p > 0.82 ? 88 * (1 - (p - 0.82) / 0.18)                   // levanta
                : 88 + Math.sin(t * 3) * 2;                                  // no chão
      const chute = p < 0.3 ? Math.sin(t * 30) * 25 : 0;
      rot(b.pF[0], -20 + chute); rot(b.pF[1], 40); rot(b.pT[0], 15 - chute); rot(b.pT[1], 50);
      rot(b.bF[0], -150); rot(b.bF[1], -10); rot(b.bT[0], -130); rot(b.bT[1], -20);
      b.troncos.forEach(g => g.setAttribute("transform", "rotate(0)"));
      rot(b.gravata, -30); rot(b.cabeca, 10); rot(b.cabelo, -6);
      b.raiz.setAttribute("transform", `rotate(${ang.toFixed(1)} 0 124)`);
      return;
    }

    if (b.jog) return posaJog(b, e, dt, t, s, imp, turbo);
    // ciclo de passada: mais rápido e mais amplo conforme a velocidade
    const cad = (1.2 + 3.2 * s) * (turbo ? 1.3 : 1) * (1 + imp * 0.4);
    b.fase += Math.PI * 2 * cad * dt;
    const f = b.fase;
    const aCoxa = 16 + 30 * s + imp * 6;
    const aJoelho = 18 + 80 * s;
    const aBraco = 16 + 55 * s + imp * 20;
    const cotovelo = -(15 + 75 * s);
    const incl = 2 + 13 * s + imp * 12 + (turbo ? 12 : 0);

    const cF = -aCoxa * Math.sin(f), jF = 6 + aJoelho * Math.max(0, Math.cos(f));
    const cT = -aCoxa * Math.sin(f + Math.PI), jT = 6 + aJoelho * Math.max(0, Math.cos(f + Math.PI));
    rot(b.pF[0], cF); rot(b.pF[1], jF); rot(b.pT[0], cT); rot(b.pT[1], jT);
    rot(b.bF[0], aBraco * Math.sin(f)); rot(b.bF[1], cotovelo);
    rot(b.bT[0], -aBraco * Math.sin(f)); rot(b.bT[1], cotovelo);
    b.troncos.forEach(g => g.setAttribute("transform", `rotate(${incl.toFixed(1)})`));
    rot(b.gravata, 4 + 28 * s + (turbo ? 45 : 0) + Math.sin(f * 2) * (3 + 5 * s));
    rot(b.cabeca, Math.sin(f * 2) * 2.5 - incl * 0.3);
    rot(b.cabelo, Math.sin(f * 2) * 4 * s - (turbo ? 6 : 0));

    // corpo sobe e desce com a passada, sempre com um pé no chão
    const desce = 124 - Math.max(pe(cF, jF), pe(cT, jT));
    const sobe = (2 + 7 * s) * Math.abs(Math.sin(f));
    b.raiz.setAttribute("transform", `translate(0,${(desce - sobe).toFixed(1)})`);
  }

  // Jogador: mistura a pose "parado, pronto" com a corrida conforme a velocidade,
  // e faz o chute de verdade (perna da frente vai atrás e chuta).
  const mix = (a, b, k) => a + (b - a) * k;
  function posaJog(b, e, dt, t, s, imp, turbo) {
    const m = Math.min(1, s / 0.22), mm = m * m * (3 - 2 * m);          // 0 parado ... 1 correndo
    b.fase += Math.PI * 2 * (1.7 + 2.6 * s) * (turbo ? 1.25 : 1) * dt * (0.25 + 0.75 * mm);
    const f = b.fase, resp = Math.sin(t * 2.6 + b.fase * 0.1);
    const aCoxa = 22 + 26 * s, aJoelho = 30 + 70 * s, aBraco = 22 + 45 * s;
    let cF = mix(-6, -aCoxa * Math.sin(f), mm), jF = mix(16, 8 + aJoelho * Math.max(0, Math.cos(f)), mm);
    let cT = mix(9, -aCoxa * Math.sin(f + Math.PI), mm), jT = mix(14, 8 + aJoelho * Math.max(0, Math.cos(f + Math.PI)), mm);
    let bF = mix(-12 + resp * 3, aBraco * Math.sin(f), mm), bT = mix(16 - resp * 3, -aBraco * Math.sin(f), mm);
    let cot = mix(-28, -(30 + 60 * s), mm), incl = mix(5, 6 + 12 * s + (turbo ? 10 : 0), mm);
    if (e.chute != null) {                                               // 0..1: prepara (atrás) e chuta (frente)
      const p = e.chute, q = p < 0.35 ? p / 0.35 : 1 - Math.pow(1 - (p - 0.35) / 0.65, 2);
      cF = p < 0.35 ? mix(cF, 40, q) : mix(40, -80, q); jF = p < 0.35 ? mix(jF, 85, q) : mix(85, 6, q);
      cT = 4; jT = 12; bF = mix(bF, -70, Math.min(1, p * 2)); bT = mix(bT, 50, Math.min(1, p * 2)); cot = -20; incl = mix(incl, -8, Math.min(1, p * 2));
    }
    rot(b.pF[0], cF); rot(b.pF[1], jF); rot(b.pT[0], cT); rot(b.pT[1], jT);
    rot(b.bF[0], bF); rot(b.bF[1], cot); rot(b.bT[0], bT); rot(b.bT[1], cot);
    b.troncos.forEach(g => g.setAttribute("transform", `rotate(${incl.toFixed(1)})`));
    rot(b.cabeca, mix(resp * 1.5, Math.sin(f * 2) * 2.5, mm) - incl * 0.35); rot(b.cabelo, Math.sin(f * 2) * 3 * s);
    const desce = 124 - (e.chute != null ? pe(cT, jT) : Math.max(pe(cF, jF), pe(cT, jT)));
    const sobe = mm * (2 + 8 * s) * Math.abs(Math.sin(f)) + (1 - mm) * (1 + resp);
    b.raiz.setAttribute("transform", `translate(0,${(desce - sobe).toFixed(1)})`);
  }

  // Cabeça sozinha (para fichas, pódio e chamada)
  function rosto(tipo) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-44 -54 100 96" class="rosto-svg" data-tipo="${tipo}"><g transform="translate(4,0)">${cabeca(tipo)}</g></svg>`;
  }

  // Time de futebol: camisa, calção, meião (cores vindas do config.js)
  function registraTime(nome, t) {
    TIPOS[nome] = { jogador: true, pele: t.pele || "#E0A97E", peleEsc: t.peleEsc || "#C58C62",
      paleto: t.camisa, listra: t.listra, listras: t.listras, gola: t.gola, numero: t.numero, num: t.num,
      calca: t.calcao || "#fff", meia: t.meia || t.camisa, chuteira: t.chuteira, cabelo: t.cabelo || "#2B211B", estilo: t.estilo, luva: t.luva };
  }
  window.BONECOS = { cria, posa, rosto, TIPOS, registraTime };
})();
