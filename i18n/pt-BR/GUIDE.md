[English](../en/GUIDE.md) · [한국어](../ko/GUIDE.md) · [日本語](../ja/GUIDE.md) · [简体中文](../zh-Hans/GUIDE.md) · [繁體中文](../zh-Hant/GUIDE.md) · [Español](../es/GUIDE.md) · **Português (Brasil)** · [Deutsch](../de/GUIDE.md) · [Français](../fr/GUIDE.md)

# O que verificar primeiro em um jogo

[Instalar](README.md#install) · [Prompts para jogos](PROMPTS.md) · [Buscar nos 90 exemplos](https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html) · [Realism Lab](README.md)

Escolha um momento que dê para repetir com os mesmos comandos. Anote o que a pessoa precisa ver ou fazer e o que deve permanecer igual. Preserve as regras e a direção de arte de quem criou o jogo. Repita a ação na velocidade normal, com o HUD visível, e mude uma coisa por vez.

[![No mesmo instante, a asa do martim-pescador à esquerda está junto ao dorso e a da ave à direita passa da altura da cabeça.](../../docs/reed/stills/flight-clock.webp)](https://dlcksghl159.github.io/realism-lab/reed/transfer.pt-BR.html#clock/81)

No quadro 81, os dois lados usam a mesma malha, lente e iluminação. À esquerda, o movimento foi reamostrado a 30 Hz na importação. À direita, a animação segue os tempos originais do arquivo. Volte um quadro e repare na posição da ponta da asa em relação à cabeça. [**Comparar o quadro 81**](https://dlcksghl159.github.io/realism-lab/reed/transfer.pt-BR.html#clock/81)

<a id="contents"></a>

## Sumário

[Escolha do momento](#guide-start) · [Luz, materiais e profundidade](#guide-space) · [Câmera e enquadramento](#guide-camera) · [HUD, menus e controles](#guide-interface) · [Contato e movimento](#guide-motion) · [Animação após a importação](#guide-transfer) · [Ação e resposta](#guide-feedback) · [O que dá para saber ao jogar](#guide-signals) · [Vale a pena manter a mudança?](#guide-verify)

Cada link em negrito leva a um guia técnico em inglês. No fim de cada seção há exemplos em português que você pode copiar e enviar ao agente. A instalação é a mesma em todos os idiomas. [SKILL.md](../../skills/realism-lab/SKILL.md)

<a id="guide-start"></a>

## Escolha do momento

- <a id="check-polish"></a>**[Quando fica difícil acompanhar a ação](../../skills/realism-lab/references/polish.md)**<br>
  Acompanhe uma ação desde o primeiro sinal até o resultado. Marque o primeiro instante em que alguém poderia perder o fio da ação.

- <a id="check-direction"></a>**[Dois estilos funcionam bem](../../skills/realism-lab/references/direction.md)**<br>
  Mantenha o mesmo enquadramento e o HUD. Movimente a câmera na velocidade do jogo e compare qual detalhe chama a atenção primeiro.

- <a id="check-genres"></a>**[Convenções do gênero](../../skills/realism-lab/references/genres.md)**<br>
  Liste as informações necessárias para a próxima decisão. Oculte um indicador conhecido e observe qual pista desaparece.

- <a id="check-build"></a>**[Escala e distribuição](../../skills/realism-lab/references/build.md)**<br>
  Monte uma porta, um degrau e um personagem com formas simples na escala do jogo. Percorra o espaço antes de refinar os materiais.

- <a id="check-play"></a>**[Primeira ação jogável](../../skills/realism-lab/references/play.md)**<br>
  Deixe a pessoa tentar, errar e tentar de novo com os controles que costuma usar. Confira o que aparece na segunda tentativa.

- <a id="check-diagnosis"></a>**[Onde começa o problema](../../skills/realism-lab/references/diagnosis.md)**<br>
  Siga um comando do dispositivo até a tela ou um recurso do arquivo até um pixel. Localize a primeira divergência.

**Experimente estes pedidos** · [01 Refine um momento do jogo](PROMPTS.md#q-prototype) · [02 Defina a direção de arte](PROMPTS.md#q-look) · [↑ Sumário](#contents)

<a id="guide-space"></a>

## Luz, materiais e profundidade

- <a id="check-space"></a>**[Objetos flutuam](../../skills/realism-lab/references/space.md)**<br>
  Olhe rente ao chão. Meça a folga sob o ponto de apoio antes de ajustar a sombra.

- <a id="check-surface"></a>**[O metal parece plástico](../../skills/realism-lab/references/surface.md)**<br>
  Trave a exposição e passe uma faixa estreita de luz sobre o objeto. Verifique a cor, a rugosidade e as normais separadamente.

- <a id="check-mirror"></a>**[O reflexo desliza](../../skills/realism-lab/references/mirror.md)**<br>
  Mova a câmera de lado e acompanhe um poste e seu reflexo. Confira onde os dois se encontram no plano refletor.

- <a id="check-environment"></a>**[Água e clima](../../skills/realism-lab/references/environment.md)**<br>
  Repita uma tomada com a câmera baixa. Ative ondas, névoa e reflexos um de cada vez e observe a margem oposta.

- <a id="check-pouring"></a>**[O líquido cai fora do copo](../../skills/realism-lab/references/pouring.md)**<br>
  Acompanhe o bico da jarra e a primeira gota. Mova o copo e compare o ponto de saída com o de chegada.

- <a id="check-layers"></a>**[Penas ou fios de cabelo somem](../../skills/realism-lab/references/layers.md)**<br>
  Oculte a superfície de apoio por um instante. Veja se ela cobria as pontas ou preenchia uma abertura real.

- <a id="check-geometry"></a>**[A silhueta muda de repente](../../skills/realism-lab/references/geometry.md)**<br>
  Alterne entre dois níveis de detalhe na distância de troca. Meça em pixels as diferenças no contorno e em um ponto de contato.

- <a id="check-temporal"></a>**[As folhas cintilam](../../skills/realism-lab/references/temporal.md)**<br>
  Gire a câmera devagar e pare. Repita sem aproveitar os quadros anteriores para separar a cintilação em movimento do rastro que sobra ao parar.

**Experimente estes pedidos** · [34 O metal parece plástico](PROMPTS.md#q-surface) · [57 A água reflete algo errado](PROMPTS.md#q-water) · [↑ Sumário](#contents)

<a id="guide-camera"></a>

## Câmera e enquadramento

- <a id="check-clarity"></a>**[O alvo some de vista](../../skills/realism-lab/references/clarity.md)**<br>
  Aproxime-se com o HUD visível. Marque o primeiro quadro em que algo no primeiro plano encobre o alvo. Na tela mais estreita, o que precisa aparecer antes da decisão? Que detalhe pequeno deve continuar legível ao ampliar o campo de visão?

- <a id="check-camera"></a>**[A câmera atravessa a parede](../../skills/realism-lab/references/camera.md)**<br>
  Vire uma esquina apertada nos dois sentidos. Verifique o plano de corte próximo e a volta da câmera depois de passar pelo obstáculo.

- <a id="check-optics"></a>**[O foco fica atrás do assunto](../../skills/realism-lab/references/optics.md)**<br>
  Congele a pose. Compare a nitidez do olho mais próximo com a do fundo antes de mexer na intensidade do desfoque.

- <a id="check-look"></a>**[O zoom muda a mira](../../skills/realism-lab/references/look.md)**<br>
  Repita o mesmo movimento do analógico com dois campos de visão. Compare o ângulo de giro e a distância percorrida na tela.

- <a id="check-pixels"></a>**[Os sprites tremem](../../skills/realism-lab/references/pixels.md)**<br>
  Mova a câmera devagar e acompanhe um pé e a borda da plataforma. Confira a posição relativa depois do redimensionamento final.

- <a id="check-shutter"></a>**[A foto mostra outro instante](../../skills/realism-lab/references/shutter.md)**<br>
  Compare a foto salva com o último quadro que terminou de ser desenhado. Atrase o próximo quadro e confira qual pose o jogo avalia.

**Experimente estes pedidos** · [25 Um objeto esconde o personagem](PROMPTS.md#q-framing) · [38 A mira muda com o zoom](PROMPTS.md#q-aimzoom) · [↑ Sumário](#contents)

<a id="guide-interface"></a>

## HUD, menus e controles

- <a id="check-hud"></a>**[O texto some ao sol](../../skills/realism-lab/references/hud.md)**<br>
  Teste o trecho mais claro no tamanho real de jogo. Coloque um fundo atrás do texto e confira que detalhe próximo ele esconde.

- <a id="check-menus"></a>**[O foco fica preso](../../skills/realism-lab/references/menus.md)**<br>
  Abra um submenu, cancele e retome o jogo com um só dispositivo. Confira para onde vai o foco se o item anterior estiver desativado.

- <a id="check-locale"></a>**[A tradução fica cortada](../../skills/realism-lab/references/locale.md)**<br>
  Combine o texto mais longo, uma tecla com nome extenso e uma fonte grande. Abra e feche o menu na menor largura compatível.

- <a id="check-access"></a>**[Uma ação fica fora de alcance](../../skills/realism-lab/references/access.md)**<br>
  Complete o percurso com uma única forma de controle. Inclua um erro, uma mudança nos ajustes e a volta ao jogo.

- <a id="check-controls"></a>**[Um toque dispara duas ações](../../skills/realism-lab/references/controls.md)**<br>
  Pressione o botão, pause ou troque a atribuição e solte. Conte separadamente os comandos aceitos e as respostas na tela.

- <a id="check-selection"></a>**[O toque seleciona o vizinho](../../skills/realism-lab/references/selection.md)**<br>
  Toque em uma sobreposição, numa fresta e numa borda durante o movimento. Anote a ordem dos candidatos e a ação executada.

- <a id="check-visible"></a>**[Um objeto escondido é selecionado](../../skills/realism-lab/references/visible.md)**<br>
  Compare a superfície visível no ponto do toque com o identificador do objeto escolhido. Verifique as bordas translúcidas e a posição da câmera no instante do toque.

**Experimente estes pedidos** · [30 Fico preso no menu](PROMPTS.md#q-focus) · [74 Alguns rótulos ficam cortados](PROMPTS.md#q-large) · [↑ Sumário](#contents)

<a id="guide-motion"></a>

## Contato e movimento

- <a id="check-contact"></a>**[A aterrissagem parece leve](../../skills/realism-lab/references/contact.md)**<br>
  Alinhe o primeiro contato visível, a detecção da colisão e o início da reação. Veja o que se adianta ou se atrasa.

- <a id="check-stride"></a>**[Os pés deslizam nas curvas](../../skills/realism-lab/references/stride.md)**<br>
  Escolha um ponto do pé apoiado. Meça quanto ele se move em relação ao chão numa inversão brusca de direção.

- <a id="check-platforms"></a>**[A plataforma escapa](../../skills/realism-lab/references/platforms.md)**<br>
  Compare o último quadro com apoio e o primeiro no ar. Confira quanto da velocidade da plataforma o personagem leva consigo.

- <a id="check-animation"></a>**[A mão se solta do objeto](../../skills/realism-lab/references/animation.md)**<br>
  Siga o pulso, o ponto de apoio dos dedos e o cotovelo ao inverter o movimento rapidamente. Meça a folga antes de corrigir a pose.

- <a id="check-miniatures"></a>**[As rodas patinam na curva](../../skills/realism-lab/references/miniatures.md)**<br>
  Observe os dois eixos na curva mais fechada. Dê ré sobre a mesma junta e compare a distância de rolagem das rodas com o trecho percorrido no trilho.

- <a id="check-clearance"></a>**[As peças se atravessam](../../skills/realism-lab/references/clearance.md)**<br>
  Marque o que precisa ficar unido e onde deve haver folga. Examine o caminho entre as duas poses extremas.

- <a id="check-markers"></a>**[Falta o som de um passo](../../skills/realism-lab/references/markers.md)**<br>
  Faça uma atualização passar de antes para depois da marca de som. Repita na virada do ciclo e conte quantas vezes o som toca.

- <a id="check-release"></a>**[Os respingos seguem a ave](../../skills/realism-lab/references/release.md)**<br>
  Siga uma gota antes e depois de se soltar da asa. Confira o ponto de saída e a velocidade que ela herda.

**Experimente estes pedidos** · [32 Os pés patinam ao virar](PROMPTS.md#q-gait) · [18 As rodas deslizam na curva](PROMPTS.md#q-rails) · [↑ Sumário](#contents)

<a id="guide-transfer"></a>

## Animação após a importação

- <a id="check-transfer"></a>**[Editor e jogo mostram coisas diferentes](../../skills/realism-lab/references/transfer.md)**<br>
  Guarde o arquivo original e os ajustes de importação. Compare um ponto conhecido no mesmo instante e no mesmo sistema de coordenadas.

- <a id="check-keys"></a>**[Reduzir quadros-chave desalinha a articulação](../../skills/realism-lab/references/keys.md)**<br>
  Compare o original e a versão reduzida entre as chaves mantidas. Preserve a chave do contato e teste novamente.

- <a id="check-linear"></a>**[Falta uma volta](../../skills/realism-lab/references/linear.md)**<br>
  Siga um ponto longe do eixo durante toda a rotação. Poses idênticas no início e no fim podem esconder uma volta completa.

- <a id="check-skin"></a>**[A malha escorrega perto da articulação](../../skills/realism-lab/references/skin.md)**<br>
  Escolha um vértice e acompanhe os pesos e as transformações dos ossos até a posição final no mundo.

- <a id="check-morphs"></a>**[Uma superfície escurece ao se mover](../../skills/realism-lab/references/morphs.md)**<br>
  Mova a luz e compare as posições e as normais separadamente. Localize a primeira inversão de direção.

- <a id="check-carrier"></a>**[A asa dobra para o lado errado](../../skills/realism-lab/references/carrier.md)**<br>
  Passe a rotação do conjunto para um nó pai. Compare a deformação restante em instantes entre as poses originais.

**Experimente estes pedidos** · [81 A superfície fica preta ao se mover](PROMPTS.md#q-fold) · [54 O modelo se dobra ao exportar](PROMPTS.md#q-carriers) · [↑ Sumário](#contents)

<a id="guide-feedback"></a>

## Ação e resposta

- <a id="check-impact"></a>**[O golpe rápido não acerta](../../skills/realism-lab/references/impact.md)**<br>
  Desenhe a trajetória entre as atualizações. Teste um golpe que pega de raspão e outro que passa por um triz em alturas diferentes.

- <a id="check-strike"></a>**[Um golpe conta duas vezes](../../skills/realism-lab/references/strike.md)**<br>
  Acompanhe um ataque e seu alvo desde o contato até a separação. Registre qual evento confirma o acerto.

- <a id="check-feedback"></a>**[A tela demora a reagir](../../skills/realism-lab/references/feedback.md)**<br>
  Alinhe o comando aceito, a primeira resposta visível, o som e a vibração na mesma linha do tempo. Repita sem áudio.

- <a id="check-teaching"></a>**[A dica não fica na memória](../../skills/realism-lab/references/teaching.md)**<br>
  Peça mais uma tentativa sem mostrar a dica. Verifique se ainda há pistas no cenário que indiquem o que fazer.

- <a id="check-levels"></a>**[A curva aparece tarde demais](../../skills/realism-lab/references/levels.md)**<br>
  Aproxime-se de um ponto de referência pelos dois lados. Meça o tempo entre avistá-lo e a última chance de agir.

- <a id="check-variety"></a>**[As salas pedem sempre a mesma decisão](../../skills/realism-lab/references/variety.md)**<br>
  Mude a semente de geração e compare as rotas e escolhas que de fato mudam. Guarde um par de exemplos em que só a aparência seja diferente.

**Experimente estes pedidos** · [85 Um golpe rápido passa direto](PROMPTS.md#q-swing) · [20 Dois avisos se sobrepõem](PROMPTS.md#q-interrupt) · [↑ Sumário](#contents)

<a id="guide-signals"></a>

## O que dá para saber ao jogar

- <a id="check-detection"></a>**[O guarda enxerga através da parede](../../skills/realism-lab/references/detection.md)**<br>
  Repita a passagem pela esquina e desenhe as linhas de visão testadas. Veja quais pontos estavam realmente visíveis.

- <a id="check-hearing"></a>**[O som indica a direção errada](../../skills/realism-lab/references/hearing.md)**<br>
  Passe pela porta aberta e depois fechada. Compare a direção percebida, a legenda e o caminho por onde o som poderia chegar.

- <a id="check-actors"></a>**[O alarme dispara quando você já está escondido](../../skills/realism-lab/references/actors.md)**<br>
  Marque o último avistamento e o primeiro alerta. Identifique qual informação guardada ainda provoca a reação.

- <a id="check-path"></a>**[Um aliado volta pelo mesmo caminho](../../skills/realism-lab/references/path.md)**<br>
  Mova o destino durante o cálculo de uma rota. Veja se uma resposta atrasada substitui o trajeto mais recente.

- <a id="check-economy"></a>**[Duas ofertas parecem iguais](../../skills/realism-lab/references/economy.md)**<br>
  Mostre os custos e o que ainda será possível fazer depois de cada escolha. Pergunte o que dava para saber antes de confirmar.

- <a id="check-inventory"></a>**[O custo de fabricação passa despercebido](../../skills/realism-lab/references/inventory.md)**<br>
  Acompanhe um material da prévia até o comprovante. Compare a próxima ação disponível com o saldo exibido.

- <a id="check-history"></a>**[Um resultado volta depois de desfazer](../../skills/realism-lab/references/history.md)**<br>
  Desfaça durante a animação e reabra o jogo antes e depois de concluir o salvamento. Compare a tela com o último estado confirmado.

- <a id="check-stories"></a>**[Uma escolha anterior foi esquecida](../../skills/realism-lab/references/stories.md)**<br>
  Salve a partida após escolher e volte ao local. Compare o detalhe de que o personagem se lembra com o que foi gravado.

**Experimente estes pedidos** · [64 Sou detectado atrás da cobertura](PROMPTS.md#q-suspicion) · [17 Desfazer repete uma recompensa](PROMPTS.md#q-undo) · [↑ Sumário](#contents)

<a id="guide-verify"></a>

## Vale a pena manter a mudança?

- <a id="check-playtest"></a>**[Teste com uma pessoa](../../skills/realism-lab/references/playtest.md)**<br>
  Compare um acerto e uma falha na mesma situação. Pergunte o que a pessoa viu antes de explicar a pista planejada.

- <a id="check-replay"></a>**[A repetição sai diferente](../../skills/realism-lab/references/replay.md)**<br>
  Mantenha o estado inicial, os instantes dos comandos e a semente. Procure o primeiro estado diferente antes de comparar os placares finais.

- <a id="check-evidence"></a>**[A taxa de quadros cai](../../skills/realism-lab/references/evidence.md)**<br>
  Registre os intervalos entre quadros durante a ação no dispositivo de destino. Separe a primeira execução da repetição imediata.

- <a id="check-findings"></a>**[Um resultado de outro projeto](../../skills/realism-lab/references/findings.md)**<br>
  Anote o que mudou na câmera, nos recursos, no aparelho ou nos tempos. Use os resultados publicados para escolher um teste na sua cena.

- <a id="check-scouting"></a>**[O que pesquisar a seguir](../../skills/realism-lab/references/scouting.md)**<br>
  Anote uma decisão que o resultado poderia mudar. Procure a mesma ação com outras palavras e leia um caso que ficou de fora da primeira busca. Você faria outro teste?

- <a id="check-visits"></a>**[Qual replay vale a pena ver primeiro?](../../skills/realism-lab/references/visits.md)**<br>
  Compare o total de erros em cada local, o número de partidas com erro e a taxa de erro por visita. Se o primeiro lugar mudar, veja o que um único ajuste pode resolver.

- <a id="check-tools"></a>**[É preciso medir](../../skills/realism-lab/references/tools.md)**<br>
  Comece com um caso conhecido e outro com uma falha proposital. Verifique se a ferramenta detecta a falha antes de confiar na leitura.

**Experimente estes pedidos** · [60 O efeito simplificado continua lento](PROMPTS.md#q-cost) · [59 Objetos em movimento deixam rastros](PROMPTS.md#q-history) · [↑ Sumário](#contents)

---

Ao apresentar a mudança, inclua os passos para repetir a cena, o antes e o depois nas mesmas condições, um caso em que a melhora foi menor e o custo medido no aparelho usado. Desfaça a alteração se a ação principal ficar mais difícil de enxergar.

Separe as medições dos relatos de quem jogou. A repetição mostra quando o aviso apareceu. Pergunte à pessoa o que chamou a atenção e o que ela fez em seguida.
