<p align="center">
  <a lang="en" href="../../README.md">English</a> &ensp;
  <strong lang="ko">한&#8288;국&#8288;어</strong> &ensp;
  <a lang="ja" href="../ja/README.md">日&#8288;本&#8288;語</a> &ensp;
  <a lang="zh-Hans" href="../zh-Hans/README.md">简&#8288;体&#8288;中&#8288;文</a> &ensp;
  <a lang="zh-Hant" href="../zh-Hant/README.md">繁&#8288;體&#8288;中&#8288;文</a> &ensp;
  <a lang="es" href="../es/README.md">Español</a> &ensp;
  <a lang="pt-BR" href="../pt-BR/README.md">Português&nbsp;(Brasil)</a> &ensp;
  <a lang="de" href="../de/README.md">Deutsch</a> &ensp;
  <a lang="fr" href="../fr/README.md">Français</a>
</p>

<a href="https://dlcksghl159.github.io/realism-lab/reed/film.ko.html">
  <picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="cover.webp">
    <img width="100%" src="realism-lab.jpg" alt="Realism Lab · 게임 그래픽과 조작감, UI와 UX · 물총새가 물속으로 뛰어드는 24초 영상 Reedlight 보기">
  </picture>
</a>

<p align="center">
  <a href="#install"><b>설&#8288;치</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/index.ko.html"><b>Reedlight&nbsp;플&#8288;레&#8288;이</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/model.ko.html"><b>3&#8288;D&nbsp;체&#8288;험</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/prompts/ko.html">요&#8288;청&nbsp;예&#8288;시&nbsp;90&#8288;개</a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/library/ko.html">연&#8288;구&nbsp;노&#8288;트&nbsp;1,000&#8288;개</a>
</p>

[**Realism Lab**](https://dlcksghl159.github.io/realism-lab/index.ko.html) 스킬은 코딩 에이전트가 2D·3D 게임의 **그래픽과 조작감, UI와 UX**를 다듬도록 돕습니다. 어떤 재미를 줄지는 만드는 사람이 정합니다. 달리다가 착지할 곳이 시야에서 사라지거나 버튼을 눌러도 반응이 늦다면, 그 순간을 똑같이 재현하고 한 가지씩 바꿔 봅니다.

**셔터를 누른 순간, 어떤 사진이 남아야 할까요?** [물총새가 눈을 감기 직전에 찍어 보세요](https://dlcksghl159.github.io/realism-lab/reed/index.ko.html). 게임이 마지막으로 그린 화면을 저장할 때와 다음 화면을 기다릴 때를 비교했습니다. 일부러 차이가 나기 쉬운 상황을 골랐더니 [54쌍 중 42쌍에서 사진 판정이 달라졌습니다](../../studies/reed/shutter.md). 실제 플레이에서 실수가 생길 확률을 뜻하지는 않습니다.

`P`로 시간을 멈추고 `L`로 언어를 바꿔 보세요. 구도와 사진은 그대로 유지됩니다. [안내 문구에 가려졌던 새의 눈을 어떻게 드러냈는지 비교해 보세요.](../../studies/reed/field/)

<a id="install"></a>

## 설치하기

Codex에 아래 한 줄을 붙여 넣으세요. `install` 브랜치에는 스킬과 관련 문서만 들어 있습니다.

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab
```

또는 프로젝트 폴더에서 Node.js 22.20 이상으로 [Skills CLI](https://github.com/vercel-labs/skills#quick-start)를 실행하세요. 한 가지 방법만 쓰면 됩니다.

```sh
npx skills add https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab --agent codex
```

[스킬 ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) · [SHA-256](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256) · [스킬 지침](../../skills/realism-lab/SKILL.md) · [증상별 점검 안내서](GUIDE.md) · [가이드 61개](../../skills/realism-lab/references/)

<details>
<summary>직접 설치하기 · 다른 에이전트와 게임 엔진에서 쓰기</summary>

- ZIP 안의 `realism-lab` 폴더를 프로젝트의 `.agents/skills/` 또는 개인용 `~/.agents/skills/`에 풀어 주세요. `realism-lab/SKILL.md`가 있는지 확인하고, 목록에 안 보이면 Codex를 다시 시작하세요.
- Claude Code나 Cursor에서는 `--agent codex`를 `--agent claude-code` 또는 `--agent cursor`로 바꾸세요. [지원 목록](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)
- 예제는 브라우저, Three.js, Blender, Godot에서 만들었습니다. Unity나 Unreal에서는 프로젝트의 입력·물리·렌더링 API에 맞춰 적용하세요. 코드 비교만으로 다른 엔진이나 실제 기기에서의 동작까지 확인할 수는 없습니다.

</details>

## 내 프로젝트에 바로 써 보기

[카메라를 45°와 62°로 기울인 두 화면](https://dlcksghl159.github.io/realism-lab/guide/#ko/clarity)에서 올빼미 뒤의 풍뎅이를 찾아보세요. 요청문을 내 게임에 맞게 고쳐서 복사할 수 있어요. 설치한 스킬의 `scripts/guide.html`을 열면 오프라인에서도 쓸 수 있습니다.

[![45°로 내려다보면 올빼미가 풍뎅이를 일부 가려요. 62°로 바꾸면 두 윤곽이 분리돼요.](../../web/guide/previews/ko.webp)](https://dlcksghl159.github.io/realism-lab/guide/#ko/clarity)

```text
$realism-lab 빠르게 방향을 틀면 다음 지붕이 안 보여. 점프 규칙과 그림체는 그대로 둬.
카메라 설정 하나만 바꿔서 HUD를 켠 채 같은 경로를 두 가지 프레임률로 재생해 줘.
바꾸기 전후에 착지 지점이 언제 보이는지 보여주고, 급하게 돌아설 때도 확인해 줘.
```

[직접 달려 보기](https://dlcksghl159.github.io/realism-lab/pixel/?watch) · [카메라 4종 비교](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [다른 예시 고르기](PROMPTS.md) · [한 장면을 검토하는 법](../../skills/realism-lab/references/polish.md)

## 부표가 허공에 뜨는 이유

[![등대 앞 파도 위에 줄무늬 깃발을 단 빨간 부표가 떠 있어요.](../../docs/media/wake/dusk.webp)](https://dlcksghl159.github.io/realism-lab/wake/watch.html#ko)

[**3D로 둘러보기**](https://dlcksghl159.github.io/realism-lab/wake/#ko&take=a&s=90&cross=60&t=3.335125&ink=1) · [32초 영상 보기](https://dlcksghl159.github.io/realism-lab/wake/watch.html#ko) · [측정 과정 보기](../../studies/wake/)

파도가 옆으로 움직인 거리까지 계산하면 이 장면에서 부표가 17.5cm 내려갑니다. 파도는 멈춘 그대로예요. 2D 단면을 열어 두 방법을 비교해 보세요.

## 물총새 한 마리, 세 가지 렌더링

| [![색을 빼고 본 부리와 깃털의 윤곽](../../docs/media/reed/clay.webp)](../../docs/media/reed/clay.webp) | [![색과 빛이 들어간 깃털과 뒤쪽 갈대](../../docs/media/reed/color.webp)](../../docs/media/reed/color.webp) | [![가까운 쪽 눈에 초점을 맞추고 흐려진 배경](../../docs/media/reed/lens.webp)](../../docs/media/reed/lens.webp) |
| :---: | :---: | :---: |
| [형태와 실루엣](../../studies/reed/shape.md) | [색과 빛](../../studies/reed/light.md) | [렌즈와 초점](../../studies/reed/pupil.md) |

새의 자세와 조명, 카메라를 고정했습니다. 단색 재질로 형태를 살피고, 깃털과 눈의 셰이더를 복원한 뒤, 렌즈의 여러 지점을 통과한 빛을 합쳐 가까운 쪽 눈에 초점을 맞췄습니다. [조명을 직접 움직여 보세요](https://dlcksghl159.github.io/realism-lab/reed/bench.html#plumage).

[**물총새를 3D로 돌려 보기**](https://dlcksghl159.github.io/realism-lab/reed/model.ko.html) · 아래쪽 날개 끝의 빛이 어떻게 달라지는지 비교해 보세요. [GLB 받기 · 16.3MB](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) · [9초 영상](https://dlcksghl159.github.io/realism-lab/reed/return.mp4) · [Blender 원본 받기 · 23.9MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.16.0/Reedlight.blend) · [Blender 실험 보기](../../studies/reed/transfer/take.md)

[**Godot에서 달라진 날갯짓 보기**](https://dlcksghl159.github.io/realism-lab/reed/transfer.ko.html) · 81번째 프레임에서 같은 날개가 A에서는 등에 거의 붙어 있고 B에서는 머리 위로 솟아 있습니다. [측정 결과 보기](../../studies/reed/transfer/godot.md) · [Godot 프로젝트 받기 · 12.3MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.17.0/reedlight-godot.zip) · [조작 영상 · 14초](https://dlcksghl159.github.io/realism-lab/reed/desk.ko.mp4)

[24초 영상 보기](https://dlcksghl159.github.io/realism-lab/reed/film.ko.html) · [편집본 3개 비교](https://dlcksghl159.github.io/realism-lab/reed/film.ko.html#cuts) · [물보라 확대](https://dlcksghl159.github.io/realism-lab/reed/film.ko.html#spray) · [제작 과정](../../studies/reed/)

## 직접 바꿔 보면 보이는 차이

| [![다리 위를 지나는 증기 기관차](../../docs/orchard/current.webp)](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) | [![첫 손님과 주문서, 고명 세 가지](../../docs/media/tea/ticket.webp)](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) |
| --- | --- |
| **반사광** · [경계선을 움직여](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) 다리 아래를 보세요. 금색은 달라진 픽셀입니다. [실험 방법](../../studies/line/reflection.md) | **글자 가독성** · [두 화면을 번갈아 보세요](https://dlcksghl159.github.io/realism-lab/teahouse/#ink). 같은 조건의 글자 표본 1,680개 중 대비 목표에 못 미친 표본은 44개에서 0개로 줄었습니다. [측정 기준](../../studies/tea/lettering.md) |

**대각선 입력이 왜 사라질까요?** [Stick Check](https://dlcksghl159.github.io/realism-lab/look/)에서 **Compare fine aim**을 누르세요. 스틱을 작은 원으로 돌리는 테스트에서 축마다 데드존을 따로 적용하면 360방향 중 12방향이 사라졌습니다. 원형 데드존을 한 번 적용하면 모두 남았지만, 두 번 적용하면 전부 사라졌습니다. [같은 입력으로 재현하기](../../studies/look/)

[**시간 막대를 직접 옮겨 보세요.**](https://dlcksghl159.github.io/realism-lab/hud/#ko) 물총새 발이 가지에 닿는 순간이 잘 보이나요? 이번에는 날개 끝도 보이는지 확인하세요. [내 게임 화면으로 두 배치를 비교](../../studies/hud/)하고 결과를 이미지로 저장할 수도 있습니다. [20초 비교 영상 보기](https://dlcksghl159.github.io/realism-lab/hud/hud.ko.mp4)

[글자를 200%로 키워 보세요.](https://dlcksghl159.github.io/realism-lab/cover/#ko/200/eye) 버튼 세 개를 어디에 두어야 새의 눈이 보일까요?

어느 펜이 금색 표시에 먼저 닿을까요? [기울기 뒤집기](https://dlcksghl159.github.io/realism-lab/pen/#ko/60/250/1/1/0/1/0) · 다른 선착장을 지목한 두 무전이 똑같아 보이나요? [발신자 바꿔 보기](https://dlcksghl159.github.io/realism-lab/quay/compare.html#ko/24)

스킬에 들어 있는 [Stick Check](../../skills/realism-lab/scripts/stick.html), [HUD Check](../../skills/realism-lab/scripts/hud.html)와 [Frame Check](../../skills/realism-lab/scripts/frame.html)는 HTML 파일을 직접 열어 오프라인으로 쓸 수 있습니다. 입력 기록과 화면 캡처는 브라우저 탭 안에서만 처리합니다. 게임·영상·모델은 별도로 제공합니다.

## 브라우저에서 해보는 게임 아홉 편

| 게임 | 해볼 것 | 내 게임에 적용하기 |
| --- | --- | --- |
| [Reedlight](https://dlcksghl159.github.io/realism-lab/reed/index.ko.html) | [날갯짓 멈춰 보기](https://dlcksghl159.github.io/realism-lab/reed/bench.html#wing) | [셔터와 화면 시점](../../skills/realism-lab/references/shutter.md) |
| [Yuja House](https://dlcksghl159.github.io/realism-lab/tea/) | [스위치 하나로 차 대접하기](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) | [입력 접근성](../../skills/realism-lab/references/access.md) |
| [The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/) | [기차가 커브 도는 모습 따라가기](https://dlcksghl159.github.io/realism-lab/line/?tour=bridge) | [연결부와 바퀴](../../skills/realism-lab/references/miniatures.md) |
| [Rooftop Post](https://dlcksghl159.github.io/realism-lab/pixel/) | [배달원 이어서 조작하기](https://dlcksghl159.github.io/realism-lab/pixel/?watch) | [픽셀 카메라](../../skills/realism-lab/references/pixels.md) |
| [The Lacquer Court](https://dlcksghl159.github.io/realism-lab/court/) | [키프레임 사이에서 결투 멈추기](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/120/154.5) | [스키닝과 내보내기](../../skills/realism-lab/references/skin.md) |
| [Moonwinder](https://dlcksghl159.github.io/realism-lab/moon/) | [종소리 한 틱 늦추기](https://dlcksghl159.github.io/realism-lab/moonwinder.html?drop=83#bell) | [방향과 소리 자막](../../skills/realism-lab/references/hearing.md) |
| [Farwater](https://dlcksghl159.github.io/realism-lab/harbor/) | [회전하기 전 배에서 뛰어내리기](https://dlcksghl159.github.io/realism-lab/farwater.html#timing) | [움직이는 발판](../../skills/realism-lab/references/platforms.md) |
| [Last Dispatch](https://dlcksghl159.github.io/realism-lab/route/) | [화살표가 소포를 가리지 않게 하기](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#loupe) | [HUD와 글자](../../skills/realism-lab/references/hud.md) |
| [Morning Shift](https://dlcksghl159.github.io/realism-lab/play/) | [공중에 있는 물방울 세기](https://dlcksghl159.github.io/realism-lab/flow.html) | [행동과 피드백](../../skills/realism-lab/references/feedback.md) |

## 연구 노트와 로컬 실행

[연구 노트 1,000개](https://dlcksghl159.github.io/realism-lab/library/ko.html)에는 9개 언어로 발표된 자료의 원문 링크, 확인한 범위, 실습과 관련 가이드가 있습니다. 한국어로 검색해 실험 절차와 영어 원문을 함께 확인하고 한국어 요청문을 복사할 수 있어요. 영상의 자막 일부를 읽은 경우와 [직접 실험한 경우](../../studies/)를 구분합니다. 요청 예시, 영상 자막과 3D 뷰어는 한국어로 볼 수 있습니다. 스킬 본문과 상세 연구, 나머지 게임 8개의 조작 안내는 영어입니다. 에이전트에는 한국어로 요청하세요.

**다음엔 무엇을 실험할까요?** 게임 두 편을 조사했더니 실험을 몇 개 고르느냐에 따라 유리한 선정 기준이 달라졌어요. [실험 개수별 결과 보기](../../studies/forecast/budget.md) · [직접 후보 비교하기](../../skills/realism-lab/references/scouting.md#when-the-last-slot-is-tied)

설치한 스킬 폴더에서 `python scripts/notes.py --edition ko "발 미끄러짐"`으로 오프라인 검색이 가능합니다. 예제 전체를 실행하려면 메인 저장소를 내려받고 루트에서 Python 3.10 이상으로 아래 명령을 실행하세요.

```sh
python tools/serve.py
```

[내 컴퓨터에서 열기](http://127.0.0.1:4178/) · [선택 도구와 준비물](../../skills/realism-lab/references/tools.md)

[기여 방법](../../CONTRIBUTING.md) · [문제 제보](https://github.com/dlcksghl159/realism-lab/issues) · [릴리스](https://github.com/dlcksghl159/realism-lab/releases) · [영어판 전체 보기](../../README.md)

코드와 에이전트 지침은 [MIT](../../LICENSE), 직접 만든 글·이미지·비교 자료는 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)으로 제공합니다. [출처와 외부 자료의 라이선스](../../ATTRIBUTION.md)
