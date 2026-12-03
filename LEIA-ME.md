# Quem Chega Primeiro? — jogo de corrida para live do TikTok

O público escolhe um time (comentando **1** ou **2**). Curtidas, seguidores e presentes fazem o corredor andar mais rápido. Quem chega primeiro vence, aparece o maior torcedor e outra corrida começa sozinha.

Os bonecos ficam no arquivo **bonecos.js**: são desenhados em partes (coxa, canela, braço, antebraço) e têm animação de andar, correr, impulso, turbo (com rastro), queda (cai de cara e levanta) e comemoração.

## Como usar

1. Dê dois cliques em **INICIAR.bat**.
2. Digite o seu usuário do TikTok, sem o @. Se só apertar Enter, abre o modo de teste.
3. Abra a live **antes** (o jogo tenta conectar de novo a cada 30 segundos).
4. No **TikTok LIVE Studio** ou no **OBS**: adicione uma *fonte de navegador* com o endereço
   `http://localhost:8787` no tamanho **1080 x 1920**.
   - No TikTok LIVE Studio use **Adicionar fonte → Link** com `http://localtest.me:8787/` (ele recusa "localhost"; esse endereço também abre o jogo deste computador). Ligue "Resolução personalizada" (1080 x 1920) e "Manter sempre ativo", depois em "Preencher".
   - O LIVE Studio só deixa começar com a fonte **Câmera** visível: deixe a câmera ligada embaixo do jogo.
   - A live precisa estar aberta para **Todos**: com público escolhido, o TikTok não deixa o jogo ler a live.

## Endereços úteis

| Endereço | Para quê |
|---|---|
| `http://localhost:8787` | A tela limpa, para a live |
| `http://localhost:8787/?teste=1` | Com botões para simular presentes |
| `http://localhost:8787/?demo=1` | Corrida rodando sozinha com público falso |
| `http://localhost:8787/?voz=1` | Liga a voz lendo os presentes |
| `http://localhost:8787/?calmo=1` | Sem tremor de tela e sem piscadas |
| `http://localhost:8787/?estilo=liso` | Visual liso (desenho normal, sem pixel). `?estilo=pixel` volta ao videogame antigo. O padrão fica em `config.js` |
| `http://localhost:8787/?mudo=1` | Sem efeitos sonoros |
| `http://localhost:8787/?cheio=1` | Jogo ocupando a tela toda, sem a margem segura. Por padrão o jogo fica um pouco menor, com moldura, porque no celular o TikTok corta as laterais e cobre o topo e o rodapé. Para ajustar a margem: `areaSegura: { lados: 0.10, cima: 0.13, baixo: 0.09 }` em `config.js` |

No modo de teste há também o botão **Terminar corrida agora**, para ver a tela de vencedor.

## Mudar times, presentes e regras

Abra o arquivo **config.js** no Bloco de Notas. Lá dá para trocar os nomes, emojis, cores, qual presente faz o quê, o tamanho da corrida e a meta coletiva. Salve e recarregue a página.

## Como o público ajuda

- **Curtida** empurra o Papai Lula. **Comentário** (qualquer texto) empurra o Bolsomito. Dá para trocar em `config.js` (`curtidaPara`, `comentarioPara`).
- **Presentes:** o efeito depende só do valor, nunca do corredor. Presentes de mesmo valor fazem a mesma coisa:

  | Efeito | Valor | Papai Lula | Bolsomito |
  |---|---|---|---|
  | Impulso | 1 moeda | Rosa | Sorvete |
  | Turbo | 10 moedas | Ursinho (Hi Bear) | Colar da amizade |
  | Derruba o rival | 30 moedas | Rosquinha | Capivara |
  | Turbo forte | 100 moedas | Mão de coração | Confete |
  | MEGA (turbo forte e o rival cai) | 500 moedas | Arma de dinheiro | Arma de joias |

- **Todos os outros presentes** do TikTok (803 na lista `presentes-tiktok.js`) seguem a mesma tabela pelo valor: 1 a 4 moedas = impulso, 5 a 29 = turbo, 30 a 99 = derruba o rival, 100 a 499 = turbo forte, 500 ou mais = MEGA. Dentro de cada faixa, o mais caro dura mais. Cada um tem um lado fixo, e o aviso na tela diz para quem foi.
- **Seguir** a live empurra quem está atrás.

## Tempo e sons

- A corrida dura no máximo 3 minutos e meio (`tempoMaximo: 210` em `config.js`). O sol mostra quanto falta; aos 30 segundos aparece "Últimos 30 segundos!". Se ninguém chegar, ganha quem estiver na frente.
- Os efeitos sonoros ficam na pasta `sons` (sons do Kenney, uso livre, sem precisar dar crédito). Para trocar um som, substitua o arquivo mantendo o nome. Volume em `config.js`.
- No OBS o som da página toca sozinho (confira se a fonte do navegador não está muda no mixer). No TikTok LIVE Studio, teste antes de entrar ao vivo. Abrindo no Chrome normal, clique uma vez na página para liberar o som.

## Avisos

- A leitura da live usa uma ferramenta que **não é oficial** do TikTok. Pode parar de funcionar quando o TikTok muda algo.
- Fique presente na live (narrando, respondendo). Live só com tela automática, sem ninguém, pode ser punida pelo TikTok.
- Precisa do Node.js instalado no computador.
