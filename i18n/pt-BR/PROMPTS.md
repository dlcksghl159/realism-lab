[English](../en/PROMPTS.md) · [한국어](../ko/PROMPTS.md) · [日本語](../ja/PROMPTS.md) · [简体中文](../zh-Hans/PROMPTS.md) · [繁體中文](../zh-Hant/PROMPTS.md) · [Español](../es/PROMPTS.md) · **Português (Brasil)** · [Deutsch](../de/PROMPTS.md) · [Français](../fr/PROMPTS.md)

# Prompts para jogos

[**Explorar na web**](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html) · [Instalar](README.md#install) · [Guia de diagnóstico](GUIDE.md) · [Realism Lab](README.md)

Depois de instalar o Realism Lab no seu projeto, experimente estes prompts. Ajuste a cena, o dispositivo de entrada e a taxa de quadros ao seu jogo.

<a id="contents"></a>

## Sumário

| 01 – 30 | 31 – 60 | 61 – 90 |
| --- | --- | --- |
| [Por onde começar](#topic-design) | [Cena 3D](#topic-world) | [Personagens](#topic-npc) |
| [2D e sprites](#topic-paper) | [Mira](#topic-turn) | [Escolhas](#topic-choices) |
| [Quebra-cabeças](#topic-yard) | [Som](#topic-sound) | [Acessibilidade](#topic-access) |
| [Controles e resposta](#topic-play) | [Foto e vídeo](#topic-capture) | [Animação 3D](#topic-motion) |
| [Câmera e interface](#topic-ui) | [Renderização](#topic-graphics) | [Combate](#topic-combat) |

<a id="topic-design"></a>

## 01 – 06   Por onde começar

<a id="q-prototype"></a>

### 01   Refine um momento do jogo

```text
$realism-lab Escolha uma ação no meu
jogo e preserve as regras e o estilo visual.
Na velocidade normal, encontre a
primeira falha de imagem, controle ou resposta.
Mude uma coisa, compare com o original na mesma
câmera e teste uma inversão brusca de direção.
```

[Ler o guia](../../skills/realism-lab/references/polish.md) · [Guia de diagnóstico](GUIDE.md#check-polish) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#prototype)

<a id="q-look"></a>

### 02   Defina a direção de arte

```text
$realism-lab Proponha dois estilos visuais para o primeiro encontro.
Mostre os dois na distância de jogo com o HUD ligado.
Leve um deles até o movimento, a falha e a nova tentativa.
Guarde um exemplo em que o outro funciona melhor.
```

[Ler o guia](../../skills/realism-lab/references/direction.md) · [Guia de diagnóstico](GUIDE.md#check-direction) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#look)

<a id="q-screen"></a>

### 03   Crie a primeira tela interativa

```text
$realism-lab Monte a primeira tela em que posso agir.
Mostre o que posso escolher e quanto custa.
Confira foco, textos longos, uso com uma
mão e como voltar de uma ação indisponível.
Capture o resultado no menor tamanho de tela aceito.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/frame/) · [Guia de diagnóstico](GUIDE.md#check-menus) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#screen)

<a id="q-tutorial"></a>

### 04   Ensine um movimento

```text
$realism-lab Ensine uma ação pela disposição da fase.
Crie uma situação diferente sem a dica e tente passar sem usar a ação.
Proponha um teste curto com uma pessoa que nunca jogou.
```

[Ler o guia](../../skills/realism-lab/references/teaching.md) · [Guia de diagnóstico](GUIDE.md#check-teaching) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#tutorial)

<a id="q-pair"></a>

### 05   Perco meu parceiro de vista

```text
$realism-lab Repita uma entrega de item em modo
cooperativo nas duas telas, com a voz desativada.
Interrompa a entrega e mostre quem tem o item antes, durante e depois.
Mantenha as regras e aponte o que precisa de duas pessoas para testar.
```

[Ler o guia](../../skills/realism-lab/references/genres.md#cooperative-and-online-play) · [Guia de diagnóstico](GUIDE.md#check-clarity) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#pair)

<a id="q-speed"></a>

### 06   Vejo a curva tarde demais

```text
$realism-lab Preserve a pista e a dirigibilidade.
Marque o primeiro ponto em que vejo a
saída e o último em que ainda consigo frear.
Compare uma alteração na câmera em duas
velocidades, com um rival à frente e com menos inclinação.
```

[Ler o guia](../../skills/realism-lab/references/genres.md#racing-and-vehicles) · [Guia de diagnóstico](GUIDE.md#check-levels) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#speed)

↑ [Sumário](#contents)

<a id="topic-paper"></a>

## 07 – 12   2D e sprites

<a id="q-snap"></a>

### 07   O sprite treme quando a câmera se move

```text
$realism-lab Reproduza a tremedeira com
um pé que deveria ficar parado na tela.
Compare arredondar as posições no mundo com
arredondar só depois de subtrair a posição da câmera.
Teste coordenadas negativas, movimento
lento e mudança de tamanho da janela.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [Guia de diagnóstico](GUIDE.md#check-pixels) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#snap)

<a id="q-edge"></a>

### 08   Erro o salto na beira do telhado

```text
$realism-lab No vão mais difícil, compare um
toque curto com um botão mantido pressionado.
Marque o intervalo para saltar e experimente os dois
extremos partindo do repouso e em velocidade máxima.
Diga que tipo de entrada cada dica pressupõe.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/pixel/?auto&full&marks&pace=.7) · [Guia de diagnóstico](GUIDE.md#guide-interface) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#edge)

<a id="q-stamp"></a>

### 09   O item some contra o céu

```text
$realism-lab Na imagem mais clara, compare o item
coletável sem borda e com duas espessuras de contorno.
Teste no tamanho original e na metade dele.
Explique o que o contraste medido permite
concluir e o que ainda precisa de um jogador.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/frame/) · [Guia de diagnóstico](GUIDE.md#check-clarity) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#stamp)

<a id="q-tiles"></a>

### 10   Aparecem frestas entre os blocos

```text
$realism-lab Siga uma fresta pelo desenho dos
blocos, pela borda do atlas e pela escala de exibição.
Verifique uma posição negativa e o zoom mínimo.
Mantenha a grade de colisão e mostre onde surge a primeira falha.
```

[Ler o guia](../../skills/realism-lab/references/pixels.md) · [Guia de diagnóstico](GUIDE.md#check-pixels) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#tiles)

<a id="q-attachment"></a>

### 11   O acessório se solta do personagem

```text
$realism-lab Prenda o acessório a um ponto
de referência com nome em cada pose do sprite.
Compare caminhada, giro, aterrissagem e
um quadro espelhado em dois níveis de zoom.
Marque a maior separação involuntária.
```

[Ler o guia](../../skills/realism-lab/references/pixels.md) · [Guia de diagnóstico](GUIDE.md#check-animation) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#attachment)

<a id="q-hint"></a>

### 12   Os controles cobrem a aterrissagem

```text
$realism-lab Organize os controles por
toque para deixar o próximo pouso visível.
Teste os dois dedos nas duas ordens, um gesto cancelado, uma mudança
no tamanho da tela durante o salto e um botão pressionado ao retomar.
```

[Ler o guia](../../skills/realism-lab/references/controls.md) · [Guia de diagnóstico](GUIDE.md#check-clarity) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#hint)

↑ [Sumário](#contents)

<a id="topic-yard"></a>

## 13 – 18   Quebra-cabeças

<a id="q-first"></a>

### 13   A dica esconde a próxima jogada

```text
$realism-lab Repita as duas primeiras jogadas do
quebra-cabeça sem mudar a solução nem a dificuldade.
Localize onde uma dica cobre uma casa alterada ou chega tarde.
Compare uma correção e repita com a dica desligada.
```

[Ler o guia](../../studies/line/puzzles.md) · [Guia de diagnóstico](GUIDE.md#check-teaching) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#first)

<a id="q-target"></a>

### 14   Toco em um item e seleciono outro

```text
$realism-lab Na tela mais cheia, repita toques certeiros, toques
por pouco fora do alvo e toques em espaços vazios de propósito.
Separe erros de seleção de ações sem resposta.
Inverta a ordem dos candidatos e varie o custo de escolher errado.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/pick/) · [Guia de diagnóstico](GUIDE.md#check-selection) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#target)

<a id="q-costs"></a>

### 15   O alvo é pequeno demais

```text
$realism-lab Compare a área selecionável do objeto
com uma região ampliada usando os mesmos desvios.
Conte acertos, escolhas erradas e toques no vazio.
Mostre quando aumentar o custo de um toque errado inverte a preferência.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/orchard/#study) · [Guia de diagnóstico](GUIDE.md#check-selection) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#costs)

<a id="q-markers"></a>

### 16   Uma ação rápida perde o som

```text
$realism-lab Acione uma única vez cada sinal de
movimento mesmo com quadros atrasados e mudanças de velocidade.
Compare os registros de eventos antes e depois, incluindo
salto na reprodução, retomada e interrupção da animação.
```

[Ler o guia](../../studies/line/events.md) · [Guia de diagnóstico](GUIDE.md#check-markers) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#markers)

<a id="q-undo"></a>

### 17   Desfazer repete uma recompensa

```text
$realism-lab Implemente desfazer e refazer para uma jogada real.
Interrompa a animação, mude de caminho após
desfazer e reinicie de um ponto de controle.
Confira o tabuleiro, o saldo, a
contagem de turnos e os efeitos de uso único.
```

[Ler o guia](../../skills/realism-lab/references/history.md) · [Guia de diagnóstico](GUIDE.md#check-history) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#undo)

<a id="q-rails"></a>

### 18   As rodas deslizam na curva

```text
$realism-lab Acompanhe os dois eixos e a biela na curva mais fechada.
Meça o deslizamento e o contato em velocidade.
Atravesse a junção de ré.
Separe a malha visível da forma simplificada de colisão.
```

[Ler o guia](../../skills/realism-lab/references/miniatures.md) · [Guia de diagnóstico](GUIDE.md#check-miniatures) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#rails)

↑ [Sumário](#contents)

<a id="topic-play"></a>

## 19 – 24   Controles e resposta

<a id="q-controls"></a>

### 19   Aperto o botão e não pulo

```text
$realism-lab Reproduza um salto perdido.
Teste toques curtos a 30, 60 e 120 Hz
e depois atrase a entrega do comando.
Mostre saltos perdidos, atrasados e
involuntários antes e depois de uma correção.
```

[Ler o guia](../../studies/route/handling.md) · [Guia de diagnóstico](GUIDE.md#guide-interface) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#controls)

<a id="q-interrupt"></a>

### 20   Dois avisos se sobrepõem

```text
$realism-lab Exiba dois sinais simultâneos
na menor tela com legendas e texto grande.
Mantenha legível a ação urgente.
Teste uma tecla com nome comprido, o polegar na tela e uma interrupção.
Registre texto oculto, sobreposição e tempo de resposta.
```

[Ler o guia](../../studies/moon/navigation.md) · [Guia de diagnóstico](GUIDE.md#guide-feedback) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#interrupt)

<a id="q-interaction"></a>

### 21   A ação funciona mesmo com aviso de falha

```text
$realism-lab Siga o comando Usar de pouco antes
do pouso até o último passo em que ainda é válido.
Conte mensagens contraditórias e ações acidentais após a pausa.
Meça quanto tempo se perde quando o comando de fato falha.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/farwater.html?station=0&press=-3#timing) · [Guia de diagnóstico](GUIDE.md#check-feedback) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#interaction)

<a id="q-bindings"></a>

### 22   O remapeamento quebra um controle

```text
$realism-lab Teste conflitos de teclas,
cancelamento, restauração dos padrões e reconexão.
Atualize as indicações dos controles de verdade.
Confira que um toque no menu não acione nada durante a partida.
```

[Ler o guia](../../skills/realism-lab/references/controls.md) · [Guia de diagnóstico](GUIDE.md#check-controls) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#bindings)

<a id="q-deck"></a>

### 23   Escorrego na plataforma móvel

```text
$realism-lab Saia andando em linha reta de
uma plataforma móvel e depois pule da borda.
Compare apoio, desvio relativo, velocidade de saída e local da
aterrissagem em frequências de simulação diferentes e durante uma curva.
```

[Ler o guia](../../studies/landing/transfer.md) · [Guia de diagnóstico](GUIDE.md#check-platforms) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#deck)

<a id="q-loop"></a>

### 24   Perco o objetivo ao tentar de novo

```text
$realism-lab Mostre um acerto, uma falha e uma
nova tentativa durante a exibição do resultado.
Verifique quando o objetivo, o resultado e a próxima ação ficam legíveis.
Corrija uma indicação desatualizada sem
mudar os pontos de controle ou as recompensas.
```

[Ler o guia](../../skills/realism-lab/references/feedback.md) · [Guia de diagnóstico](GUIDE.md#check-play) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#loop)

↑ [Sumário](#contents)

<a id="topic-ui"></a>

## 25 – 30   Câmera e interface

<a id="q-framing"></a>

### 25   Um objeto esconde o personagem

```text
$realism-lab Em retrato e paisagem, faça a
silhueta passar atrás do obstáculo mais próximo.
Compare o raio central com a visibilidade das bordas.
Ajuste o enquadramento, meça o tempo de
antecipação e inspecione o primeiro quadro com obstrução.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=camera#compare) · [Guia de diagnóstico](GUIDE.md#check-clarity) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#framing)

<a id="q-camera"></a>

### 26   A câmera atravessa paredes

```text
$realism-lab Grave um canto interno, uma
passagem baixa e uma curva ao lado da parede.
Compare um raio central com uma varredura do volume da câmera.
Conte os cantos da imagem que atravessam a
parede e cronometre a volta à distância normal.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera) · [Guia de diagnóstico](GUIDE.md#check-camera) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#camera)

<a id="q-readability"></a>

### 27   O HUD desaparece no sol

```text
$realism-lab Confira o HUD em cenas claras e escuras.
Deixe uma ação e um objetivo legíveis em
tela de celular, com texto a 200% e sem cor.
Preserve os controles por teclado e por toque.
```

[Ler o guia](../../studies/route/wayfinding.md#can-the-words-survive-the-light) · [Guia de diagnóstico](GUIDE.md#check-hud) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#readability)

<a id="q-marker"></a>

### 28   O marcador cobre o personagem

```text
$realism-lab Repita um salto e uma curva fechada.
Mantenha o marcador de destino longe do personagem e dos controles.
Conte sobreposições, quadros ocultos e movimentos bruscos.
Mostre a pior transição.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) · [Guia de diagnóstico](GUIDE.md#check-clarity) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#marker)

<a id="q-glyph"></a>

### 29   O texto pequeno fica borrado

```text
$realism-lab Capture a menor indicação de tecla em
retrato e paisagem com duas densidades de pixels.
Compare a rasterização da fonte mantendo o tamanho de exibição.
Mostre onde ganha e perde nitidez e veja se o texto cabe após remapear.
```

[Ler o guia](../../studies/docks/type.md) · [Guia de diagnóstico](GUIDE.md#check-hud) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#glyph)

<a id="q-focus"></a>

### 30   Fico preso no menu

```text
$realism-lab Complete o fluxo de opções só com o controle.
Devolva o foco ao voltar, deixe outro dispositivo assumir após uma
desconexão e confira que fechar o menu não ative uma ação na partida.
```

[Ler o guia](../../skills/realism-lab/references/menus.md) · [Guia de diagnóstico](GUIDE.md#check-menus) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#focus)

↑ [Sumário](#contents)

<a id="topic-world"></a>

## 31 – 36   Cena 3D

<a id="q-hinge"></a>

### 31   A armadura atravessa o corpo

```text
$realism-lab Examine uma peça articulada ao longo de um ciclo
inteiro, inclusive as poses intermediárias importadas e a volta.
Meça a folga com unidades.
Preserve a silhueta e verifique a
articulação mais próxima depois de uma alteração.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=hinge#compare) · [Guia de diagnóstico](GUIDE.md#check-clearance) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#hinge)

<a id="q-gait"></a>

### 32   Os pés patinam ao virar

```text
$realism-lab Compare passadas ajustadas à
velocidade com o pé fixo numa plataforma em movimento.
Meça o deslizamento local em linha reta e na curva.
Confira a saída da ponta do pé, o passo para
fora da borda e o joelho totalmente estendido.
```

[Ler o guia](../../studies/docks/gait.md) · [Guia de diagnóstico](GUIDE.md#check-stride) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#gait)

<a id="q-contact"></a>

### 33   Objetos flutuam acima do chão

```text
$realism-lab Encontre um objeto que flutue ou afunde.
Meça a distância com sinal até o apoio durante um giro.
Teste uma forma ajustada antes de alterar
a sombra e mostre a pose com maior erro.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/ground.html) · [Guia de diagnóstico](GUIDE.md#check-space) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#contact)

<a id="q-surface"></a>

### 34   O metal parece plástico

```text
$realism-lab Analise o material de um objeto em destaque.
Fixe câmera, exposição e iluminação.
Mude um canal, capture a diferença e confira de novo de um ângulo rasante.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/lab.html?scene=desk#compare) · [Guia de diagnóstico](GUIDE.md#check-surface) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#surface)

<a id="q-budget"></a>

### 35   A silhueta muda de repente ao longe

```text
$realism-lab Compare dois níveis da malha em uma rota de câmera repetível.
Verifique a diferença mais visível e um ponto de contato.
Mantenha o limite de triângulos e teste um ângulo novo após a alteração.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/mesh.html) · [Guia de diagnóstico](GUIDE.md#check-geometry) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#budget)

<a id="q-skyline"></a>

### 36   O horizonte perde o contorno

```text
$realism-lab Fixe a quantidade de triângulos do terreno.
Compare o horizonte do ponto de pouso e de duas novas posições.
Meça separadamente os erros da superfície por
onde se pode andar antes de escolher a malha.
```

[Ler o guia](../../studies/docks/ridge.md) · [Guia de diagnóstico](GUIDE.md#check-geometry) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#skyline)

↑ [Sumário](#contents)

<a id="topic-turn"></a>

## 37 – 42   Mira

<a id="q-deadzone"></a>

### 37   As diagonais pequenas somem

```text
$realism-lab Meça o desvio com o analógico em repouso.
Compare uma zona morta circular com uma por eixo
usando a mesma sequência de entrada no meu jogo.
Conte as curvas perdidas e mostre onde
uma diagonal intencional começa a mudar.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/look/#fine/42) · [Guia de diagnóstico](GUIDE.md#check-look) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#deadzone)

<a id="q-aimzoom"></a>

### 38   A mira muda com o zoom

```text
$realism-lab Compare duas regras de sensibilidade
nos campos de visão mais amplo e mais estreito do jogo.
Teste um pequeno ajuste perto da mira e um
giro rápido para o mesmo alvo no cenário.
Mostre o que se ganha e se perde antes de ajustar o padrão.
```

[Ler o guia](../../skills/realism-lab/references/look.md#choose-a-zoom-rule) · [Guia de diagnóstico](GUIDE.md#check-look) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#aimzoom)

<a id="q-delta"></a>

### 39   O giro do mouse depende dos FPS

```text
$realism-lab Registre separadamente os
deslocamentos do mouse e as amostras do analógico.
Repita um giro em duas taxas de renderização, com um quadro demorado.
Confira o ângulo total, o maior salto, os comandos
durante a pausa e o primeiro giro quando o jogo recupera o foco.
```

[Ler o guia](../../skills/realism-lab/references/look.md#name-the-unit-before-tuning-the-value) · [Guia de diagnóstico](GUIDE.md#guide-camera) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#delta)

<a id="q-pinch"></a>

### 40   O zoom com dois dedos perde o alvo

```text
$realism-lab Mantenha o objeto sob os dedos
enquanto faço um gesto de pinça em movimento.
Teste o segundo toque perto de um controle, um toque
cancelado, uma mudança de tamanho e o limite do zoom.
Veja se o dedo que fica na tela causa um arrasto involuntário.
```

[Ler o guia](../../skills/realism-lab/references/look.md#keep-the-center-of-a-pinch-still) · [Guia de diagnóstico](GUIDE.md#guide-camera) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#pinch)

<a id="q-catchup"></a>

### 41   Uma travada vira a câmera

```text
$realism-lab Force três passos da simulação
antes de desenhar um quadro e mire nesse intervalo.
Conte quantas vezes a entrada é aplicada, registre a
direção usada na ação e veja se a mira indica essa direção.
```

[Ler o guia](../../studies/look/) · [Guia de diagnóstico](GUIDE.md#guide-camera) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#catchup)

<a id="q-railaim"></a>

### 42   O analógico me tira da passarela

```text
$realism-lab Compare duas curvas de resposta ao cruzar
uma passarela estreita e fazer um giro preciso de câmera.
Repita os mesmos dados brutos.
Registre o desvio em relação à borda e o menor giro intencional.
Separe os ajustes se os dados justificarem.
```

[Ler o guia](../../skills/realism-lab/references/look.md#inspect-the-stick-at-three-places) · [Guia de diagnóstico](GUIDE.md#guide-interface) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#railaim)

↑ [Sumário](#contents)

<a id="topic-sound"></a>

## 43 – 48   Som

<a id="q-doorway"></a>

### 43   O som parece vir da parede

```text
$realism-lab Trace dois caminhos de uma
fonte sonora até o ouvinte na minha fase.
Mova uma porta e compare direção aparente, ganho e legenda.
Desenhe o percurso e explique a aproximação usada.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/echo.html) · [Guia de diagnóstico](GUIDE.md#check-hearing) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#doorway)

<a id="q-sync"></a>

### 44   O som do mergulho chega cedo

```text
$realism-lab Meça o contato visual e o início
do efeito em duas velocidades de reprodução.
Registre o instante do evento, a amostra de
áudio programada e o primeiro quadro visível.
Separe a latência do dispositivo de áudio.
```

[Ler o guia](../../studies/reed/film/sound.md) · [Guia de diagnóstico](GUIDE.md#check-contact) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#sync)

<a id="q-cue"></a>

### 45   Falta o som de um passo

```text
$realism-lab Preserve todos os passos previstos mesmo durante uma travada.
Teste a volta de um ciclo, uma pausa, um salto
na reprodução, o fim exato e a reprodução inversa.
Mostre que cada som toca uma vez.
```

[Ler o guia](../../skills/realism-lab/references/markers.md#traverse-an-interval) · [Guia de diagnóstico](GUIDE.md#check-markers) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#cue)

<a id="q-caption"></a>

### 46   O som precisa de legenda

```text
$realism-lab Transforme um som essencial em um
sinal visual que permita agir, com direção e duração.
Teste sem som, durante um giro e com dois eventos simultâneos.
Veja se a legenda respeita as mesmas regras de visibilidade.
```

[Ler o guia](../../skills/realism-lab/references/hearing.md#render-and-caption) · [Guia de diagnóstico](GUIDE.md#check-access) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#caption)

<a id="q-doorloop"></a>

### 47   O zumbido troca de lado

```text
$realism-lab Estabilize a direção aparente
do som perto de duas aberturas parecidas.
Conte as trocas de caminho numa
travessia lenta e depois feche o caminho ativo.
Meça o tempo até o novo percurso assumir.
```

[Ler o guia](../../skills/realism-lab/references/hearing.md#keep-a-loop-stable) · [Guia de diagnóstico](GUIDE.md#check-hearing) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#doorloop)

<a id="q-cutcue"></a>

### 48   O som se repete no corte

```text
$realism-lab Sincronize um efeito com esta
edição de câmera que muda a velocidade da cena.
Marque o tempo na origem, o quadro
final correspondente e a amostra de áudio.
Teste um evento exatamente no corte e
outro repetido de um ângulo diferente.
```

[Ler o guia](../../skills/realism-lab/references/markers.md#match-a-replay-to-a-new-camera-edit) · [Guia de diagnóstico](GUIDE.md#check-markers) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#cutcue)

↑ [Sumário](#contents)

<a id="topic-capture"></a>

## 49 – 54   Foto e vídeo

<a id="q-expose"></a>

### 49   Quero salvar a foto que vi

```text
$realism-lab Crie um modo foto para meu jogo.
Salve o último quadro concluído sem a interface.
Teste um giro, uma piscada e uma
mudança de tamanho na hora de soltar o botão.
Mostre a foto salva e a vista exata usada na pontuação.
```

[Ler o guia](../../studies/reed/shutter.md) · [Guia de diagnóstico](GUIDE.md#check-shutter) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#expose)

<a id="q-pupil"></a>

### 50   O assunto precisa ficar em foco

```text
$realism-lab Monte um teste de foco para a câmera.
Coloque um fundo claro atrás de um objeto
escuro e um obstáculo estreito perto da lente.
Compare duas aberturas com exposição fixa e repita em modo retrato.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/reed/bench.html#lens) · [Guia de diagnóstico](GUIDE.md#check-optics) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#pupil)

<a id="q-stroke"></a>

### 51   A asa parece parar

```text
$realism-lab Teste um movimento repetitivo
rápido em três taxas de quadros e durante uma travada.
Acompanhe a fase de um ponto visível.
Altere o tempo e o sombreamento em
testes separados e compare em movimento.
```

[Ler o guia](../../studies/reed/cadence.md) · [Guia de diagnóstico](GUIDE.md#guide-transfer) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#stroke)

<a id="q-spray"></a>

### 52   Uma gota fica parada no ar

```text
$realism-lab Faça o efeito se soltar do objeto em movimento sem saltos.
Inclua a rotação no ponto de soltura.
Congele o objeto, mova só a câmera e confira a posição da
partícula em relação à superfície antes e depois do contato.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/reed/film.pt-BR.html#spray) · [Guia de diagnóstico](GUIDE.md#check-release) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#spray)

<a id="q-join"></a>

### 53   A câmera dá um salto no corte

```text
$realism-lab Escolha a transição de câmera mais difícil do jogo.
Compare um corte com um movimento
contínuo nos mesmos quadros de simulação.
Acompanhe um olho ou uma alça nas duas
versões e confira quando posso agir de novo.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/reed/film.pt-BR.html#cuts) · [Guia de diagnóstico](GUIDE.md#guide-camera) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#join)

<a id="q-carriers"></a>

### 54   O modelo se dobra ao exportar

```text
$realism-lab Compare uma malha animada única com uma estrutura em grupos.
Use as mesmas poses de origem, um limite
fixo de formas e novos instantes de amostragem.
Mostre o maior erro na ponta e as normais invertidas.
Meça o tamanho dos arquivos e teste o leitor de destino.
```

[Ler o guia](../../skills/realism-lab/references/carrier.md) · [Guia de diagnóstico](GUIDE.md#check-carrier) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#carriers)

↑ [Sumário](#contents)

<a id="topic-graphics"></a>

## 55 – 60   Renderização

<a id="q-mirror"></a>

### 55   Os reflexos parecem pintados

```text
$realism-lab Fixe a rugosidade, a luz e a câmera.
Compare uma sonda distante com um reflexo
local num ponto de contato e numa borda elevada.
Confira os ângulos que pioraram, os
objetos fora da tela e o custo por quadro.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=mirror#compare) · [Guia de diagnóstico](GUIDE.md#check-mirror) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#mirror)

<a id="q-bounce"></a>

### 56   Meu ambiente parece plano

```text
$realism-lab Compare um mapa de ambiente isolado
com uma combinação de reflexo local e luz indireta.
Remova uma contribuição por vez.
Mostre uma borda em movimento e o pior
ângulo de câmera, depois confira o custo na GPU.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/lens.html) · [Guia de diagnóstico](GUIDE.md#guide-space) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#bounce)

<a id="q-water"></a>

### 57   A água reflete algo errado

```text
$realism-lab Verifique um reflexo
planar de pontos baixos, altos e oblíquos.
Isole a geometria submersa e confirme que o
recorte preserva todas as partes visíveis acima da água.
Teste também a vista normal e a etapa de sombras.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/farwater.html?view=reflection&split=45#compare) · [Guia de diagnóstico](GUIDE.md#check-environment) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#water)

<a id="q-trees"></a>

### 58   As árvores cintilam em movimento

```text
$realism-lab Compare folhagem plana e em camadas na altura real em pixels.
Iguale os limiares de corte alfa, percorra uma
panorâmica curta quadro a quadro e avalie
separadamente a cobertura estática e as mudanças entre quadros.
```

[Ler o guia](../../studies/docks/canopy.md) · [Guia de diagnóstico](GUIDE.md#check-temporal) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#trees)

<a id="q-history"></a>

### 59   Objetos em movimento deixam rastros

```text
$realism-lab Repita o movimento com e sem histórico.
Compare o personagem, o fundo atrás dele
e o primeiro quadro depois que ele para.
Relate separadamente os rastros e a cintilação.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/lab.html#motion) · [Guia de diagnóstico](GUIDE.md#check-temporal) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#history)

<a id="q-cost"></a>

### 60   O efeito simplificado continua lento

```text
$realism-lab Alterne as medições das duas versões em um trajeto repetível.
Compare trabalho da GPU, intervalos entre quadros
completos e quantas vezes o tempo-alvo foi excedido.
Inclua a pior cena, a perda visual e o hardware ainda sem teste.
```

[Ler o guia](../../studies/docks/budget.md) · [Guia de diagnóstico](GUIDE.md#check-evidence) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#cost)

↑ [Sumário](#contents)

<a id="topic-npc"></a>

## 61 – 66   Personagens

<a id="q-bell"></a>

### 61   A distração não atrai o guarda

```text
$realism-lab Reproduza uma distração ignorada.
Varie separadamente a posição da fonte e o passo de simulação.
Registre o trajeto e o limite de audição.
Separe a chegada do som, o giro e a captura.
Compare com silêncio em várias fases da patrulha.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/moonwinder.html#bell) · [Guia de diagnóstico](GUIDE.md#check-hearing) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#bell)

<a id="q-eyes"></a>

### 62   O guarda enxerga através da parede

```text
$realism-lab Repita duas saídas ocultas pela mesma parede.
Fixe os sinais e a semente aleatória.
Encontre a primeira diferença de mira,
marcador, pedido de rota ou movimento corporal.
Confira se o guarda reage ao me ver de novo.
```

[Ler o guia](../../studies/watch/README.md#two-hidden-turns) · [Guia de diagnóstico](GUIDE.md#check-detection) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#eyes)

<a id="q-sight"></a>

### 63   O alvo visível desaparece

```text
$realism-lab Compare um raio até o peito, uma grade
e amostras da superfície visível na mesma cobertura.
Registre falhas totais com metade da silhueta à mostra.
Gire a câmera e conte as mudanças de alerta.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/sight.html#sight) · [Guia de diagnóstico](GUIDE.md#check-detection) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#sight)

<a id="q-suspicion"></a>

### 64   Sou detectado atrás da cobertura

```text
$realism-lab Registre a última observação atualizada e o primeiro alerta.
Desloque os instantes de amostragem.
Compare confirmar a visão ao emitir o
alerta com atualizá-la quando a porta se move.
Informe detecções perdidas e o pico de custo dos raios.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/sight.html#timing) · [Guia de diagnóstico](GUIDE.md#check-actors) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#suspicion)

<a id="q-reset"></a>

### 65   Um NPC anda após reiniciar

```text
$realism-lab Atrase uma resposta de rota até depois de reiniciar.
Registre pedido, retorno, ativação e movimento após o reinício.
Descarte respostas antigas e demonstre que um novo destino ainda funciona.
```

[Ler o guia](../../studies/watch/moving.md) · [Guia de diagnóstico](GUIDE.md#check-replay) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#reset)

<a id="q-chase"></a>

### 66   Meu aliado vive dando meia-volta

```text
$realism-lab Repita o movimento do alvo com respostas de rota atrasadas.
Compare cancelar, aplicar um limite de distância,
reiniciar e conectar à rota com uma varredura.
Meça inversões, tempo para alcançar o alvo e atalhos através da cobertura.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/sight.html#pursuit) · [Guia de diagnóstico](GUIDE.md#check-path) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#chase)

↑ [Sumário](#contents)

<a id="topic-choices"></a>

## 67 – 72   Escolhas

<a id="q-wager"></a>

### 67   A escolha parece um chute

```text
$realism-lab Encontre uma escolha que pareça um chute.
Compare as ações válidas e as informações disponíveis na hora da decisão.
Experimente uma pista adicional e repita os dois desfechos sem dica.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/teahouse/#order) · [Guia de diagnóstico](GUIDE.md#check-economy) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#wager)

<a id="q-shortage"></a>

### 68   Uma compra bloqueia a tarefa seguinte

```text
$realism-lab Reproduza uma compra ou
fabricação que impeça a tarefa seguinte.
Encontre o menor grupo de tarefas que disputa os itens restantes.
Mostre o que vai faltar antes de pagar.
Teste uma alternativa e um reembolso.
```

[Ler o guia](../../skills/realism-lab/references/inventory.md) · [Guia de diagnóstico](GUIDE.md#check-inventory) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#shortage)

<a id="q-practice"></a>

### 69   Dois pedidos parecem iguais

```text
$realism-lab Escolha dois pedidos ou objetivos parecidos do meu jogo.
Deixe a diferença importante visível de relance sem depender de cor.
Teste texto longo, tela estreita e troca rápida.
```

[Ler o guia](../../skills/realism-lab/references/clarity.md) · [Guia de diagnóstico](GUIDE.md#check-genres) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#practice)

<a id="q-tactic"></a>

### 70   Uma opção desativada parece disponível

```text
$realism-lab Encontre uma ação desativada que pareça ativa.
Preserve a regra de disponibilidade.
Deixe o motivo claro com toque, teclado e controle.
Verifique se a indicação e o foco se
atualizam quando a ação fica disponível.
```

[Ler o guia](../../skills/realism-lab/references/menus.md) · [Guia de diagnóstico](GUIDE.md#check-menus) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#tactic)

<a id="q-promise"></a>

### 71   A escolha não deixa vestígios

```text
$realism-lab Use duas versões já existentes de uma cena posterior.
Mostre a escolha anterior numa fala, num
objeto ou no diário sem mudar a história.
Teste desfazer, jogar de novo e carregar
um jogo antigo sem essa escolha registrada.
```

[Ler o guia](../../skills/realism-lab/references/stories.md) · [Guia de diagnóstico](GUIDE.md#check-stories) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#promise)

<a id="q-invite"></a>

### 72   Um link substitui meu progresso

```text
$realism-lab Abra um convite ou uma repetição sobre uma fase inacabada.
Compare cancelar e aceitar ao recarregar,
repetir o link e usar um identificador inválido.
Preserve o ponto de controle até que o novo início seja aceito.
```

[Ler o guia](../../skills/realism-lab/references/history.md) · [Guia de diagnóstico](GUIDE.md#check-history) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#invite)

↑ [Sumário](#contents)

<a id="topic-access"></a>

## 73 – 78   Acessibilidade

<a id="q-switch"></a>

### 73   Jogar com um único botão

```text
$realism-lab Torne o caminho principal jogável com um botão.
Inclua falha, desfazer, mudanças de configuração e a tela final.
Teste manter o botão pressionado e perder o foco.
Diga o que foi simulado e o que ainda exige uma pessoa.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) · [Guia de diagnóstico](GUIDE.md#check-access) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#switch)

<a id="q-large"></a>

### 74   Alguns rótulos ficam cortados

```text
$realism-lab Teste a menor tela
compatível com fonte ampliada e traduções longas.
Reorganize uma tela cheia mantendo juntos o
valor atual, sua consequência e a opção de voltar.
Confira teclado e toque.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/tea/?read&still) · [Guia de diagnóstico](GUIDE.md#check-locale) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#large)

<a id="q-paperink"></a>

### 75   O texto some em movimento

```text
$realism-lab Encontre uma instrução
que desapareça quando o cenário se move.
Se puder, meça o fundo sob os caracteres.
Compare duas correções locais no mesmo instante da câmera.
Teste também uma cena sem alterações e controles desativados.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) · [Guia de diagnóstico](GUIDE.md#check-hud) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#paperink)

<a id="q-reader"></a>

### 76   O texto avança cedo demais

```text
$realism-lab Acompanhe a mensagem mais
longa, a rolagem, o salto e a retomada.
Deixe que eu controle o ritmo da leitura com os comandos existentes.
Confira o foco ao abrir as
configurações, voltar e concluir a última linha.
```

[Ler o guia](../../studies/tea/switch.md) · [Guia de diagnóstico](GUIDE.md#check-access) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#reader)

<a id="q-quiet"></a>

### 77   Há movimento demais na tela

```text
$realism-lab Adicione uma opção de
movimento reduzido a uma sequência existente.
Preserve as decisões e os sinais quando a
câmera parar ou uma transição for pulada.
Mude no meio da ação, pause e tente de novo sem som.
```

[Ler o guia](../../skills/realism-lab/references/access.md) · [Guia de diagnóstico](GUIDE.md#guide-interface) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#quiet)

<a id="q-words"></a>

### 78   O aviso depende do som

```text
$realism-lab Reproduza sem som um aviso com tempo limitado.
Preserve a identificação do evento, a
urgência e a direção quando relevante.
Compare o tempo restante para agir, as sobreposições
de legendas e o comportamento atrás de uma cobertura.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/echo.html) · [Guia de diagnóstico](GUIDE.md#check-feedback) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#words)

↑ [Sumário](#contents)

<a id="topic-motion"></a>

## 79 – 84   Animação 3D

<a id="q-seating"></a>

### 79   Um objeto flutua sobre o prato

```text
$realism-lab Apoie um objeto solto numa superfície curva desta cena.
Compare o posicionamento pelo pivô com
um ajuste por contato entre triângulos.
Mostre o contato de baixo.
Confira a malha exportada, um nível de
detalhe mais simples e o risco de tombar.
```

[Ler o guia](../../studies/tea/placement.md) · [Guia de diagnóstico](GUIDE.md#check-space) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#seating)

<a id="q-jet"></a>

### 80   O líquido cai sem peso

```text
$realism-lab Acompanhe um efeito em movimento da saída até o impacto.
Sincronize o trajeto visível, o som e a quantidade recebida.
Teste pausa, câmera lenta, erro de alvo e
salto da sequência sem contabilizar duas vezes.
```

[Ler o guia](../../studies/tea/pouring.md) · [Guia de diagnóstico](GUIDE.md#check-pouring) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#jet)

<a id="q-fold"></a>

### 81   A superfície fica preta ao se mover

```text
$realism-lab Inspecione um objeto que se deforma após a exportação.
Compare posições e normais na origem e
no motor de destino nos mesmos instantes.
Se fizer sentido, mude a pose base.
Confira a vista mais próxima, dois
instantes entre quadros-chave e o custo.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/reed/model.pt-BR.html#poses) · [Guia de diagnóstico](GUIDE.md#check-morphs) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#fold)

<a id="q-joints"></a>

### 82   As peças conectadas se afastam

```text
$realism-lab Reduza uma animação de peças rígidas sem perder um contato.
Compare todos os quadros-chave, a redução
automática e a preservação de alguns eventos no destino real.
Informe a maior folga e o quadro em que aparece.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston) · [Guia de diagnóstico](GUIDE.md#check-keys) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#joints)

<a id="q-flare"></a>

### 83   O brilho esconde a ação

```text
$realism-lab No material que mais chama a atenção,
isole cor, rugosidade, detalhe das normais e reflexo.
Fixe a exposição.
Mostre uma comparação à distância de jogo, em movimento e com outra luz.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/tea/?inspect&compare) · [Guia de diagnóstico](GUIDE.md#guide-space) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#flare)

<a id="q-warmup"></a>

### 84   A animação trava só na primeira vez

```text
$realism-lab Registre a primeira e a
segunda execução da animação que engasga.
Investigue o maior intervalo no jogo, na interface e na renderização.
Teste duas causas prováveis em separado.
Informe tempos de quadro, custo de inicialização e memória.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/teahouse/#timing) · [Guia de diagnóstico](GUIDE.md#check-evidence) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#warmup)

↑ [Sumário](#contents)

<a id="topic-combat"></a>

## 85 – 90   Combate

<a id="q-swing"></a>

### 85   Um golpe rápido passa direto

```text
$realism-lab Repita um ataque variando a taxa de
amostragem e a fase inicial entre dois valores cada.
Sobreponha a forma testada e a arma real.
Conte contatos perdidos e acertos falsos por dentro da curva.
Sugira a correção de menor custo que preserve a esquiva segura.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/arc/) · [Guia de diagnóstico](GUIDE.md#check-impact) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#swing)

<a id="q-dodge"></a>

### 86   Levo dano mesmo ao desviar

```text
$realism-lab Grave uma esquiva rente à arma.
Compare os candidatos da fase ampla com os
contatos confirmados, incluindo a separação vertical.
Teste um acerto de raspão, um erro por pouco e o
primeiro passo após o fim da invulnerabilidade.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/arc/?case=1438) · [Guia de diagnóstico](GUIDE.md#check-impact) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#dodge)

<a id="q-double"></a>

### 87   Um golpe me acerta duas vezes

```text
$realism-lab Registre ataque, personagem,
peça e instante durante uma fase de dano.
Inverta a ordem dos candidatos, adicione um
segundo colisor e repita após um cancelamento.
Preserve os ataques de múltiplos acertos intencionais.
```

[Ler o guia](../../skills/realism-lab/references/strike.md) · [Guia de diagnóstico](GUIDE.md#check-strike) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#double)

<a id="q-graze"></a>

### 88   O contato de raspão muda ao importar

```text
$realism-lab Reproduza um golpe de raspão no motor de destino.
Compare a pose original com os valores usados pela colisão.
Separe o arredondamento da entrada da consulta em si e
mantenha explícito qualquer intervalo de tempo ainda incerto.
```

[Ler o guia](../../studies/impact/space.md) · [Guia de diagnóstico](GUIDE.md#check-transfer) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#graze)

<a id="q-many"></a>

### 89   O combate trava na multidão

```text
$realism-lab Meça um golpe contra grupos
pequenos e grandes em áreas abertas e estreitas.
Compare testes diretos com um filtro que cubra o movimento dos dois lados.
Acompanhe acertos perdidos,
candidatos restantes, preparação e tempo total.
```

[Ler o guia](../../studies/impact/crowd.md) · [Guia de diagnóstico](GUIDE.md#check-evidence) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#many)

<a id="q-parry"></a>

### 90   Uma defesa atrasada me salva

```text
$realism-lab Repita um ataque ativando a defesa
pouco antes, no instante e logo após o contato.
Registre acerto, aparada ou incerteza.
Confira se uma defesa atrasada não apaga
dano anterior e teste o cancelamento no limite.
```

[Ver demo](https://dlcksghl159.github.io/realism-lab/arc/#parry) · [Guia de diagnóstico](GUIDE.md#check-strike) · [Explorar na web](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html#parry)

↑ [Sumário](#contents)
