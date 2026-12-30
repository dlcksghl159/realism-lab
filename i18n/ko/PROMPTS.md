[English](../en/PROMPTS.md) · **한국어** · [日本語](../ja/PROMPTS.md) · [简体中文](../zh-Hans/PROMPTS.md) · [繁體中文](../zh-Hant/PROMPTS.md) · [Español](../es/PROMPTS.md) · [Português (Brasil)](../pt-BR/PROMPTS.md) · [Deutsch](../de/PROMPTS.md) · [Français](../fr/PROMPTS.md)

# 게임 개발 요청 예시

[**웹에서 찾아보기**](https://dlcksghl159.github.io/realism-lab/prompts/ko.html) · [스킬 설치](README.md#install) · [증상별 점검 안내서](GUIDE.md) · [Realism Lab](README.md)

Realism Lab을 설치한 게임 프로젝트에서 아래 요청을 사용해 보세요. 장면과 입력 장치, 목표 프레임률을 내 게임에 맞게 바꿔도 좋아요.

<a id="contents"></a>

## 목차

| 01 – 30 | 31 – 60 | 61 – 90 |
| --- | --- | --- |
| [시작하기](#topic-design) | [3D 공간](#topic-world) | [NPC](#topic-npc) |
| [2D와 스프라이트](#topic-paper) | [조준](#topic-turn) | [선택과 결과](#topic-choices) |
| [퍼즐](#topic-yard) | [소리](#topic-sound) | [접근성](#topic-access) |
| [플레이와 조작](#topic-play) | [사진과 영상](#topic-capture) | [3D 움직임](#topic-motion) |
| [카메라와 UI](#topic-ui) | [렌더링](#topic-graphics) | [전투 판정](#topic-combat) |

<a id="topic-design"></a>

## 01 – 06   시작하기

<a id="q-prototype"></a>

### 01   한 장면을 끝까지 다듬기

```text
$realism-lab 내 게임에서 한 동작을
골라 규칙과 그림체를 유지한 채 다듬어 줘.
실제 플레이 속도에서 화면, 조작, 피드백 중 어디서 처음 어긋나는지 찾아 줘.
한 가지만 바꿔 같은 카메라로 전후를
비교하고 갑자기 방향을 바꿔도 확인해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/polish.md) · [증상별 점검 안내서](GUIDE.md#check-polish) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#prototype)

<a id="q-look"></a>

### 02   그림의 방향 잡기

```text
$realism-lab 첫 만남을 두 가지 시각 스타일로 보여 줘.
실제 플레이 거리에서 HUD를 켜고 비교해 줘.
한쪽을 골라 이동, 실패, 재시도까지 이어 보고
다른 쪽이 더 잘 보이는 경우도 하나 남겨 줘.
```

[가이드 읽기](../../skills/realism-lab/references/direction.md) · [증상별 점검 안내서](GUIDE.md#check-direction) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#look)

<a id="q-screen"></a>

### 03   첫 화면 설계하기

```text
$realism-lab 게임에서 처음 조작할 수 있는 화면을 만들어 줘.
무엇을 선택하고 어떤 비용을 치르는지 보여 줘.
포커스, 긴 문구, 한 손 조작, 사용할 수 없는 동작에서
돌아오는 경로를 확인하고 지원하는 가장 작은 화면으로 캡처해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/frame/) · [증상별 점검 안내서](GUIDE.md#check-menus) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#screen)

<a id="q-tutorial"></a>

### 04   동작 하나를 자연스럽게 가르치기

```text
$realism-lab 지형 배치로 동작 하나를 익힐 수 있게 해 줘.
다음 구간은 낯선 형태로 만들고 힌트를 빼 봐.
그 동작을 쓰지 않고도 통과되는지 확인하고 처음
하는 사람에게 어떻게 검증할지 짧게 정리해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/teaching.md) · [증상별 점검 안내서](GUIDE.md#check-teaching) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#tutorial)

<a id="q-pair"></a>

### 05   동료가 뭘 하는지 안 보여요

```text
$realism-lab 협동 게임에서 음성 채팅을 끄고
물건을 건네는 장면을 양쪽 화면으로 재현해 줘.
도중에 끊겼을 때 전후로 누가 물건을 가졌는지 보여 줘.
규칙은 유지하고 두 사람이 직접 확인해야 하는 부분을 짚어 줘.
```

[가이드 읽기](../../skills/realism-lab/references/genres.md#cooperative-and-online-play) · [증상별 점검 안내서](GUIDE.md#check-clarity) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#pair)

<a id="q-speed"></a>

### 06   커브가 너무 늦게 보여요

```text
$realism-lab 트랙과 차량 조작감은 유지해 줘.
출구가 처음 보이는 지점과 제동할 수 있는 마지막 지점을 표시해 줘.
카메라 설정 하나를 바꿔 두 속도에서 비교하고,
앞차가 있을 때와 카메라 기울임을 줄였을 때도 확인해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/genres.md#racing-and-vehicles) · [증상별 점검 안내서](GUIDE.md#check-levels) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#speed)

↑ [목차](#contents)

<a id="topic-paper"></a>

## 07 – 12   2D와 스프라이트

<a id="q-snap"></a>

### 07   화면을 옮기면 캐릭터가 떨려요

```text
$realism-lab 스프라이트 카메라의 떨림을 재현해 줘.
화면에서 한쪽 발이 멈춰 있어야 하는 구간을 골라 월드 좌표를
따로 반올림할 때와 카메라 위치를 뺀 뒤 반올림할 때를 비교해 줘.
음수 좌표, 느린 이동, 화면 크기 변경도 시험해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [증상별 점검 안내서](GUIDE.md#check-pixels) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#snap)

<a id="q-edge"></a>

### 08   지붕 끝에서 점프를 놓쳐요

```text
$realism-lab 가장 아슬아슬한 틈에서 버튼을
짧게 눌렀을 때와 길게 눌렀을 때를 비교해 줘.
도약 가능한 시간대의 처음과 끝을 정지 상태와 전력 질주로 각각 시험해 줘.
안내 표시가 어떤 입력을 가정하는지도 알려 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/pixel/?auto&full&marks&pace=.7) · [증상별 점검 안내서](GUIDE.md#guide-interface) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#edge)

<a id="q-stamp"></a>

### 09   아이템이 하늘에 묻혀요

```text
$realism-lab 가장 밝은 화면을 배경으로 수집 아이템의
테두리를 없앤 버전과 두 가지 굵기로 그린 버전을 비교해 줘.
원래 크기와 절반 크기로 보고, 대비 수치로 알 수
있는 것과 플레이어에게 직접 물어볼 것을 나눠 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/frame/) · [증상별 점검 안내서](GUIDE.md#check-clarity) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#stamp)

<a id="q-tiles"></a>

### 10   타일 사이에 실금이 생겨요

```text
$realism-lab 타일을 그리는 단계, 아틀라스 가장자리,
최종 화면 확대율을 따라 틈이 처음 생기는 곳을 찾아 줘.
충돌 격자는 그대로 두고 음수 월드
좌표와 가장 멀리 축소한 화면에서도 확인해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/pixels.md) · [증상별 점검 안내서](GUIDE.md#check-pixels) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#tiles)

<a id="q-attachment"></a>

### 11   소품이 캐릭터에서 떨어져 보여요

```text
$realism-lab 스프라이트 자세마다 이름이 있는 기준점에 소품을 붙여 줘.
걷기, 방향 전환, 착지, 좌우 반전 프레임을 두 배율에서 비교해 줘.
의도치 않게 가장 멀리 벌어지는 순간을 표시해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/pixels.md) · [증상별 점검 안내서](GUIDE.md#check-animation) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#attachment)

<a id="q-hint"></a>

### 12   터치 버튼이 착지 지점을 가려요

```text
$realism-lab 다음 착지 지점이 보이도록 터치 버튼을 배치해 줘.
두 손가락을 누르는 순서를 바꾸고, 제스처 취소, 점프 중 화면
크기 변경, 버튼을 누른 채 일시 정지를 푸는 상황도 확인해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/controls.md) · [증상별 점검 안내서](GUIDE.md#check-clarity) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#hint)

↑ [목차](#contents)

<a id="topic-yard"></a>

## 13 – 18   퍼즐

<a id="q-first"></a>

### 13   힌트가 다음 수를 가려요

```text
$realism-lab 퍼즐의 정답과 난도는 유지한 채 첫 두 수를 다시 보여 줘.
힌트가 바뀐 타일을 가리거나 너무 늦게 뜨는 순간을 찾아 줘.
한 가지만 바꿔 비교한 뒤 힌트를 꺼도 확인해 줘.
```

[가이드 읽기](../../studies/line/puzzles.md) · [증상별 점검 안내서](GUIDE.md#check-teaching) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#first)

<a id="q-target"></a>

### 14   엉뚱한 물건이 선택돼요

```text
$realism-lab 가장 복잡한 화면에서 물건의 중앙,
가장자리 바로 옆, 일부러 비워 둔 틈을 눌러 봐.
오선택과 무반응 횟수를 나눠 세고, 후보 검사
순서를 뒤집거나 잘못 고른 대가를 바꿔서도 비교해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/pick/) · [증상별 점검 안내서](GUIDE.md#check-selection) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#target)

<a id="q-costs"></a>

### 15   누를 곳이 너무 작아요

```text
$realism-lab 실제 물체 크기와 더 넓은 터치 영역을 같은 오차로 눌러 봐.
정확한 선택, 오선택, 놓친 횟수를 나눠 세어 줘.
잘못 누른 대가가 커지면 어느 지점에서 더 나은 방식이 바뀌는지 보여 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/orchard/#study) · [증상별 점검 안내서](GUIDE.md#check-selection) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#costs)

<a id="q-markers"></a>

### 16   빠른 동작에서 소리가 빠져요

```text
$realism-lab 프레임이 늦거나 재생 속도가
바뀌어도 동작에 맞춘 소리가 한 번씩만 나게 해 줘.
탐색, 일시 정지 후 재개, 애니메이션 중단을
포함해 수정 전후의 이벤트 기록을 비교해 줘.
```

[가이드 읽기](../../studies/line/events.md) · [증상별 점검 안내서](GUIDE.md#check-markers) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#markers)

<a id="q-undo"></a>

### 17   실행 취소를 하면 보상이 또 나와요

```text
$realism-lab 실제 한 수에 실행 취소와 다시 실행을 연결해 줘.
애니메이션 도중 중단하고, 취소 뒤 다른
수를 두고, 체크포인트에서 다시 시작해 봐.
판 상태, 재화, 턴 수와 한 번만 나와야 할 효과를 확인해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/history.md) · [증상별 점검 안내서](GUIDE.md#check-history) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#undo)

<a id="q-rails"></a>

### 18   곡선에서 바퀴가 미끄러져요

```text
$realism-lab 가장 급한 곡선에서 앞뒤 차축과 연결봉을 추적해 줘.
속도를 올렸을 때 접촉과 미끄러짐을
재고 연결 구간을 후진으로 다시 지나가 봐.
화면에 그리는 메시와 충돌 판정용 형상은 따로 확인해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/miniatures.md) · [증상별 점검 안내서](GUIDE.md#check-miniatures) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#rails)

↑ [목차](#contents)

<a id="topic-play"></a>

## 19 – 24   플레이와 조작

<a id="q-controls"></a>

### 19   눌렀는데 점프를 안 해요

```text
$realism-lab 점프 입력이 빠지는 상황을 재현해 줘.
30·60·120Hz에서 짧게 누른 다음, 입력 전달을 늦춰 봐.
한 가지를 고치기 전후로 놓친 점프, 늦은
점프, 의도치 않은 점프를 구분해 보여 줘.
```

[가이드 읽기](../../studies/route/handling.md) · [증상별 점검 안내서](GUIDE.md#guide-interface) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#controls)

<a id="q-interrupt"></a>

### 20   경고 두 개가 서로 가려요

```text
$realism-lab 지원하는 가장 작은 화면에서
자막과 큰 글씨를 켜고 경고 두 개를 동시에 띄워 줘.
급한 행동이 먼저 읽혀야 해.
긴 키 이름, 화면을 누르는 엄지, 도중에 끊기는
상황을 시험하고 잘린 글자, 겹침과 반응 시간을 기록해 줘.
```

[가이드 읽기](../../studies/moon/navigation.md) · [증상별 점검 안내서](GUIDE.md#guide-feedback) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#interrupt)

<a id="q-interaction"></a>

### 21   실패했다고 뜨는데 동작은 돼요

```text
$realism-lab 착지 직전에 누른 사용
버튼을 입력이 유효한 마지막 틱까지 추적해 줘.
서로 모순되는 문구와 일시 정지 후에 잘못 실행된 횟수를 세어 줘.
실제로 놓치면 몇 초를 잃는지도 알려 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/farwater.html?station=0&press=-3#timing) · [증상별 점검 안내서](GUIDE.md#check-feedback) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#interaction)

<a id="q-bindings"></a>

### 22   키를 바꾸니 조작이 꼬여요

```text
$realism-lab 키 중복, 변경 취소, 초기화, 기기 재연결을 시험해 줘.
화면의 조작 안내에도 실제 설정을 반영하고 메뉴에서
누른 버튼이 게임 속 동작으로 이어지지 않는지 확인해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/controls.md) · [증상별 점검 안내서](GUIDE.md#check-controls) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#bindings)

<a id="q-deck"></a>

### 23   움직이는 발판에서 밀려나요

```text
$realism-lab 움직이는 발판 끝까지 걸어서 나가 보고, 끝에서 점프도 해 봐.
틱 빈도를 바꾸고 발판을 회전시켜서 지지 상태, 발판
기준으로 밀린 거리, 이탈 속도와 착지 위치를 비교해 줘.
```

[가이드 읽기](../../studies/landing/transfer.md) · [증상별 점검 안내서](GUIDE.md#check-platforms) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#deck)

<a id="q-loop"></a>

### 24   다시 시작하면 목표를 놓쳐요

```text
$realism-lab 성공, 실패, 결과 표시 중 재시도를 재현해 줘.
목표와 결과, 다음 행동이 언제부터 읽히는지 확인해 줘.
체크포인트와 보상 규칙은 두고 지난 상태가 남은 안내 하나만 고쳐 줘.
```

[가이드 읽기](../../skills/realism-lab/references/feedback.md) · [증상별 점검 안내서](GUIDE.md#check-play) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#loop)

↑ [목차](#contents)

<a id="topic-ui"></a>

## 25 – 30   카메라와 UI

<a id="q-framing"></a>

### 25   소품이 캐릭터를 가려요

```text
$realism-lab 세로와 가로 화면에서 가장
가까운 장애물 뒤로 캐릭터를 이동시켜 줘.
중심 광선 판정과 윤곽에서 보이는 부분을 비교해 줘.
구도를 바꾼 뒤 앞이 얼마나 일찍
보이는지 재고 처음 가려지는 프레임을 보여 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=camera#compare) · [증상별 점검 안내서](GUIDE.md#check-clarity) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#framing)

<a id="q-camera"></a>

### 26   카메라가 벽을 뚫어요

```text
$realism-lab 안쪽 모서리, 낮은 출입구, 벽 옆에서 도는 장면을 기록해 줘.
카메라 중심에서 광선 하나를 쏠 때와
카메라의 부피를 따라 충돌을 검사할 때를 비교해 줘.
화면 모서리가 잘리는 횟수와 원래 거리로 복귀하는 시간을 재 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera) · [증상별 점검 안내서](GUIDE.md#check-camera) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#camera)

<a id="q-readability"></a>

### 27   햇빛 아래서 HUD가 사라져요

```text
$realism-lab 밝은 장면과 어두운 장면에서 HUD를 봐 줘.
휴대폰 크기, 글자 200% 확대, 색을 뺀
화면에서도 행동 하나와 목표 하나가 읽히게 해 줘.
키보드와 터치 조작을 모두 유지해 줘.
```

[가이드 읽기](../../studies/route/wayfinding.md#can-the-words-survive-the-light) · [증상별 점검 안내서](GUIDE.md#check-hud) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#readability)

<a id="q-marker"></a>

### 28   표식이 캐릭터를 덮어요

```text
$realism-lab 점프 한 번과 급회전을 다시 보여 줘.
경유지 표식이 캐릭터와 조작 버튼을 피하게 해 줘.
겹침 횟수, 숨은 프레임 수, 갑자기 튄
횟수를 세고 가장 거슬리는 전환 구간을 보여 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) · [증상별 점검 안내서](GUIDE.md#check-clarity) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#marker)

<a id="q-glyph"></a>

### 29   작은 글씨가 흐려요

```text
$realism-lab 가장 작은 키 안내를 두
가지 픽셀 밀도에서 가로와 세로로 캡처해 줘.
화면에 보이는 크기를 고정하고 글자를 그리는 방식을 바꿔 봐.
선명해진 경우와 나빠진 경우를 보여 주고
키를 바꿔도 문구가 들어가는지 확인해 줘.
```

[가이드 읽기](../../studies/docks/type.md) · [증상별 점검 안내서](GUIDE.md#check-hud) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#glyph)

<a id="q-focus"></a>

### 30   메뉴에서 빠져나오지 못해요

```text
$realism-lab 컨트롤러만으로 설정을 바꾸고 돌아와 봐.
뒤로 갔을 때 포커스를 돌려주고 연결이
끊기면 다른 기기로 이어갈 수 있게 해 줘.
메뉴를 닫는 버튼이 게임 속 동작까지 실행하지 않는지 확인해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/menus.md) · [증상별 점검 안내서](GUIDE.md#check-menus) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#focus)

↑ [목차](#contents)

<a id="topic-world"></a>

## 31 – 36   3D 공간

<a id="q-hinge"></a>

### 31   움직일 때 갑옷이 겹쳐요

```text
$realism-lab 관절로 이어진 부품 하나를 골라 가져온
애니메이션의 중간 자세와 복귀까지 한 주기를 살펴 줘.
틈을 단위와 함께 재고, 윤곽을 유지하며 한
군데만 바꾼 뒤 가장 가까운 관절도 다시 확인해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=hinge#compare) · [증상별 점검 안내서](GUIDE.md#check-clearance) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#hinge)

<a id="q-gait"></a>

### 32   방향을 틀면 발이 미끄러져요

```text
$realism-lab 움직이는 발판에서 보폭을 속도에
맞추는 방식과 디딘 발을 고정하는 방식을 비교해 줘.
직진과 회전 중 발판 기준으로 발이 밀린 거리를 재고, 발끝이
떨어질 때와 가장자리를 벗어날 때, 무릎이 끝까지 펴질 때를 확인해 줘.
```

[가이드 읽기](../../studies/docks/gait.md) · [증상별 점검 안내서](GUIDE.md#check-stride) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#gait)

<a id="q-contact"></a>

### 33   물체가 바닥에서 떠 있어요

```text
$realism-lab 떠 있거나 파묻힌 소품을 하나
찾아 회전시키면서 받침면과의 거리를 재 줘.
뜨면 양수, 파묻히면 음수로 표시해 줘.
그림자를 바꾸기 전에 소품에 맞춘 지지
형상을 시험하고 가장 어긋난 자세를 보여 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/ground.html) · [증상별 점검 안내서](GUIDE.md#check-space) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#contact)

<a id="q-surface"></a>

### 34   금속이 플라스틱 같아요

```text
$realism-lab 주요 소품 하나의 재질을 확인해 줘.
카메라, 노출, 조명을 고정하고 재질 채널 하나만 바꿔 차이를 캡처해 줘.
표면을 비스듬히 스쳐 보는 각도에서도 다시 비교해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/lab.html?scene=desk#compare) · [증상별 점검 안내서](GUIDE.md#check-surface) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#surface)

<a id="q-budget"></a>

### 35   멀어지면 윤곽이 갑자기 바뀌어요

```text
$realism-lab 같은 카메라 경로에서 두 단계의 메시를 비교해 줘.
윤곽 차이가 가장 큰 부분과 물체가 맞닿는 곳 하나를 살펴 줘.
삼각형 수 상한을 유지하고 수정한 뒤 다른 각도에서도 확인해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/mesh.html) · [증상별 점검 안내서](GUIDE.md#check-geometry) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#budget)

<a id="q-skyline"></a>

### 36   먼 산의 능선이 무너져요

```text
$realism-lab 지형의 삼각형 수를 고정하고
착지 지점과 새로운 두 시점에서 능선을 비교해 줘.
걸어 다닐 수 있는 표면의 오차도 따로 잰 다음 어느 메시를 쓸지 판단해 줘.
```

[가이드 읽기](../../studies/docks/ridge.md) · [증상별 점검 안내서](GUIDE.md#check-geometry) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#skyline)

↑ [목차](#contents)

<a id="topic-turn"></a>

## 37 – 42   조준

<a id="q-deadzone"></a>

### 37   약한 대각선 입력이 사라져요

```text
$realism-lab 스틱을 놓았을 때 얼마나 쏠리는지 재 줘.
내 게임에서 같은 입력 기록으로 원형 데드존과 축별 데드존을 비교해 줘.
놓친 방향 전환 횟수와 의도한 대각선이 처음 틀어지는 지점을 보여 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/look/#fine/42) · [증상별 점검 안내서](GUIDE.md#check-look) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#deadzone)

<a id="q-aimzoom"></a>

### 38   확대하면 조준이 어긋나요

```text
$realism-lab 가장 넓은 시야각과 가장 좁은
시야각에서 감도 규칙 두 가지를 비교해 줘.
조준선 근처에서 조금 고칠 때와 같은
월드 목표를 향해 급히 돌 때를 시험해 줘.
기본값을 바꾸기 전에 각각 무엇이 나아지고 어려워지는지 보여 줘.
```

[가이드 읽기](../../skills/realism-lab/references/look.md#choose-a-zoom-rule) · [증상별 점검 안내서](GUIDE.md#check-look) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#aimzoom)

<a id="q-delta"></a>

### 39   프레임률에 따라 마우스 회전량이 달라져요

```text
$realism-lab 마우스 이동량과 스틱 입력을 따로 기록해 줘.
두 렌더링 속도에서 프레임 하나를 길게 지연시키며 같은 회전을 재현해 줘.
총각도, 한 번에 가장 크게 돈 각도, 일시 정지
중 입력, 포커스 복귀 후 첫 회전을 확인해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/look.md#name-the-unit-before-tuning-the-value) · [증상별 점검 안내서](GUIDE.md#guide-camera) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#delta)

<a id="q-pinch"></a>

### 40   두 손가락으로 확대하면 목표가 밀려요

```text
$realism-lab 두 손가락을 옮기며
확대해도 그 사이에 같은 물체가 남도록 해 줘.
버튼 근처에 두 번째 손가락을 대고, 터치
취소, 화면 크기 변경, 확대 한계를 시험해 줘.
남은 손가락이 뜻하지 않은 쓸기 동작으로 이어지는지도 봐 줘.
```

[가이드 읽기](../../skills/realism-lab/references/look.md#keep-the-center-of-a-pinch-still) · [증상별 점검 안내서](GUIDE.md#guide-camera) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#pinch)

<a id="q-catchup"></a>

### 41   한 번 끊기면 카메라가 확 돌아가요

```text
$realism-lab 화면을 한 번 그리기 전에
시뮬레이션이 세 번 진행되게 하고 그사이에 조준해 봐.
입력이 몇 번 적용됐는지 세고, 실제 행동에 쓰인
방향을 기록해서 조준선과 일치하는지 확인해 줘.
```

[가이드 읽기](../../studies/look/) · [증상별 점검 안내서](GUIDE.md#guide-camera) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#catchup)

<a id="q-railaim"></a>

### 42   스틱으로 좁은 길을 걷기 어려워요

```text
$realism-lab 같은 원본 입력을 두 가지 반응 곡선에
넣어 좁은 길 걷기와 카메라 미세 회전을 비교해 줘.
길 가장자리에서 벗어난 거리와 의도적으로 가능한 최소 회전량을 기록해 줘.
결과가 뒷받침하면 두 동작의 설정을 나눠 줘.
```

[가이드 읽기](../../skills/realism-lab/references/look.md#inspect-the-stick-at-three-places) · [증상별 점검 안내서](GUIDE.md#guide-interface) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#railaim)

↑ [목차](#contents)

<a id="topic-sound"></a>

## 43 – 48   소리

<a id="q-doorway"></a>

### 43   소리가 벽 너머를 가리켜요

```text
$realism-lab 내 레벨에서 음원부터 듣는 사람까지 두 경로를 따라가 줘.
문 하나를 움직여 들리는 방향, 음량 이득과 자막을 비교해 줘.
경로를 그려 주고 어디를 단순화했는지 밝혀 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/echo.html) · [증상별 점검 안내서](GUIDE.md#check-hearing) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#doorway)

<a id="q-sync"></a>

### 44   물에 닿기도 전에 소리가 나요

```text
$realism-lab 두 재생 속도에서 화면에
물체가 닿은 때와 효과음이 시작된 때를 재 줘.
이벤트 시각, 예약된 오디오 샘플, 처음 닿아 보인 프레임을 기록해 줘.
오디오 장치 자체의 지연은 따로 다뤄 줘.
```

[가이드 읽기](../../studies/reed/film/sound.md) · [증상별 점검 안내서](GUIDE.md#check-contact) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#sync)

<a id="q-cue"></a>

### 45   발소리가 중간에 빠져요

```text
$realism-lab 화면이 잠깐 멈춰도 들려야
할 발소리가 모두 한 번씩만 나게 해 줘.
반복 구간의 경계, 일시 정지, 재생 위치 변경, 끝점과
정확히 겹칠 때, 역재생을 확인하고 발생 기록을 보여 줘.
```

[가이드 읽기](../../skills/realism-lab/references/markers.md#traverse-an-interval) · [증상별 점검 안내서](GUIDE.md#check-markers) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#cue)

<a id="q-caption"></a>

### 46   소리만으로는 신호를 알기 어려워요

```text
$realism-lab 중요한 소리 하나를 방향과
지속 시간이 보이는 행동 안내로 바꿔 줘.
음소거, 회전 중, 두 이벤트가 겹칠 때를 시험해 줘.
자막에도 원래 적용되던 정보 공개 범위가 지켜지는지 확인해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/hearing.md#render-and-caption) · [증상별 점검 안내서](GUIDE.md#check-access) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#caption)

<a id="q-doorloop"></a>

### 47   웅웅거리는 소리의 방향이 자꾸 바뀌어요

```text
$realism-lab 비슷한 두 통로 근처에서 소리가 나는 방향을 안정시켜 줘.
천천히 가로지르며 경로가 바뀐 횟수를 세고, 사용 중인 통로를 닫아 봐.
대신 쓸 경로로 바뀔 때까지 얼마나 걸리는지 재 줘.
```

[가이드 읽기](../../skills/realism-lab/references/hearing.md#keep-a-loop-stable) · [증상별 점검 안내서](GUIDE.md#check-hearing) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#doorloop)

<a id="q-cutcue"></a>

### 48   화면 전환에서 소리가 두 번 나요

```text
$realism-lab 재생 속도를 바꿔 편집한 카메라 영상에 효과음을 맞춰 줘.
원본 시각, 출력 프레임과 오디오 샘플 위치를 표시해 줘.
장면이 바뀌는 순간에 걸친 이벤트와 다른
각도에서 다시 보여 주는 이벤트를 각각 시험해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/markers.md#match-a-replay-to-a-new-camera-edit) · [증상별 점검 안내서](GUIDE.md#check-markers) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#cutcue)

↑ [목차](#contents)

<a id="topic-capture"></a>

## 49 – 54   사진과 영상

<a id="q-expose"></a>

### 49   본 순간 그대로 사진을 남기기

```text
$realism-lab 내 게임에 사진 모드를 만들어 줘.
마지막으로 그리기를 마친 장면에서 HUD를 빼고 저장해 줘.
셔터를 누를 때 회전, 눈 깜박임, 화면 크기 변경이 겹치는
상황을 시험하고 저장된 사진과 판정에 쓰인 정확한 시점을 보여 줘.
```

[가이드 읽기](../../studies/reed/shutter.md) · [증상별 점검 안내서](GUIDE.md#check-shutter) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#expose)

<a id="q-pupil"></a>

### 50   피사체에 초점 맞추기

```text
$realism-lab 내 카메라로 초점을 시험할 장면을 만들어 줘.
어두운 피사체 뒤에는 밝은 배경을, 렌즈 앞에는 가느다란 장애물을 둬.
노출을 고정한 채 두 조리개 값을 비교하고 세로 화면에서도 반복해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/reed/bench.html#lens) · [증상별 점검 안내서](GUIDE.md#check-optics) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#pupil)

<a id="q-stroke"></a>

### 51   날갯짓이 멈춰 보여요

```text
$realism-lab 빠른 반복 동작을 세 프레임률에서
재생하고 한 프레임이 늦어진 상황도 시험해 줘.
잘 보이는 점 하나가 동작 주기에서 어디에 있는지 추적해 줘.
타이밍과 셰이딩을 따로 바꿔 보고 움직이는 화면으로 비교해 줘.
```

[가이드 읽기](../../studies/reed/cadence.md) · [증상별 점검 안내서](GUIDE.md#guide-transfer) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#stroke)

<a id="q-spray"></a>

### 52   물방울이 공중에 붙어 있어요

```text
$realism-lab 움직이는 물체에서 효과가 자연스럽게 떨어져 나오게 해 줘.
떨어지는 지점의 회전 운동도 반영해 줘.
물체를 멈추고 카메라만 움직여, 접촉 직전과 직후에
입자가 표면과 어떤 위치 관계에 있는지 확인해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/reed/film.ko.html#spray) · [증상별 점검 안내서](GUIDE.md#check-release) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#spray)

<a id="q-join"></a>

### 53   장면이 바뀔 때 화면이 튀어요

```text
$realism-lab 가장 어려운 카메라 전환을 골라 같은
시뮬레이션 프레임에서 즉시 전환과 연속 이동을 비교해 줘.
둘 다 눈이나 손잡이 한 곳을 따라가고,
다시 조작할 수 있는 첫 순간까지 확인해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/reed/film.ko.html#cuts) · [증상별 점검 안내서](GUIDE.md#guide-camera) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#join)

<a id="q-carriers"></a>

### 54   내보낸 모델이 심하게 접혀요

```text
$realism-lab 움직이는 단일 메시와 부위별로 묶은 리그를 비교해 줘.
같은 원본 자세와 같은 수의 변형 타깃을 쓰고 새 시각에 표본을 뽑아 줘.
끝부분의 최대 위치 오차와 뒤집힌 법선을 보여
주고 파일 크기를 잰 뒤 실제 가져올 도구에서 열어 봐.
```

[가이드 읽기](../../skills/realism-lab/references/carrier.md) · [증상별 점검 안내서](GUIDE.md#check-carrier) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#carriers)

↑ [목차](#contents)

<a id="topic-graphics"></a>

## 55 – 60   렌더링

<a id="q-mirror"></a>

### 55   반사가 표면에 그려 놓은 것 같아요

```text
$realism-lab 거칠기, 조명, 카메라를 고정해 줘.
물체가 닿는 곳과 솟아 있는 모서리에서 멀리 둔
반사 프로브와 주변을 반영한 국소 반사를 비교해 줘.
더 나빠진 각도, 화면 밖 물체의 반사와 프레임 비용도 확인해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=mirror#compare) · [증상별 점검 안내서](GUIDE.md#check-mirror) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#mirror)

<a id="q-bounce"></a>

### 56   방이 평면처럼 보여요

```text
$realism-lab 환경 맵 하나만 쓴 방에 주변
물체의 반사와 간접광을 더해 전후를 비교해 줘.
각 효과를 하나씩 꺼 봐.
움직이는 모서리와 결과가 가장 나쁜
카메라 각도를 보여 주고 GPU 비용을 확인해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/lens.html) · [증상별 점검 안내서](GUIDE.md#guide-space) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#bounce)

<a id="q-water"></a>

### 57   수면에 엉뚱한 물체가 비쳐요

```text
$realism-lab 낮은 곳, 높은 곳,
비스듬한 각도에서 수면의 평면 반사를 살펴 줘.
물에 잠긴 형상을 따로 표시하고 클리핑으로 물
위에 보이는 부분까지 잘리지 않는지 확인해 줘.
일반 카메라와 그림자 패스도 시험해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/farwater.html?view=reflection&split=45#compare) · [증상별 점검 안내서](GUIDE.md#check-environment) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#water)

<a id="q-trees"></a>

### 58   움직이면 나뭇잎이 반짝거려요

```text
$realism-lab 실제 화면에서 나무가 차지하는 픽셀 높이에
맞춰 한 장으로 만든 잎과 여러 겹으로 만든 잎을 비교해 줘.
알파 임곗값을 맞추고 짧은 카메라 이동을 한 프레임씩 넘겨 봐.
정지 화면에서 차지하는 면적과 프레임 간 변화를 따로 재 줘.
```

[가이드 읽기](../../studies/docks/canopy.md) · [증상별 점검 안내서](GUIDE.md#check-temporal) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#trees)

<a id="q-history"></a>

### 59   움직이는 물체에 잔상이 남아요

```text
$realism-lab 이전 프레임 정보를 사용할 때와 끌 때 같은 움직임을 재생해 줘.
캐릭터와 뒤쪽 배경, 멈춘 직후 첫 프레임을
비교하고 잔상과 깜박임을 구분해 기록해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/lab.html#motion) · [증상별 점검 안내서](GUIDE.md#check-temporal) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#history)

<a id="q-cost"></a>

### 60   효과를 가볍게 해도 여전히 느려요

```text
$realism-lab 같은 게임 경로를 반복하며 두 버전을 번갈아 측정해 줘.
GPU 작업 시간, 실제 프레임 간격, 목표 시간을 넘긴 횟수를 비교해 줘.
가장 느린 장면과 포기한 화질, 아직 시험하지 않은 기기도 밝혀 줘.
```

[가이드 읽기](../../studies/docks/budget.md) · [증상별 점검 안내서](GUIDE.md#check-evidence) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#cost)

↑ [목차](#contents)

<a id="topic-npc"></a>

## 61 – 66   NPC

<a id="q-bell"></a>

### 61   경비병이 유인 소리를 무시해요

```text
$realism-lab 유인에 실패한 장면을 재현해 줘.
음원 위치와 소리가 난 틱을 따로 바꿔
가며 전달 경로와 청취 한계를 기록해 줘.
소리 전달, 몸을 돌린 때, 붙잡은 때를 구분하고
순찰 단계별로 소리를 내지 않았을 때와 비교해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/moonwinder.html#bell) · [증상별 점검 안내서](GUIDE.md#check-hearing) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#bell)

<a id="q-eyes"></a>

### 62   경비병이 벽 너머를 봐요

```text
$realism-lab 같은 벽 뒤에 숨은 다음 서로 다른 두 출구로 나가 봐.
단서와 난수 시드를 고정하고 경비병의 조준, 표식,
경로 요청, 첫걸음이 언제부터 달라지는지 찾아 줘.
내가 다시 보이면 반응하는지도 확인해 줘.
```

[가이드 읽기](../../studies/watch/README.md#two-hidden-turns) · [증상별 점검 안내서](GUIDE.md#check-detection) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#eyes)

<a id="q-sight"></a>

### 63   보이는 표적을 놓쳐요

```text
$realism-lab 같은 엄폐물에서 가슴으로 향하는 광선
하나, 격자 검사, 표면에서 뽑은 가시성 표본을 비교해 줘.
윤곽이 절반이나 드러났는데도 전혀 감지하지 못한 경우를 기록해 줘.
시야를 돌리며 경계 상태가 바뀐 횟수도 세어 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/sight.html#sight) · [증상별 점검 안내서](GUIDE.md#check-detection) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#sight)

<a id="q-suspicion"></a>

### 64   숨었는데도 발각돼요

```text
$realism-lab 가장 최근에 직접 관측한
시각과 처음 경보가 뜬 시각을 기록해 줘.
검사 시점을 옮겨 보고 경보 직전에 재확인하는
방식과 문이 움직일 때 갱신하는 방식을 비교해 줘.
감지를 놓친 횟수와 광선 검사의 최대 비용을 알려 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/sight.html#timing) · [증상별 점검 안내서](GUIDE.md#check-actors) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#suspicion)

<a id="q-reset"></a>

### 65   재시작한 뒤 NPC가 저절로 움직여요

```text
$realism-lab 경로 계산 응답이 초기화 뒤에 도착하게 해 줘.
요청, 응답, 경로 적용과 초기화 후 움직임을 기록해 줘.
오래된 응답을 버린 다음 새 목표로는 정상적으로 움직이는지 확인해 줘.
```

[가이드 읽기](../../studies/watch/moving.md) · [증상별 점검 안내서](GUIDE.md#check-replay) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#reset)

<a id="q-chase"></a>

### 66   동료가 자꾸 돌아서요

```text
$realism-lab 움직이는 목표를 두고 경로 계산이 늦어지게 해 줘.
요청 취소, 거리 임곗값, 시작점에서 재탐색, 이동
구간의 충돌을 확인하며 경로에 합류하는 방식을 비교해 줘.
역주행 횟수, 따라잡는 시간, 엄폐물을 뚫은 횟수를 재 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/sight.html#pursuit) · [증상별 점검 안내서](GUIDE.md#check-path) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#chase)

↑ [목차](#contents)

<a id="topic-choices"></a>

## 67 – 72   선택과 결과

<a id="q-wager"></a>

### 67   감으로 찍어야 하는 선택이 있어요

```text
$realism-lab 찍는 느낌이 드는 선택 하나를 찾아 줘.
확정하는 순간 가능한 행동과 그때 플레이어가 알고 있는 정보를 대조해 줘.
단서를 하나 더한 뒤, 힌트를 뺀 상태에서도 두 결과를 모두 다시 확인해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/teahouse/#order) · [증상별 점검 안내서](GUIDE.md#check-economy) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#wager)

<a id="q-shortage"></a>

### 68   제작하고 나니 다음 작업이 막혀요

```text
$realism-lab 제작이나 구매 뒤에 다음 작업이 막히는 상황을 재현해 줘.
남은 아이템을 두고 경쟁하는 가장 작은 작업 묶음을 찾아 줘.
결제하기 전에 무엇이 부족해질지 보여 주고 대체 선택과 환불도 시험해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/inventory.md) · [증상별 점검 안내서](GUIDE.md#check-inventory) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#shortage)

<a id="q-practice"></a>

### 69   두 주문이 똑같아 보여요

```text
$realism-lab 내 게임에서 비슷한 주문이나 목표 두 개를 골라 줘.
색에만 기대지 않고 중요한 차이 한 가지가 바로 읽히게 해 줘.
문구가 길 때, 좁은 화면에서 볼 때, 둘 사이를 빨리 바꿀 때도 시험해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/clarity.md) · [증상별 점검 안내서](GUIDE.md#check-genres) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#practice)

<a id="q-tactic"></a>

### 70   비활성 버튼이 눌릴 것 같아요

```text
$realism-lab 비활성인데도 쓸 수 있어 보이는 동작을 찾아 줘.
사용 조건은 그대로 두고 터치, 키보드,
컨트롤러 모두에서 안 되는 이유를 알 수 있게 해 줘.
사용 가능해지는 순간 안내와 포커스가 함께 갱신되는지 확인해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/menus.md) · [증상별 점검 안내서](GUIDE.md#check-menus) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#tactic)

<a id="q-promise"></a>

### 71   지난 선택의 흔적이 없어요

```text
$realism-lab 이야기는 유지하고 이미 있는 두 갈래의 후속 장면을 비교해 줘.
대사 한 줄, 소품 하나, 일지 한 항목 중 하나로 앞선 선택이 드러나게 해 줘.
실행 취소, 재플레이와 선택 기록이 없는 옛 저장 파일도 시험해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/stories.md) · [증상별 점검 안내서](GUIDE.md#check-stories) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#promise)

<a id="q-invite"></a>

### 72   링크를 열면 하던 게임이 덮여요

```text
$realism-lab 진행 중인 레벨에서 초대나 리플레이 링크를 열어 봐.
취소와 수락을 각각 새로고침, 같은 링크 재실행, 잘못된 ID로 비교해 줘.
새로 시작하겠다고 확정하기 전까지 이전 체크포인트를 보존해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/history.md) · [증상별 점검 안내서](GUIDE.md#check-history) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#invite)

↑ [목차](#contents)

<a id="topic-access"></a>

## 73 – 78   접근성

<a id="q-switch"></a>

### 73   버튼 하나로 끝까지 플레이하기

```text
$realism-lab 버튼 하나로 주요 경로를 끝까지 진행할 수 있게 해 줘.
실패, 실행 취소, 설정 변경과 마지막 화면까지 포함해 줘.
길게 누르기와 포커스가 끊기는 상황을 시험하고 모의
입력으로 확인한 범위와 직접 해 봐야 할 부분을 알려 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) · [증상별 점검 안내서](GUIDE.md#check-access) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#switch)

<a id="q-large"></a>

### 74   버튼 글자가 잘려요

```text
$realism-lab 가장 작은 지원 화면에서 글자를 키우고 긴 번역 문구를 넣어 봐.
복잡한 화면 하나를 다시 배치하되 현재 값, 바꿀
때의 결과, 돌아가는 방법이 함께 보이게 해 줘.
키보드와 터치를 모두 확인해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/tea/?read&still) · [증상별 점검 안내서](GUIDE.md#check-locale) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#large)

<a id="q-paperink"></a>

### 75   움직이는 배경에 안내가 묻혀요

```text
$realism-lab 배경이 움직여 안내를 읽기 어려운 순간을 찾아 줘.
가능하면 글자 획 바로 뒤의 배경을 측정해 줘.
카메라를 같은 시각에 맞춰 두 가지 국소 수정을
비교하고 손대지 않은 장면과 비활성 버튼도 다시 확인해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) · [증상별 점검 안내서](GUIDE.md#check-hud) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#paperink)

<a id="q-reader"></a>

### 76   다 읽기 전에 메뉴가 넘어가요

```text
$realism-lab 가장 긴 문구를 따라 스크롤, 건너뛰기, 재개 과정을 추적해 줘.
기존 입력으로 읽는 속도를 내가 조절할 수 있게 해 줘.
설정을 열 때, 돌아올 때, 마지막 줄을
마칠 때 포커스가 어디에 있는지 확인해 줘.
```

[가이드 읽기](../../studies/tea/switch.md) · [증상별 점검 안내서](GUIDE.md#check-access) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#reader)

<a id="q-quiet"></a>

### 77   화면 움직임이 부담스러워요

```text
$realism-lab 기존 연출 하나에 움직임 줄이기 옵션을 적용해 줘.
카메라를 멈추거나 전환을 건너뛰어도 선택지와 단서가 그대로 남게 해 줘.
음소거 상태에서 동작 도중 옵션 바꾸기, 일시 정지, 재시도를 시험해 줘.
```

[가이드 읽기](../../skills/realism-lab/references/access.md) · [증상별 점검 안내서](GUIDE.md#guide-interface) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#quiet)

<a id="q-words"></a>

### 78   소리를 꺼 두면 경고를 놓쳐요

```text
$realism-lab 대응 시간이 정해진 경고를 음소거로 재현해 줘.
어떤 경고인지, 얼마나 급한지, 필요하면 방향까지 전해 줘.
행동할 수 있는 남은 시간, 자막끼리의
겹침과 엄폐물 뒤에서의 표시를 비교해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/echo.html) · [증상별 점검 안내서](GUIDE.md#check-feedback) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#words)

↑ [목차](#contents)

<a id="topic-motion"></a>

## 79 – 84   3D 움직임

<a id="q-seating"></a>

### 79   접시 위에 소품이 떠 있어요

```text
$realism-lab 곡면 위에 소품을 올려 줘.
피벗만 기준으로 놓았을 때와 메시의 삼각형에 맞닿게 놓았을 때를 비교해 줘.
낮은 각도에서 접촉면을 보여 주고,
내보낸 메시와 단순화한 LOD에서도 확인해 줘.
기울어 넘어질 자세인지도 봐 줘.
```

[가이드 읽기](../../studies/tea/placement.md) · [증상별 점검 안내서](GUIDE.md#check-space) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#seating)

<a id="q-jet"></a>

### 80   따르는 물에 무게감이 없어요

```text
$realism-lab 움직이는 효과 하나가 떨어져
나오는 순간부터 부딪힐 때까지 따라가 줘.
눈에 보이는 경로, 소리, 실제로 받은 양의 시점을 맞춰 줘.
일시 정지, 느린 재생, 빗나감, 건너뛰기를
시험하고 비용이 중복 차감되지 않게 해 줘.
```

[가이드 읽기](../../studies/tea/pouring.md) · [증상별 점검 안내서](GUIDE.md#check-pouring) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#jet)

<a id="q-fold"></a>

### 81   움직이는 표면이 검게 변해요

```text
$realism-lab 변형되는 물체를 내보내 원본과
대상 엔진에서 같은 시각의 위치와 법선을 비교해 줘.
필요하면 기준 자세도 바꿔 봐.
가장 가까운 시점, 키 사이의 두 시각과 처리 비용을 확인해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/reed/model.ko.html#poses) · [증상별 점검 안내서](GUIDE.md#check-morphs) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#fold)

<a id="q-joints"></a>

### 82   연결된 부품이 따로 놀아요

```text
$realism-lab 맞닿은 부품이 떨어지지 않게 강체 애니메이션의 키를 줄여 줘.
원래 키를 모두 둘 때, 자동으로 줄일 때, 중요 이벤트
몇 개를 보호하며 줄일 때를 대상 도구에서 비교해 줘.
가장 크게 벌어진 틈과 해당 프레임을 알려 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston) · [증상별 점검 안내서](GUIDE.md#check-keys) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#joints)

<a id="q-flare"></a>

### 83   번쩍이는 재질에 동작이 가려요

```text
$realism-lab 시선을 가장 끄는 재질의 색,
거칠기, 미세한 법선 변화, 반사를 따로 살펴 줘.
노출은 고정해 줘.
실제 플레이 거리, 움직이는 장면과 다른 조명에서도 차이를 보여 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/tea/?inspect&compare) · [증상별 점검 안내서](GUIDE.md#guide-space) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#flare)

<a id="q-warmup"></a>

### 84   애니메이션이 처음 한 번만 끊겨요

```text
$realism-lab 끊기는 애니메이션을 처음
실행할 때와 바로 다시 실행할 때를 기록해 줘.
가장 긴 프레임 전후의 게임 로직, UI, 렌더링 작업을 추적해 줘.
원인 후보 두 가지를 따로 비교하고 프레임
시간과 함께 시작 시간, 메모리 비용도 알려 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/teahouse/#timing) · [증상별 점검 안내서](GUIDE.md#check-evidence) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#warmup)

↑ [목차](#contents)

<a id="topic-combat"></a>

## 85 – 90   전투 판정

<a id="q-swing"></a>

### 85   빠르게 휘두르면 맞지 않아요

```text
$realism-lab 공격 하나를 두 가지 검사 빈도와 시작 시점에서 재생해 줘.
판정 형상과 실제 무기를 겹쳐 그리고, 놓친
접촉과 회전 안쪽에서 잘못 맞은 횟수를 세어 줘.
안전하게 피할 수 있던 경우를 유지하는 가장 가벼운 수정을 제안해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/arc/) · [증상별 점검 안내서](GUIDE.md#check-impact) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#swing)

<a id="q-dodge"></a>

### 86   분명히 피했는데 피해를 받아요

```text
$realism-lab 무기 바로 바깥으로 피하는 순간을 저장해 줘.
1차 충돌 후보와 실제 접촉을 높이 차이까지 고려해 비교해 줘.
아슬아슬하게 맞은 경우, 간신히 빗나간 경우, 무적이 끝난 첫 틱을 시험해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/arc/?case=1438) · [증상별 점검 안내서](GUIDE.md#check-impact) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#dodge)

<a id="q-double"></a>

### 87   한 번 맞았는데 피해가 두 번 들어와요

```text
$realism-lab 피해가 들어오는 한
구간에서 공격, 대상, 부위, 시각을 기록해 줘.
후보 순서를 거꾸로 하고 두 번째 충돌체를 더한 다음 취소 후에도 재생해 줘.
원래 여러 번 맞는 공격은 그대로 작동해야 해.
```

[가이드 읽기](../../skills/realism-lab/references/strike.md) · [증상별 점검 안내서](GUIDE.md#check-strike) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#double)

<a id="q-graze"></a>

### 88   가져온 뒤 스친 공격의 판정이 바뀌어요

```text
$realism-lab 대상 엔진에서 살짝 스치는 공격을 재현해 줘.
원래 자세와 충돌 검사에 실제로 들어간 수치를 비교해 줘.
입력값 반올림과 충돌 검사 자체에서 생긴 차이를
구분하고, 판정을 확정하기 어려운 시간 구간은 그대로 남겨 줘.
```

[가이드 읽기](../../studies/impact/space.md) · [증상별 점검 안내서](GUIDE.md#check-transfer) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#graze)

<a id="q-many"></a>

### 89   여럿이 싸우면 화면이 멎어요

```text
$realism-lab 넓은 곳과 좁은 곳에서 소수와
다수를 상대로 한 번씩 휘두르고 측정해 줘.
직접 검사와 양쪽의 이동 범위를 반영한 후보 필터를 비교해 줘.
놓친 타격, 남은 후보 수, 준비 시간과 총시간을 기록해 줘.
```

[가이드 읽기](../../studies/impact/crowd.md) · [증상별 점검 안내서](GUIDE.md#check-evidence) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#many)

<a id="q-parry"></a>

### 90   늦게 막아도 공격을 튕겨 내요

```text
$realism-lab 한 공격을 접촉 직전, 정확히
닿은 순간, 직후에 방어하며 다시 재생해 줘.
피격, 쳐내기, 판정 불확실을 구분해 기록해 줘.
뒤늦은 방어가 이미 입은 피해를 지우지 않는지
확인하고 경계 시점에서 방어 취소도 시험해 줘.
```

[데모 열기](https://dlcksghl159.github.io/realism-lab/arc/#parry) · [증상별 점검 안내서](GUIDE.md#check-strike) · [웹에서 찾아보기](https://dlcksghl159.github.io/realism-lab/prompts/ko.html#parry)

↑ [목차](#contents)
