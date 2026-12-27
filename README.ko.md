# Realism Lab

**게임 화면에서 어디가 가짜처럼 보이는지 찾고, 같은 장면을 바꿔가며 검증하는 3D 스킬 하나입니다.**

[**한국어 데모 열기 ↗**](https://dlcksghl159.github.io/realism-lab/?lang=ko) · [바퀴 접지 실험](https://dlcksghl159.github.io/realism-lab/ground.html?lang=ko) · [18초 비교 영상](https://dlcksghl159.github.io/realism-lab/media/realism-lab.mp4) · [English](README.md) · [스킬 ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip)

[![카메라와 숲, 비 온 골목의 같은 장면을 조건만 바꿔 비교한 애니메이션](docs/media/preview.webp)](https://dlcksghl159.github.io/realism-lab/?lang=ko)

카메라 손잡이를 확대하고 노멀 맵을 꺼 보세요. 외곽선이 그대로인데 가죽의 결이 사라집니다. 고사리는 색상 파일과 따로 온 마스크를 연결하자 잎 사이로 빛이 통했습니다. 골목은 돌의 높낮이에 따라 물이 보이는 부분이 달라집니다.

[전후 비교 12쌍](https://dlcksghl159.github.io/realism-lab/?lang=ko#compare) · [실시간 3D 조작](https://dlcksghl159.github.io/realism-lab/?lang=ko#live) · [잔상 실험](https://dlcksghl159.github.io/realism-lab/?lang=ko#motion) · [실측 재질 53개](https://dlcksghl159.github.io/realism-lab/?lang=ko#materials) · [결 방향 실험](https://dlcksghl159.github.io/realism-lab/?lang=ko&study=direction#materials) · [연구 노트 300개](https://dlcksghl159.github.io/realism-lab/?lang=ko#library)

## 설치와 사용

[Codex](https://developers.openai.com/codex/skills/)에서 아래 문장을 입력하세요.

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/main/skills/realism-lab
```

직접 설치하려면 [스킬 소스](skills/realism-lab/SKILL.md)를 확인하고 [배포용 ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip)을 `~/.agents/skills/`에 푸세요. `realism-lab/SKILL.md`가 바로 보이면 됩니다. 두 방법 중 하나만 사용하세요. 목록에 나타나지 않으면 Codex를 다시 시작하세요.

프로젝트를 열고 이런 식으로 요청하면 됩니다.

```text
$realism-lab 가까이 지나갈 때 카메라의 가죽과 금속이 다 플라스틱처럼 보여.
원인을 찾고 되돌릴 수 있게 고쳐줘. 같은 카메라 경로에서 전후를 비교해 줘.
프레임 예산은 16.67ms야. 비용과 더 나빠지는 조건도 알려줘.
```

처음부터 만들 때는 플레이어가 걸어볼 수 있는 짧은 구간을 요청해 보세요. 실제 크기를 짐작할 물체, 바닥에 닿는 물체, 이동하면서 달라지는 반사, 손으로 건드릴 수 있는 반응 하나를 두면 문제를 찾기 쉽습니다.

설치 파일에는 스킬 지침, 주제별 참고 문서 8개, 로컬 명령줄 도구 7개와 자바스크립트 모듈이 들어 있습니다. 명령줄 도구는 Python 3.10 이상에서 실행되며 개인 작업 파일을 서버에 전송하지 않습니다. 이미지 비교에는 Pillow, 마스크와 연속 프레임 분석에는 Pillow와 NumPy가 필요합니다. 접지 계산에는 NumPy가 필요하고, 점을 볼록 껍질로 줄일 때만 SciPy가 필요합니다. 프로젝트를 직접 고치거나 실행하려면 해당 엔진과 파일에 접근할 수 있어야 합니다.

## 어떤 문제부터 볼까

| 증상 | 먼저 확인할 것 | 바로 보기 |
| --- | --- | --- |
| 장난감처럼 작거나 물체가 떠 보임 | 실제 치수, 화각, 접점, 그림자가 시작되는 위치 | [공간과 조명](skills/realism-lab/references/space.md) |
| 가공한 금속에 조명이 네모로 비침 | 방향별로 거칠기를 맞춘 뒤 결만 90° 회전 | [결 방향 실험](studies/direction) · [glTF 변환](skills/realism-lab/references/surface.md#when-the-reflection-stretches-along-a-surface) |
| 가죽과 황동이 비슷함 | 노멀, 거칠기, 금속성 맵을 하나씩 분리 | [카메라 확대 비교](https://dlcksghl159.github.io/realism-lab/?lang=ko&scene=desk&pair=no-normal_mapped#compare) |
| 잎이 사각형으로 보이거나 멀리서 사라짐 | 불투명도 파일, 역광, 축소 단계 순서로 확인 | [고사리](https://dlcksghl159.github.io/realism-lab/?lang=ko&scene=grove#compare) · [마스크 실험](studies/foliage) |
| 길 전체가 거울처럼 번쩍임 | 습기를 머금은 돌, 수면 높이, 잔물결을 분리 | [젖은 골목](https://dlcksghl159.github.io/realism-lab/?lang=ko&scene=street#compare) |
| 움직이면 깨지거나 끊김 | 속도 정보, 이전 프레임 처리, 실제 표시 간격 | [움직임](skills/realism-lab/references/temporal.md) · [GPU 측정](studies/runtime) |
| 승강기 위에서 발이 미끄러짐 | 발이 닿아 있는 동안 승강기를 기준으로 변위 측정 | [접지와 반응](skills/realism-lab/references/contact.md) |

비교 사진과 영상은 [CC0 에셋](ATTRIBUTION.md)으로 직접 장면을 구성해 Blender Cycles로 렌더했습니다. 원인을 구분하기 위해 일부 입력을 의도적으로 끈 장면이 있습니다. 여러 조건이 함께 바뀌는 영상과 한 가지만 바꾼 비교를 구분했습니다. 카메라를 직접 조작하는 부분은 Three.js로 실시간 렌더하며 조명과 장면 구성이 다릅니다.

## 바퀴는 왜 뜰까?

[![같은 각도에서 회전 상자와 타이어 표면을 각각 바닥에 맞춘 경우입니다. 눌러서 프레임을 이동하세요.](docs/media/ground/turn.webp)](https://dlcksghl159.github.io/realism-lab/ground.html?lang=ko)

**22번 프레임을 보세요.** 바퀴와 함께 도는 상자의 빈 모서리가 먼저 바닥에 닿아 타이어가 **124.25mm** 떠 있습니다. 45번 프레임에서는 두 방법이 일치합니다. 이 타이어는 고정 반지름 하나로도 91개 자세에서 틈이 0.35mm보다 작았습니다.

별도로 **정적 모델 378개에서 19,098개 자세**를 검사했습니다. 볼록 껍질로 줄여도 바닥에 닿는 높이는 수치 오차 범위에서 같았습니다. 미리 저장한 점 몇 개만으로 계산하는 두 방식은 사전에 정한 목표를 놓쳤습니다. Ryzen 5 7500F 한 대로 378개를 한 번씩 검사한 묶음의 중앙값은 중복 좌표를 제거하면 3.47ms, 미리 만든 볼록 껍질로 검사하면 0.33ms였습니다. 껍질 생성과 렌더링 비용은 제외했습니다. 스킬에서 직접 모델의 틈을 재고, 위치를 보정한 복사본을 만들거나 게임에서 다시 쓸 점을 내보낼 수 있습니다.

[18초 영상](https://dlcksghl159.github.io/realism-lab/media/ground/first-contact.ko.mp4) · [그림자만 바꾸기](https://dlcksghl159.github.io/realism-lab/ground.html?lang=ko#shadow) · [모델과 기울기 고르기](https://dlcksghl159.github.io/realism-lab/ground.html?lang=ko#explore) · [glTF와 자바스크립트 예제](skills/realism-lab/references/evidence.md#rigid-support) · [실험 설계와 데이터](studies/ground)

## 철망 뒤의 잔상

[![햇빛이 드는 작업대 위에서 선풍기가 회전합니다. 영상을 눌러 비교해 보세요.](docs/media/motion/cover.webp)](https://dlcksghl159.github.io/realism-lab/media/through-the-wires.ko.mp4)

**언제 이전 프레임의 색을 버려야 할까요?** 카메라만 따라가면 날개 뒤에 잔상이 남습니다. 반대로 깊이 차이를 엄격하게 검사하면 움직임이 전혀 없어도 철망이 픽셀 일부를 덮는 곳에서 이전 표본의 약 21%가 버려집니다. 그래서 움직임이 빠르면 이전 색의 비중을 줄이고, 멈추면 검사를 완화해 봤습니다.

미리 남겨 둔 두 조건에서 기존에 깊이와 색을 검사하던 방식과 비교했습니다. 날개만 돌 때 전체 화면의 색 오차는 **30.43%**, 카메라만 움직일 때는 **23.52%** 줄었습니다. 프레임 간 변화 오차도 각각 **1.00%**, **3.68%** 줄었습니다. 철망 부분만 따로 보면 변화 오차는 날개만 돌 때 **22.73%**, 둘 다 움직일 때 **3.49% 커졌습니다**. 한 장면에서 9개 표본의 평균을 기준으로 잰 값입니다.

[영상 보기](https://dlcksghl159.github.io/realism-lab/media/through-the-wires.ko.mp4) · [선풍기 3D로 보기](https://dlcksghl159.github.io/realism-lab/?lang=ko&model=fan#motion) · [애니메이션 GLB 받기](https://dlcksghl159.github.io/realism-lab/media/motion/air-04.glb) · [나빠진 부분 확인](https://dlcksghl159.github.io/realism-lab/?lang=ko&motion=spin&area=guard&methodA=object_both&methodB=joint#motion) · [18프레임 예제 실행](studies/motion#try-the-skill-on-real-frames) · [설계와 측정값](studies/motion)

## 마루 한 장이 결론을 바꾼 이유

미세한 반짝임을 줄이기 위해 이웃한 표면의 방향 차이에 따라 거칠기를 높였습니다. 재질 64개의 **평균 오차는 72.84% 줄었지만 35개는 나빠졌습니다.** 한 마루 재질이 처음 오차의 88.36%를 차지했기 때문입니다. 이 마루를 빼면 평균 오차가 오히려 조금 늘어납니다.

[직접 마루를 제외해 보기](https://dlcksghl159.github.io/realism-lab/?lang=ko#findings) · [측정값 2,944행](studies/filter/snapshot/measurements.csv) · [수식과 한계](studies/filter)

## 빛을 옆으로 옮겨 본 이유

![실측 RGB 자료와 세 가지 다른 표본 배치로 맞춘 녹색 재질](docs/media/probes/cc_green_malachite.webp)

왼쪽부터 실측 자료 기반, 한 각도, 세 각도, 세 각도에 옆쪽 조명까지 포함한 결과입니다. 표본 24개 중 절반의 조명 위치를 바꾸자 새 방향에서는 53개 중 50개 재질의 보정 오차가 줄었습니다. 원래 평가 방향에서는 26개만 줄었습니다. 브러시드 알루미늄을 선택하면 세 방식 모두 놓친 가로로 긴 반사를 볼 수 있습니다.

[53개 재질 비교](https://dlcksghl159.github.io/realism-lab/?lang=ko#materials) · [계산 과정과 원자료](studies/reflect) · [EPFL 측정 자료](https://rgl.epfl.ch/pages/lab/material-database)

## 금속의 결만 90도 돌린다면

[![왼쪽부터 알루미늄 실측 기반 렌더, 같은 폭, 방향별로 맞춘 폭, 방향만 90도 돌린 결과](docs/media/direction/aniso_brushed_aluminium_1-48.webp)](https://dlcksghl159.github.io/realism-lab/?lang=ko&study=direction#materials)

첫 번째 구체에서는 네모난 조명이 가로로 길게 번집니다. 방향에 따라 거칠기를 다르게 맞추자 세 번째에서 그 모양이 돌아왔습니다. 맨 끝은 결만 90도 돌린 모습입니다. 48개 방향으로 폭과 각도를 맞추면 8종 중 5종에서 모양과 밝기 보정 오차가 모두 줄었습니다. 방향을 24개로 줄이면 3종만 개선됐고, 그때 결을 두 축 중 하나로 제한하면 6종이 개선됐습니다.

[방향 수 바꿔 보기](https://dlcksghl159.github.io/realism-lab/?lang=ko&study=direction#materials) · [구리판에서 실패한 이유](https://dlcksghl159.github.io/realism-lab/?lang=ko&study=direction&brush=aniso_copper_sheet&budget=24&score=scaled#materials) · [실험 설계와 결과](studies/direction)

**v0.2 정정** — 같은 RGB 자료의 반복 계산에서 일부 값이 달라져 원저자의 프로그램으로 다시 계산했습니다. 한 각도와 세 각도를 비교한 첫 실험은 53개 중 41개 개선으로 정정했습니다. 위의 옆쪽 조명 실험은 개선된 개수가 같았습니다. [바뀐 값과 재현 절차](studies/reflect/README.md#correction-in-v02)

## 직접 재현하기

저장소를 복제한 뒤 최상위 폴더에서 실행하세요. 저장된 수치의 재계산에는 외부 에셋을 받을 필요가 없습니다.

```sh
python tools/check.py
python tools/package_skill.py
python -m http.server 4178 --bind 127.0.0.1 --directory docs
```

[로컬 데모 열기](http://127.0.0.1:4178/?lang=ko) · [연구별 재현 절차](studies/README.md) · [새 실험과 반례 제안](CONTRIBUTING.md)

자료실 300개 항목은 출처에서 얻은 아이디어를 직접 확인할 질문으로 바꾼 기록입니다. 자막 일부, 글 일부, 강연 개요, 논문 초록처럼 검토한 범위를 표시했습니다. 이와 별개로 [문헌 탐색 실험](studies/discovery)에서 3,735개 DOI의 제목·초록을 자동 선별했습니다. 이 수치는 읽은 논문 수나 직접 구현한 기법 수를 뜻하지 않습니다.

[코드와 스킬 지침 MIT](LICENSE) · [연구 글과 비교 자료 CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [에셋·데이터·글꼴·라이브러리 출처](ATTRIBUTION.md)
