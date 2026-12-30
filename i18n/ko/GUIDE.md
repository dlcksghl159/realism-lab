[English](../en/GUIDE.md) · **한국어** · [日本語](../ja/GUIDE.md) · [简体中文](../zh-Hans/GUIDE.md) · [繁體中文](../zh-Hant/GUIDE.md) · [Español](../es/GUIDE.md) · [Português (Brasil)](../pt-BR/GUIDE.md) · [Deutsch](../de/GUIDE.md) · [Français](../fr/GUIDE.md)

# 게임 화면과 조작감, 어디부터 볼까?

[스킬 설치](README.md#install) · [게임 개발 요청 예시](PROMPTS.md) · [예시 90개에서 검색](https://dlcksghl159.github.io/realism-lab/prompts/ko.html) · [Realism Lab](README.md)

같은 조작으로 재현할 수 있는 장면을 하나 고르세요. 그때 플레이어가 무엇을 보고 어떤 행동을 할 수 있어야 하는지 적습니다. 만든 사람이 정한 규칙과 그림체를 유지하고, HUD를 켠 채 평소 속도로 플레이하면서 한 번에 한 가지만 바꿔 보세요.

[![같은 시각에 왼쪽 물총새의 날개는 등에 붙어 있고 오른쪽 물총새의 날개는 머리 위로 올라가 있다.](../../docs/reed/stills/flight-clock.webp)](https://dlcksghl159.github.io/realism-lab/reed/transfer.ko.html#clock/81)

두 화면의 81번째 프레임을 나란히 놓았습니다. 메시, 렌즈, 조명은 같습니다. 왼쪽은 동작을 초당 30번씩 다시 기록했고, 오른쪽은 원본의 키프레임 시각을 그대로 읽었습니다. 한 프레임 뒤로 가서 날개 끝이 머리와 얼마나 떨어져 있는지 보세요. [**81번째 프레임 비교하기**](https://dlcksghl159.github.io/realism-lab/reed/transfer.ko.html#clock/81)

<a id="contents"></a>

## 목차

[한 장면 고르기](#guide-start) · [빛과 재질, 공간감](#guide-space) · [카메라와 구도](#guide-camera) · [HUD와 메뉴, 입력](#guide-interface) · [접촉과 움직임](#guide-motion) · [애니메이션을 가져온 뒤](#guide-transfer) · [행동과 피드백](#guide-feedback) · [플레이어가 알 수 있는 정보](#guide-signals) · [변경을 유지할지 결정하기](#guide-verify)

굵은 글씨를 누르면 영어 기술 문서가 열립니다. 각 절 끝에는 에이전트에 복사해 쓸 수 있는 한국어 요청 예시가 있습니다. 설치하는 스킬은 모든 언어에서 같습니다. [SKILL.md](../../skills/realism-lab/SKILL.md)

<a id="guide-start"></a>

## 한 장면 고르기

- <a id="check-polish"></a>**[어딘가 덜 완성돼 보일 때](../../skills/realism-lab/references/polish.md)**<br>
  첫 단서가 보일 때부터 결과가 나올 때까지 동작 하나를 따라가세요. 플레이어가 상황을 놓칠 만한 첫 순간을 표시합니다.

- <a id="check-direction"></a>**[두 가지 그림체가 다 좋을 때](../../skills/realism-lab/references/direction.md)**<br>
  같은 구도에 HUD를 띄우고 실제 플레이 속도로 움직이세요. 어느 부분에 시선이 먼저 가는지 비교합니다.

- <a id="check-genres"></a>**[장르에서 익숙한 표시](../../skills/realism-lab/references/genres.md)**<br>
  다음 결정을 내리기 전에 필요한 정보를 적으세요. 익숙한 표시 하나를 껐을 때 사라지는 단서를 확인합니다.

- <a id="check-build"></a>**[크기와 배치](../../skills/realism-lab/references/build.md)**<br>
  문, 계단 한 칸, 캐릭터를 게임에서 쓸 크기로 대략 만드세요. 재질을 다듬기 전에 직접 그 길을 걸어 봅니다.

- <a id="check-play"></a>**[처음 조작하는 순간](../../skills/realism-lab/references/play.md)**<br>
  평소 쓰는 입력 장치로 시도하고, 실패하고, 다시 해 보세요. 두 번째 시도에서 무엇이 보이는지 살핍니다.

- <a id="check-diagnosis"></a>**[원인을 모르겠을 때](../../skills/realism-lab/references/diagnosis.md)**<br>
  버튼을 누른 순간부터 화면 반응까지, 또는 에셋 파일부터 화면의 한 픽셀까지 따라가며 처음 달라지는 지점을 찾습니다.

**요청 예시** · [01 한 장면을 끝까지 다듬기](PROMPTS.md#q-prototype) · [02 그림의 방향 잡기](PROMPTS.md#q-look) · [↑ 목차](#contents)

<a id="guide-space"></a>

## 빛과 재질, 공간감

- <a id="check-space"></a>**[소품이 바닥에서 뜰 때](../../skills/realism-lab/references/space.md)**<br>
  바닥에 눈높이를 맞추세요. 그림자를 조절하기 전에 받침과 바닥 사이의 거리를 잽니다.

- <a id="check-surface"></a>**[금속이 플라스틱처럼 보일 때](../../skills/realism-lab/references/surface.md)**<br>
  노출을 고정하고 가느다란 빛을 물체 위로 옮겨 보세요. 색, 거칠기, 표면 법선을 하나씩 확인합니다.

- <a id="check-mirror"></a>**[반사가 미끄러질 때](../../skills/realism-lab/references/mirror.md)**<br>
  카메라를 옆으로 옮기며 기둥과 반사된 기둥을 따라가세요. 둘이 반사면에서 만나는 위치를 살핍니다.

- <a id="check-environment"></a>**[물과 날씨](../../skills/realism-lab/references/environment.md)**<br>
  낮은 시점에서 파도, 안개, 반사를 하나씩 켜 보세요. 건너편 물가의 윤곽이 어떻게 바뀌는지 봅니다.

- <a id="check-pouring"></a>**[따른 물이 컵을 빗나갈 때](../../skills/realism-lab/references/pouring.md)**<br>
  주전자 끝과 첫 물방울을 따라가세요. 컵을 움직이며 물이 떨어져 나온 자리와 실제로 닿은 자리를 비교합니다.

- <a id="check-layers"></a>**[깃털이나 머리카락이 사라질 때](../../skills/realism-lab/references/layers.md)**<br>
  안쪽을 받치는 면을 잠깐 숨겨 보세요. 끝부분을 가리던 면인지, 실제로 뚫린 곳을 메우던 면인지 확인합니다.

- <a id="check-geometry"></a>**[윤곽이 갑자기 바뀔 때](../../skills/realism-lab/references/geometry.md)**<br>
  모델의 세밀도가 바뀌는 거리에서 두 단계를 번갈아 보세요. 바깥선과 물체가 맞닿는 지점의 차이를 화면 픽셀로 잽니다.

- <a id="check-temporal"></a>**[나뭇잎이 반짝거릴 때](../../skills/realism-lab/references/temporal.md)**<br>
  카메라를 천천히 옆으로 돌리다 멈추세요. 이전 프레임 정보를 끄고 다시 보면서 움직일 때의 깜박임과 멈춘 뒤의 잔상을 구분합니다.

**요청 예시** · [34 금속이 플라스틱 같아요](PROMPTS.md#q-surface) · [57 수면에 엉뚱한 물체가 비쳐요](PROMPTS.md#q-water) · [↑ 목차](#contents)

<a id="guide-camera"></a>

## 카메라와 구도

- <a id="check-clarity"></a>**[목표가 시야에서 사라질 때](../../skills/realism-lab/references/clarity.md)**<br>
  HUD를 켜고 목표에 다가가세요. 앞쪽 물체가 목표를 처음 가리는 프레임을 찾습니다. 가장 좁은 화면에서 행동을 결정하기 전에 무엇이 보여야 하나요? 시야를 넓혀도 읽혀야 할 작은 단서도 짚어 주세요.

- <a id="check-camera"></a>**[카메라가 벽을 뚫을 때](../../skills/realism-lab/references/camera.md)**<br>
  좁은 모퉁이를 양방향으로 돌아 보세요. 카메라 앞에서 화면이 잘리는 위치와 장애물을 벗어난 뒤 시점이 돌아오는 경로를 확인합니다.

- <a id="check-optics"></a>**[피사체 뒤에 초점이 맞을 때](../../skills/realism-lab/references/optics.md)**<br>
  피사체를 멈추세요. 흐림 강도를 바꾸기 전에 카메라에 더 가까운 눈과 배경의 선명도를 비교합니다.

- <a id="check-look"></a>**[확대하면 조준이 달라질 때](../../skills/realism-lab/references/look.md)**<br>
  시야각 두 가지에서 같은 스틱 입력을 재생하세요. 카메라가 돈 각도와 표적이 화면에서 이동한 거리를 함께 잽니다.

- <a id="check-pixels"></a>**[스프라이트가 떨릴 때](../../skills/realism-lab/references/pixels.md)**<br>
  화면을 천천히 옮기며 발과 발판 끝을 따라가세요. 마지막으로 화면 크기를 조정한 뒤 둘 사이의 간격을 확인합니다.

- <a id="check-shutter"></a>**[사진에 다른 순간이 남을 때](../../skills/realism-lab/references/shutter.md)**<br>
  저장된 사진과 가장 최근에 렌더링을 마친 화면을 짝지으세요. 다음 화면을 일부러 늦추면 게임이 어느 자세를 판정하는지 확인할 수 있습니다.

**요청 예시** · [25 소품이 캐릭터를 가려요](PROMPTS.md#q-framing) · [38 확대하면 조준이 어긋나요](PROMPTS.md#q-aimzoom) · [↑ 목차](#contents)

<a id="guide-interface"></a>

## HUD와 메뉴, 입력

- <a id="check-hud"></a>**[햇빛 아래 글씨가 사라질 때](../../skills/realism-lab/references/hud.md)**<br>
  가장 밝은 경로를 실제 플레이 크기로 보세요. 글자 뒤에 배경을 깔고 대신 어떤 정보가 가려지는지 확인합니다.

- <a id="check-menus"></a>**[메뉴에서 빠져나오지 못할 때](../../skills/realism-lab/references/menus.md)**<br>
  한 장치로 하위 메뉴를 열고 취소한 다음 게임을 재개하세요. 원래 항목이 비활성화되면 포커스가 어디로 가는지 봅니다.

- <a id="check-locale"></a>**[번역한 버튼 글자가 잘릴 때](../../skills/realism-lab/references/locale.md)**<br>
  가장 긴 문구, 긴 키 이름, 큰 글씨를 한꺼번에 적용하세요. 지원하는 가장 좁은 화면에서 메뉴를 열고 닫아 봅니다.

- <a id="check-access"></a>**[필요한 기능에 접근하기 어려울 때](../../skills/realism-lab/references/access.md)**<br>
  입력 방법 하나로 끝까지 진행해 보세요. 실수한 뒤 수습하고, 설정을 바꾸고, 게임으로 돌아오는 과정도 포함합니다.

- <a id="check-controls"></a>**[한 번 눌렀는데 두 번 실행될 때](../../skills/realism-lab/references/controls.md)**<br>
  키를 누른 채 일시 정지하거나 키 설정을 바꾼 뒤 떼세요. 실제로 처리된 명령과 화면에 뜬 반응을 따로 셉니다.

- <a id="check-selection"></a>**[옆 물건이 선택될 때](../../skills/realism-lab/references/selection.md)**<br>
  움직이는 중에 두 물체가 겹친 곳, 틈, 가장자리를 각각 누르세요. 선택 후보의 순서와 최종 동작을 기록합니다.

- <a id="check-visible"></a>**[가려진 물건이 선택될 때](../../skills/realism-lab/references/visible.md)**<br>
  누른 위치에 보이는 표면과 선택된 물체의 ID를 대조하세요. 반투명한 가장자리와 눌렀을 때의 카메라 자세를 확인합니다.

**요청 예시** · [30 메뉴에서 빠져나오지 못해요](PROMPTS.md#q-focus) · [74 버튼 글자가 잘려요](PROMPTS.md#q-large) · [↑ 목차](#contents)

<a id="guide-motion"></a>

## 접촉과 움직임

- <a id="check-contact"></a>**[착지에 무게감이 없을 때](../../skills/realism-lab/references/contact.md)**<br>
  발이 닿아 보이는 첫 순간, 충돌 판정, 착지 반응이 시작되는 시각을 나란히 놓고 어느 쪽이 빠르거나 늦는지 봅니다.

- <a id="check-stride"></a>**[방향을 틀면 발이 미끄러질 때](../../skills/realism-lab/references/stride.md)**<br>
  발이 땅에 붙은 동안 한 점을 찍으세요. 갑자기 반대로 돌 때 발판을 기준으로 그 점이 얼마나 움직이는지 잽니다.

- <a id="check-platforms"></a>**[움직이는 발판에서 밀려날 때](../../skills/realism-lab/references/platforms.md)**<br>
  발이 닿은 마지막 프레임과 떨어진 첫 프레임을 비교하세요. 뛰어내릴 때 발판의 속도를 얼마나 이어받는지 살핍니다.

- <a id="check-animation"></a>**[손이 소품에서 떨어질 때](../../skills/realism-lab/references/animation.md)**<br>
  빠르게 방향을 바꾸며 손목, 손잡이의 접점, 팔꿈치를 따라가세요. 자세를 고치기 전에 벌어진 간격을 잽니다.

- <a id="check-miniatures"></a>**[커브에서 바퀴가 미끄러질 때](../../skills/realism-lab/references/miniatures.md)**<br>
  가장 급한 커브에서 앞뒤 차축을 보세요. 같은 연결부를 후진으로 지나가며 바퀴가 구른 거리와 레일을 따라간 거리를 비교합니다.

- <a id="check-clearance"></a>**[부품끼리 뚫고 지나갈 때](../../skills/realism-lab/references/clearance.md)**<br>
  붙어 있어야 할 곳과 틈이 필요한 곳을 표시하세요. 처음과 마지막 자세 사이의 경로를 살핍니다.

- <a id="check-markers"></a>**[발소리가 빠질 때](../../skills/realism-lab/references/markers.md)**<br>
  한 번의 업데이트로 발소리가 나는 시각을 건너뛰어 보세요. 다음 반복 구간까지 이어서 재생하며 실제 재생 횟수를 셉니다.

- <a id="check-release"></a>**[물보라가 새를 따라갈 때](../../skills/realism-lab/references/release.md)**<br>
  떨어지기 전후로 물방울 한 개를 추적하세요. 날개에서 떨어져 나온 지점과 물려받은 속도를 확인합니다.

**요청 예시** · [32 방향을 틀면 발이 미끄러져요](PROMPTS.md#q-gait) · [18 곡선에서 바퀴가 미끄러져요](PROMPTS.md#q-rails) · [↑ 목차](#contents)

<a id="guide-transfer"></a>

## 애니메이션을 가져온 뒤

- <a id="check-transfer"></a>**[편집기와 게임의 모습이 다를 때](../../skills/realism-lab/references/transfer.md)**<br>
  원본과 가져오기 설정을 보관하세요. 같은 시각과 좌표계에서 정해 둔 한 점의 위치를 비교합니다.

- <a id="check-keys"></a>**[키를 줄이면 관절이 어긋날 때](../../skills/realism-lab/references/keys.md)**<br>
  남겨 둔 키 사이의 자세를 원본과 비교하세요. 맞닿는 순간의 키를 유지한 채 다시 줄여 봅니다.

- <a id="check-linear"></a>**[회전이 통째로 빠질 때](../../skills/realism-lab/references/linear.md)**<br>
  회전축에서 먼 점 하나를 처음부터 끝까지 따라가세요. 시작과 끝 자세가 같아도 중간에 한 바퀴를 돌았을 수 있습니다.

- <a id="check-skin"></a>**[관절 주변에서 메시가 밀릴 때](../../skills/realism-lab/references/skin.md)**<br>
  정점 하나를 고르세요. 뼈마다 적용된 가중치와 변환을 따라가며 최종 월드 좌표를 확인합니다.

- <a id="check-morphs"></a>**[움직이는 표면이 검게 변할 때](../../skills/realism-lab/references/morphs.md)**<br>
  빛을 움직이며 정점 위치와 표면 법선을 따로 비교하세요. 법선이 처음 뒤집히는 순간을 찾습니다.

- <a id="check-carrier"></a>**[날개가 엉뚱하게 접힐 때](../../skills/realism-lab/references/carrier.md)**<br>
  날개 전체의 회전을 부모 노드로 옮겨 보세요. 원래 만든 자세 사이의 시각을 골라 나머지 변형을 비교합니다.

**요청 예시** · [81 움직이는 표면이 검게 변해요](PROMPTS.md#q-fold) · [54 내보낸 모델이 심하게 접혀요](PROMPTS.md#q-carriers) · [↑ 목차](#contents)

<a id="guide-feedback"></a>

## 행동과 피드백

- <a id="check-impact"></a>**[빠르게 휘두르면 빗나갈 때](../../skills/realism-lab/references/impact.md)**<br>
  업데이트 사이의 경로를 그려 보세요. 높이를 달리해 아슬아슬하게 맞거나 빗나가는 경우를 확인합니다.

- <a id="check-strike"></a>**[한 번 맞았는데 두 번 처리될 때](../../skills/realism-lab/references/strike.md)**<br>
  한 공격이 같은 대상에 닿고 겹쳤다가 떨어질 때까지 따라가세요. 어느 이벤트에서 타격이 처리되는지 기록합니다.

- <a id="check-feedback"></a>**[화면 반응이 늦을 때](../../skills/realism-lab/references/feedback.md)**<br>
  게임이 입력을 받아들인 시각, 처음 보인 반응, 소리, 진동을 같은 시간축에 놓으세요. 음소거 상태로도 다시 해 봅니다.

- <a id="check-teaching"></a>**[힌트를 봐도 다음에 또 헤맬 때](../../skills/realism-lab/references/teaching.md)**<br>
  안내 없이 다시 시도하게 하세요. 공간 자체에 행동을 유도할 단서가 남아 있는지 봅니다.

- <a id="check-levels"></a>**[다음 커브가 너무 늦게 보일 때](../../skills/realism-lab/references/levels.md)**<br>
  눈에 띄는 지형에 양쪽에서 다가가세요. 처음 보일 때부터 방향을 바꿀 수 있는 마지막 순간까지 시간을 잽니다.

- <a id="check-variety"></a>**[다른 방에서도 같은 선택만 할 때](../../skills/realism-lab/references/variety.md)**<br>
  생성 시드를 바꿔 실제로 달라진 길과 선택지를 비교하세요. 겉모습만 달라진 두 경우도 남겨 둡니다.

**요청 예시** · [85 빠르게 휘두르면 맞지 않아요](PROMPTS.md#q-swing) · [20 경고 두 개가 서로 가려요](PROMPTS.md#q-interrupt) · [↑ 목차](#contents)

<a id="guide-signals"></a>

## 플레이어가 알 수 있는 정보

- <a id="check-detection"></a>**[경비병이 벽 너머를 볼 때](../../skills/realism-lab/references/detection.md)**<br>
  모퉁이 장면을 다시 재생하며 검사한 시선을 그리세요. 실제로 보인 지점이 어디인지 확인합니다.

- <a id="check-hearing"></a>**[소리가 엉뚱한 방향을 가리킬 때](../../skills/realism-lab/references/hearing.md)**<br>
  문을 열고 한 번, 닫고 한 번 지나가세요. 소리의 방향과 자막, 소리가 들어올 수 있는 길을 비교합니다.

- <a id="check-actors"></a>**[숨었는데도 경보가 울릴 때](../../skills/realism-lab/references/actors.md)**<br>
  마지막으로 목격된 시각과 처음 경보가 뜬 시각을 표시하세요. 어떤 기억이 반응을 일으켰는지 찾습니다.

- <a id="check-path"></a>**[동료가 갑자기 되돌아갈 때](../../skills/realism-lab/references/path.md)**<br>
  경로를 계산하는 동안 목적지를 옮기세요. 예전 경로가 더 늦게 도착해 새 경로를 덮는지 확인합니다.

- <a id="check-economy"></a>**[두 선택지가 똑같아 보일 때](../../skills/realism-lab/references/economy.md)**<br>
  각 비용과 선택한 뒤에도 가능한 행동을 함께 보여 주세요. 확정 전에 무엇까지 알 수 있었는지 물어봅니다.

- <a id="check-inventory"></a>**[제작 비용을 놓칠 때](../../skills/realism-lab/references/inventory.md)**<br>
  재료 하나를 미리 보기부터 사용 내역까지 따라가세요. 남았다고 표시된 수량과 실제로 이어서 할 수 있는 작업이 맞는지 확인합니다.

- <a id="check-history"></a>**[취소한 결과가 다시 나타날 때](../../skills/realism-lab/references/history.md)**<br>
  결과 연출 중에 취소해 보세요. 저장이 끝나기 전과 끝난 뒤에 각각 다시 열고 마지막으로 저장된 상태와 화면을 비교합니다.

- <a id="check-stories"></a>**[지난 선택을 기억하지 못할 때](../../skills/realism-lab/references/stories.md)**<br>
  처음 한 선택을 저장한 뒤 다시 방문하세요. 캐릭터가 기억하는 내용과 실제 기록을 대조합니다.

**요청 예시** · [64 숨었는데도 발각돼요](PROMPTS.md#q-suspicion) · [17 실행 취소를 하면 보상이 또 나와요](PROMPTS.md#q-undo) · [↑ 목차](#contents)

<a id="guide-verify"></a>

## 변경을 유지할지 결정하기

- <a id="check-playtest"></a>**[사람이 직접 해 보는 테스트](../../skills/realism-lab/references/playtest.md)**<br>
  같은 상황에서 성공한 시도와 실패한 시도를 비교하세요. 의도한 단서를 설명하기 전에 무엇을 봤는지 물어봅니다.

- <a id="check-replay"></a>**[리플레이가 달라질 때](../../skills/realism-lab/references/replay.md)**<br>
  시작 상태, 입력 시각, 시드를 고정하세요. 최종 점수보다 먼저 달라진 상태를 찾습니다.

- <a id="check-evidence"></a>**[프레임률이 떨어질 때](../../skills/realism-lab/references/evidence.md)**<br>
  목표 기기에서 동작 전후의 프레임 간격을 기록하세요. 첫 실행과 곧바로 다시 해 본 결과를 나눠 봅니다.

- <a id="check-findings"></a>**[다른 프로젝트에서 얻은 결과](../../skills/realism-lab/references/findings.md)**<br>
  카메라, 에셋, 기기, 타이밍 중 달라진 조건을 적으세요. 공개된 결과를 참고해 내 장면에서 해 볼 실험을 고릅니다.

- <a id="check-scouting"></a>**[다음 연구 주제를 고를 때](../../skills/realism-lab/references/scouting.md)**<br>
  결과에 따라 달라질 결정을 하나 적으세요. 같은 행동을 다른 표현으로 찾고, 처음에 놓친 사례를 읽어 보세요. 다음에 할 실험이 달라지나요?

- <a id="check-visits"></a>**[어느 장면부터 다시 볼까?](../../skills/realism-lab/references/visits.md)**<br>
  장소별로 실수 횟수, 실수가 나온 세션 수, 방문당 실수 비율을 비교하세요. 기준마다 1위가 다르면 한 번의 수정으로 어디까지 바꿀 수 있는지 먼저 정하세요.

- <a id="check-tools"></a>**[측정 도구를 고를 때](../../skills/realism-lab/references/tools.md)**<br>
  답을 아는 예제와 일부러 오류를 넣은 예제부터 비교하세요. 그 오류를 도구가 실제로 잡아내는지 확인합니다.

**요청 예시** · [60 효과를 가볍게 해도 여전히 느려요](PROMPTS.md#q-cost) · [59 움직이는 물체에 잔상이 남아요](PROMPTS.md#q-history) · [↑ 목차](#contents)

---

결과를 공유할 때는 재현 방법과 같은 조건에서 촬영한 전후 장면을 함께 보여 주세요. 효과가 작았던 경우와 실제 기기에서 추가로 든 비용도 적습니다. 중요한 동작이 더 안 보이게 됐다면 실험한 부분을 되돌립니다.

측정값과 플레이어가 느낀 점을 구분하세요. 리플레이로 신호가 뜬 시각을 확인할 수 있습니다. 실제로 무엇을 알아챘고 그다음에 무엇을 했는지는 플레이어에게 물어보세요.
