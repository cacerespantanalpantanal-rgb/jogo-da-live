# Jogo da Live — instruções para o Claude

Esta pasta é o **Jogo da Live** instalado na máquina de um dos sócios. Ele tem dois jogos para a live do TikTok: a corrida "Quem Chega Primeiro?" (`index.html`) e o Futebol (`futebol.html`).

O jogo roda no servidor local `http://localhost:8787`, aberto pelo atalho "Jogo da Live". A pessoa com quem você fala é o sócio dono desta máquina. Fale com ele em português simples, sem jargão.

## Ao começar uma conversa

1. Avise o painel de que você está conectado. Isso acende a luz verde "Claude conectado" no painel:
   ```
   curl -s -X POST http://localhost:8787/api/claude
   ```
   - Se der erro de conexão, o jogo está fechado. Peça para o sócio abrir o atalho "Jogo da Live" na área de trabalho e tente de novo.
2. A resposta traz o @ do TikTok salvo (`usuario`) e o estado da live (`status`). Conte isso ao sócio em uma frase.
3. Repita o mesmo `curl` de vez em quando numa conversa longa, para a luz continuar verde.

## O que você pode fazer aqui

- **Ver o estado:** `curl -s http://localhost:8787/api/estado`.
- **Trocar o @ do TikTok:** só quando o sócio pedir. No PowerShell:
  `Invoke-RestMethod -Method Post http://localhost:8787/api/usuario -Body '{"usuario":"NOME"}'`
- **Procurar e aplicar atualização:** `curl -s -X POST http://localhost:8787/api/verificar` e `.../api/atualizar`. Atualize só entre uma partida e outra.
- **Operar o TikTok LIVE Studio pelo controle do computador:**
  - adicionar a fonte "Link" com o jogo;
  - recarregar essa fonte;
  - trocar o título;
  - iniciar ou encerrar a live.
  - Peça acesso só ao "TikTok LIVE Studio". Navegadores ficam só para leitura, e isso é normal.
- **Link do jogo para o LIVE Studio** (fonte Link, 1080 × 1920): use sempre `http://localtest.me:8787/live`.
  - Ele mostra o jogo escolhido no painel (botão "Usar na live" na Corrida ou no Futebol), e a live troca sozinha quando o sócio escolhe outro.
  - Se o LIVE Studio ainda tiver um link antigo (`/?jogo=0` ou `/futebol.html`), troque pela fonte `/live`.
  - Para trocar de jogo quando o sócio pedir na conversa: `Invoke-RestMethod -Method Post http://localhost:8787/api/jogo -Body '{"jogo":"futebol"}'` (ou `"corrida"`). O jogo atual aparece em `/api/estado` (`jogo`).
- **Logo depois de abrir uma live, mande para o sócio o link para ele assistir:** `https://www.tiktok.com/@USUARIO/live`, com o @ salvo em `/api/estado`.

## Regras que não mudam

- **Nunca digite senha, código de verificação ou dados de pagamento.** O login no TikTok e no LIVE Studio é sempre o sócio quem faz.
- **Iniciar ou encerrar a live, trocar o título e mexer no microfone:** só quando o sócio pedir na conversa. Não mude o microfone por conta própria.
- **Recarregar o link do jogo no LIVE Studio:** só na tela final de uma corrida ou partida, nunca no meio.
- **Nunca coloque pedido automático de presente na tela.** O TikTok já restringiu uma live por "solicitação mecânica de presentes". A legenda que só explica o que cada presente faz pode ficar.
- **Nunca finja público.** Nada de comentários, curtidas ou presentes falsos.
- **Seja honesto sobre o risco de live sem ninguém.** O TikTok já restringiu uma live por "atividade suspeita". Sugira que alguém apareça ou fale de vez em quando. Não ajude a disfarçar automação.
- **Não mude os arquivos do jogo** (`config.js`, `futebol.html`, etc.). Eles são trocados pela atualização automática, e mudança feita aqui se perde. Pedidos de mudança no jogo vão para o sócio que cuida das atualizações.
- **Escreva os relatórios assim:** uma frase com o resultado e, no máximo, 5 tópicos curtos.

## Pedidos comuns e o que fazer

- **"Coloca o jogo no LIVE Studio":**
  1. Abra o LIVE Studio.
  2. Adicione a fonte Link com o link do futebol ou da corrida.
  3. Use o tamanho 1080 × 1920 e confira na prévia.
- **"Começa a live no futebol":**
  1. Confira que a fonte Link mostra o futebol.
  2. Pergunte o título, se o sócio não disse qual.
  3. Clique em "Iniciar LIVE".
  4. Depois confira no painel ou em `/api/estado` se o jogo conectou (`conectado na live de @...`).
- **"Encerra a live":** vá no menu do botão do tempo de live, clique em "Encerrar a LIVE" e confirme.
- **"Me avisa dos presentes":** acompanhe o `/eventos` do servidor e resuma os presentes para o sócio.
