<p align="center">
  <a lang="en" href="../../README.md">English</a> &ensp;
  <a lang="ko" href="../ko/README.md">한&#8288;국&#8288;어</a> &ensp;
  <a lang="ja" href="../ja/README.md">日&#8288;本&#8288;語</a> &ensp;
  <a lang="zh-Hans" href="../zh-Hans/README.md">简&#8288;体&#8288;中&#8288;文</a> &ensp;
  <a lang="zh-Hant" href="../zh-Hant/README.md">繁&#8288;體&#8288;中&#8288;文</a> &ensp;
  <a lang="es" href="../es/README.md">Español</a> &ensp;
  <strong lang="pt-BR">Português&nbsp;(Brasil)</strong> &ensp;
  <a lang="de" href="../de/README.md">Deutsch</a> &ensp;
  <a lang="fr" href="../fr/README.md">Français</a>
</p>

<a href="https://dlcksghl159.github.io/realism-lab/reed/film.pt-BR.html">
  <picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="cover.webp">
    <img width="100%" src="realism-lab.jpg" alt="Realism Lab · Gráficos, controles e interface · Assistir a Reedlight, um curta de 24 segundos que acompanha o mergulho de um martim-pescador">
  </picture>
</a>

<p align="center">
  <a href="#install"><b>Instalar</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/index.pt-BR.html"><b>Jogar&nbsp;Reedlight</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/model.pt-BR.html"><b>Explorar&nbsp;em&nbsp;3D</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/prompts/pt-BR.html">90&nbsp;prompts</a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/library/pt-BR.html">1.000&nbsp;notas&nbsp;de&nbsp;pesquisa</a>
</p>

[**Realism Lab**](https://dlcksghl159.github.io/realism-lab/index.pt-BR.html) é uma skill de código aberto que ajuda seu agente de programação a aprimorar **os gráficos, os controles e a experiência de quem joga** em projetos 2D e 3D. Você define as regras e o estilo visual. Se o ponto de aterrissagem some numa curva ou um botão demora a responder, reproduza esse momento e teste uma mudança por vez.

**Que imagem a câmera deve salvar?** [Tire uma foto pouco antes de o martim-pescador piscar](https://dlcksghl159.github.io/realism-lab/reed/index.pt-BR.html). Comparamos o último quadro que o jogo terminou de desenhar com o quadro seguinte. A avaliação da foto mudou em [42 dos 54 pares escolhidos pela dificuldade](../../studies/reed/shutter.md). Essa proporção não indica com que frequência o problema acontece numa partida comum.

Pressione `P` para pausar o voo e `L` para trocar de idioma sem perder o enquadramento nem as fotos. [Veja como reposicionamos uma instrução que cobria o olho da ave.](../../studies/reed/field/)

<a id="install"></a>

## Instalação

Cole esta linha no Codex. A branch `install` contém apenas a skill e a documentação.

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab
```

Você também pode rodar a [CLI do Skills](https://github.com/vercel-labs/skills#quick-start) na pasta do projeto com o Node.js 22.20 ou posterior. Escolha um dos dois métodos.

```sh
npx skills add https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab --agent codex
```

[Baixar o ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) · [SHA-256](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256) · [Instruções da skill](../../skills/realism-lab/SKILL.md) · [Guia de diagnóstico](GUIDE.md) · [62 guias](../../skills/realism-lab/references/)

<details>
<summary>Instalação manual, outros agentes e suporte a motores de jogos</summary>

- Extraia a pasta `realism-lab` do ZIP em `.agents/skills/` no projeto ou em `~/.agents/skills/` para sua conta. Confira se existe o arquivo `realism-lab/SKILL.md`. Se a skill não aparecer, reinicie o Codex.
- Para usar o Claude Code ou o Cursor, troque `--agent codex` por `--agent claude-code` ou `--agent cursor`. [Agentes compatíveis](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)
- Os exemplos usam o navegador, Three.js, Blender e Godot. No Unity ou no Unreal, adapte os testes às APIs de entrada, física e renderização do projeto. A comparação de funções entre linguagens não valida outros editores ou dispositivos físicos.

</details>

## Experimente no seu projeto

[Compare os ângulos de 45° e 62°](https://dlcksghl159.github.io/realism-lab/guide/#pt-BR/clarity). Dá para ver o besouro atrás da coruja? Adapte o pedido ao seu jogo e copie o texto. Para consultar o guia offline, abra `scripts/guide.html` na pasta da skill instalada.

[![A 45°, a coruja cobre parte do besouro. Ao inclinar a câmera para baixo a 62°, as silhuetas se separam.](../../web/guide/previews/pt-BR.webp)](https://dlcksghl159.github.io/realism-lab/guide/#pt-BR/clarity)

```text
$realism-lab Quando viro rápido, perco de vista o próximo telhado. Mantenha as regras do salto e o estilo visual.
Mude um único ajuste da câmera. Repita o percurso com o HUD visível em duas taxas de quadros.
Mostre quando consigo ver o ponto de aterrissagem antes e depois. Teste também uma inversão brusca de direção.
```

[Controlar o entregador](https://dlcksghl159.github.io/realism-lab/pixel/?watch) · [Comparar quatro câmeras](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [Mais prompts](PROMPTS.md) · [Revisar uma cena](../../skills/realism-lab/references/polish.md)

## Onde fica a linha d’água?

[![Uma boia vermelha com uma flâmula listrada sobe na onda diante do farol.](../../docs/media/wake/dusk.webp)](https://dlcksghl159.github.io/realism-lab/wake/watch.html#pt-BR)

[**Girar a câmera em 3D**](https://dlcksghl159.github.io/realism-lab/wake/#pt-BR&take=a&s=90&cross=60&t=3.335125&ink=1) · [Assistir ao vídeo de 32 s](https://dlcksghl159.github.io/realism-lab/wake/watch.html#pt-BR) · [Ver as medições](../../studies/wake/)

Neste quadro, a boia desce 17,5 cm quando o cálculo inclui o deslocamento lateral da onda. O mar continua parado. Experimente os dois métodos no corte em 2D.

## A mesma ave em três etapas

| [![Contorno do bico e das penas com material neutro](../../docs/media/reed/clay.webp)](../../docs/media/reed/clay.webp) | [![Penas coloridas e juncos em foco](../../docs/media/reed/color.webp)](../../docs/media/reed/color.webp) | [![Foco no olho mais próximo e fundo desfocado](../../docs/media/reed/lens.webp)](../../docs/media/reed/lens.webp) |
| :---: | :---: | :---: |
| [Forma e silhueta](../../studies/reed/shape.md) | [Cor e iluminação](../../studies/reed/light.md) | [Lente e foco](../../studies/reed/pupil.md) |

Mantivemos a pose, a luz e a câmera fixas. Primeiro, usamos um material neutro para examinar a forma. Depois, restauramos os shaders das penas e dos olhos. Por fim, combinamos a luz que passa por diferentes pontos da lente com o foco no olho mais próximo. [Mova a luz](https://dlcksghl159.github.io/realism-lab/reed/bench.html#plumage).

[**Gire a ave em 3D**](https://dlcksghl159.github.io/realism-lab/reed/model.pt-BR.html) · Observe como a luz muda na ponta da asa de baixo. [Baixar o GLB · 16,3 MB](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) · [Cena de 9 s](https://dlcksghl159.github.io/realism-lab/reed/return.mp4) · [Baixar a cena do Blender · 23,9 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.16.0/Reedlight.blend) · [Estudo no Blender](../../studies/reed/transfer/take.md)

[**Comparar duas importações no Godot**](https://dlcksghl159.github.io/realism-lab/reed/transfer.pt-BR.html) · No quadro 81, a mesma asa quase encosta nas costas de um lado e passa da altura da cabeça do outro. [Ver as medições](../../studies/reed/transfer/godot.md) · [Baixar o projeto do Godot · 12,3 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.17.0/reedlight-godot.zip) · [Demonstração · 14 s em inglês](https://dlcksghl159.github.io/realism-lab/reed/desk.mp4)

[Assistir ao curta de 24 s](https://dlcksghl159.github.io/realism-lab/reed/film.pt-BR.html) · [Comparar três montagens](https://dlcksghl159.github.io/realism-lab/reed/film.pt-BR.html#cuts) · [Ampliar os respingos](https://dlcksghl159.github.io/realism-lab/reed/film.pt-BR.html#spray) · [Ver os bastidores](../../studies/reed/)

## Compare as mudanças enquanto joga

| [![Locomotiva a vapor cruzando a ponte](../../docs/orchard/current.webp)](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) | [![Primeiro cliente, caderno de pedidos e três ingredientes](../../docs/media/tea/ticket.webp)](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) |
| --- | --- |
| **Reflexos** · [Arraste a divisória](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) e observe a água sob a ponte. Os pixels que mudaram aparecem em dourado. [Reproduzir o teste](../../studies/line/reflection.md). | **Legibilidade** · [Alterne entre as duas telas](https://dlcksghl159.github.io/realism-lab/teahouse/#ink). Entre 1.680 rótulos comparados nas mesmas condições, 44 ficaram abaixo da meta de contraste antes do ajuste e nenhum depois. [Ver as amostras](../../studies/tea/lettering.md). |

**Cadê as diagonais?** Abra o [Stick Check](https://dlcksghl159.github.io/realism-lab/look/#pt-BR) e selecione **Comparar ajustes de mira**. Ao simular um círculo pequeno com o analógico, uma zona morta por eixo anulou 12 das 360 direções. Uma zona morta circular manteve todas as direções. Quando aplicada duas vezes, anulou todas. [Repetir o teste](../../studies/look/).

[**Mova a barra de tempo**](https://dlcksghl159.github.io/realism-lab/hud/#pt-BR) até ver onde os pés tocam o galho. Mude de quadro. A ponta da asa também ficou visível? Você pode [comparar dois layouts nas suas capturas](../../studies/hud/) e salvar o resultado. [Veja a comparação · 20 s](https://dlcksghl159.github.io/realism-lab/hud/hud.pt-BR.mp4)

[Aumente o texto para 200%](https://dlcksghl159.github.io/realism-lab/cover/#pt-BR/200/eye). Onde você colocaria os três botões para deixar o olho da ave à vista?

Qual caneta toca primeiro a marca dourada? [Inverta a inclinação](https://dlcksghl159.github.io/realism-lab/pen/#pt-BR/60/250/1/1/0/1/0) · Dá para distinguir os avisos de dois cais diferentes? [Troque o remetente](https://dlcksghl159.github.io/realism-lab/quay/compare.html#pt-BR/24)

Abra os arquivos HTML do [Stick Check](../../skills/realism-lab/scripts/stick.html), do [HUD Check](../../skills/realism-lab/scripts/hud.html) e do [Frame Check](../../skills/realism-lab/scripts/frame.html) incluídos na skill. Eles funcionam sem internet e processam os registros dos controles e as capturas de tela na própria aba. Os jogos, vídeos e modelos são distribuídos separadamente.

## Nove jogos para abrir no navegador

| Jogo | O que experimentar | Guia para seu jogo |
| --- | --- | --- |
| [Reedlight](https://dlcksghl159.github.io/realism-lab/reed/index.pt-BR.html) | [Congelar uma batida de asas](https://dlcksghl159.github.io/realism-lab/reed/bench.html#wing) | [Captura e quadro exibido](../../skills/realism-lab/references/shutter.md) |
| [Yuja House](https://dlcksghl159.github.io/realism-lab/tea/) | [Servir chá com um único acionador](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) | [Controles acessíveis](../../skills/realism-lab/references/access.md) |
| [The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/) | [Acompanhar o trem na curva](https://dlcksghl159.github.io/realism-lab/line/?tour=bridge) | [Bielas e rodas](../../skills/realism-lab/references/miniatures.md) |
| [Rooftop Post](https://dlcksghl159.github.io/realism-lab/pixel/) | [Assumir o controle do entregador](https://dlcksghl159.github.io/realism-lab/pixel/?watch) | [Câmera e pixel art](../../skills/realism-lab/references/pixels.md) |
| [The Lacquer Court](https://dlcksghl159.github.io/realism-lab/court/) | [Pausar o duelo entre quadros-chave](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/120/154.5) | [Deformação e exportação](../../skills/realism-lab/references/skin.md) |
| [Moonwinder](https://dlcksghl159.github.io/realism-lab/moon/) | [Atrasar o sino em um passo da simulação](https://dlcksghl159.github.io/realism-lab/moonwinder.html?drop=83#bell) | [Direção do som e legendas](../../skills/realism-lab/references/hearing.md) |
| [Farwater](https://dlcksghl159.github.io/realism-lab/harbor/) | [Pular do barco antes da curva](https://dlcksghl159.github.io/realism-lab/farwater.html#timing) | [Plataformas móveis](../../skills/realism-lab/references/platforms.md) |
| [Last Dispatch](https://dlcksghl159.github.io/realism-lab/route/) | [Evitar que a seta cubra o pacote](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#loupe) | [HUD e texto](../../skills/realism-lab/references/hud.md) |
| [Morning Shift](https://dlcksghl159.github.io/realism-lab/play/) | [Contar as gotas que ainda estão no ar](https://dlcksghl159.github.io/realism-lab/flow.html) | [Resposta às ações](../../skills/realism-lab/references/feedback.md) |

## Pesquisa e execução local

As [1.000 notas de pesquisa](https://dlcksghl159.github.io/realism-lab/library/pt-BR.html) trazem links para fontes em nove idiomas, exercícios e guias. Pesquise em português, confira o texto em inglês e copie um pedido para testar a mudança no seu jogo. Cada nota informa o que foi consultado, como um trecho de legenda. Os [testes que realizamos](../../studies/) têm documentação própria. As instruções internas da skill, os estudos completos e as interfaces dos outros oito jogos estão em inglês. Você pode fazer os pedidos em português.

**Qual deve ser o próximo teste?** Nos dois jogos analisados, o critério que saiu na frente mudou conforme o número de testes. [Veja os resultados por quantidade](../../studies/forecast/budget.md) · [Compare suas opções](../../skills/realism-lab/references/scouting.md#when-the-last-slot-is-tied)

Para pesquisar sem internet, rode `python scripts/notes.py --edition pt-BR "deslizamento do pé"` na pasta da skill. Para testar todos os exemplos, baixe o repositório completo e execute o comando abaixo na raiz com o Python 3.10 ou posterior.

```sh
python tools/serve.py
```

[Abrir no seu computador](http://127.0.0.1:4178/) · [Ferramentas opcionais e requisitos](../../skills/realism-lab/references/tools.md)

[Como contribuir](../../CONTRIBUTING.md) · [Relatar um problema](https://github.com/dlcksghl159/realism-lab/issues) · [Versões](https://github.com/dlcksghl159/realism-lab/releases) · [Edição completa em inglês](../../README.md)

O código e as instruções do agente estão sob a licença [MIT](../../LICENSE). Os textos, as imagens e as comparações originais estão sob a licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Créditos e licenças de terceiros](../../ATTRIBUTION.md).
