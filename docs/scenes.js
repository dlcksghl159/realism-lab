/* [English, Korean]. The mode tokens match the Python capture scripts. */
export const scenes = {
  desk: {
    title: ['Leather & brass', '가죽의 결, 황동의 빛'],
    region: '68% 48%',
    shot: '52 mm · 88 spp',
    modes: [
      [
        'flat',
        'mapped',
        ['All material maps', '재질 맵 전체'],
        ['Simplified', '단순 재질'],
        ['Mapped', '맵 적용'],
        [
          'Slide across the grip. Watch the leather grain appear, then follow the narrow highlight along the brass edge.',
          '손잡이 위로 분할선을 움직여 보세요. 가죽 결이 드러나는 순간과 황동 모서리를 타고 흐르는 가는 빛을 살펴보세요.',
        ],
        ['Base color, roughness 0.5, metalness 0', '기본색, 거칠기 0.5, 금속도 0'],
        ['Normal, roughness and metalness maps', '노멀·거칠기·금속성 맵 적용'],
        [
          'Three inputs change together on the camera. Choose a single map from the list to isolate it.',
          '카메라의 세 가지 맵을 함께 바꿨습니다. 목록에서 하나씩 분리해 비교하세요.',
        ],
      ],
      [
        'no-normal',
        'mapped',
        ['Normal map', '노멀 맵'],
        ['No normal', '노멀 맵 끔'],
        ['Mapped', '노멀 맵 켬'],
        [
          'Look at the raised dots on the grip. The light changes across each ridge while the outer shape stays fixed.',
          '손잡이의 작은 돌기를 보세요. 가장자리 윤곽은 그대로인데, 돌기마다 빛의 방향이 달라집니다.',
        ],
        ['No tangent-space normal map', '접선 공간 노멀 맵 끔'],
        ['Authored normals restored', '원래 노멀 맵 복구'],
        [
          'Use the 2× view. This changes shading, leaving silhouette and physical contact untouched.',
          '2배로 확대해 보세요. 표면 음영만 바뀌며 실제 윤곽과 접점은 그대로입니다.',
        ],
      ],
      [
        'no-rough',
        'mapped',
        ['Roughness map', '거칠기 맵'],
        ['Constant', '고정값'],
        ['Mapped', '거칠기 적용'],
        [
          'Watch the width of the reflection on the lens barrel. Smooth bands and worn patches scatter the light differently.',
          '렌즈 경통에 비친 빛의 폭을 보세요. 매끈한 부분과 닳은 부분에서 빛이 퍼지는 정도가 다릅니다.',
        ],
        ['Roughness fixed at 0.5', '거칠기를 0.5로 고정'],
        ['Roughness varies across the surface', '위치에 따라 거칠기 변화'],
        [
          'The map is one artist’s surface estimate. A changing light is the next check.',
          '이 맵은 제작자가 추정한 표면 거칠기를 담고 있습니다. 움직이는 조명에서도 확인해 보세요.',
        ],
      ],
      [
        'no-metal',
        'mapped',
        ['Metalness map', '금속성 맵'],
        ['Dielectric', '비금속'],
        ['Mapped', '금속도 적용'],
        [
          'Follow the worn edges around the viewfinder. Exposed brass reflects the environment differently from painted metal.',
          '뷰파인더 주변의 닳은 가장자리를 따라가세요. 드러난 황동과 도장면의 반사가 달라집니다.',
        ],
        ['All textured parts treated as dielectric', '텍스처 부품 전체를 비금속으로 처리'],
        ['Metalness follows the packed blue channel', '패킹된 맵의 파란 채널로 금속도 지정'],
        [
          'Lens glass is unchanged. Check the top edge and the knurled dials.',
          '렌즈 유리는 그대로입니다. 윗면 가장자리와 다이얼의 홈을 보세요.',
        ],
      ],
      [
        'srgb-data',
        'mapped',
        ['Color space mistake', '색 공간 오류'],
        ['sRGB data', 'sRGB 오독'],
        ['Linear data', '선형 데이터'],
        [
          'The texture file is unchanged. Decoding a stored value of 0.5 as sRGB turns it into about 0.214 in linear light.',
          '파일은 같습니다. 저장값 0.5에 sRGB 변환을 적용하면 선형 공간에서 약 0.214가 됩니다.',
        ],
        ['Packed ARM data decoded as color', 'ARM 맵을 색상으로 해석'],
        ['Packed ARM data read as linear values', 'ARM 맵을 선형값으로 읽기'],
        [
          'One import setting affects several channels. Base color remains sRGB.',
          '가져오기 설정 하나가 여러 채널에 영향을 줍니다. 기본색은 sRGB를 유지합니다.',
        ],
      ],
    ],
  },
  grove: {
    title: ['Between the leaves', '잎 사이로 스미는 빛'],
    region: '44% 54%',
    shot: '50 mm · 96 spp',
    modes: [
      [
        'raw',
        'opaque',
        ['Leaf cutouts', '잎 모양 마스크'],
        ['Imported', '가져온 원본'],
        ['Masked', '마스크 적용'],
        [
          'Look through the fern. In this export, a JPEG supplies color while the missing openings live in a separate mask.',
          '고사리 사이로 뒤쪽 바위가 보이는지 확인하세요. 이 파일은 JPEG에 색이 있고 잎 사이 빈 곳은 별도 마스크에 들어 있습니다.',
        ],
        ['Selected glTF files as imported', '선택한 glTF를 기본 설정으로 가져옴'],
        ['Separate PNG masks, cutoff 0.5', '별도 PNG 마스크, 기준값 0.5'],
        [
          'A deliberate cutout test across four plants. Blended materials may need different handling.',
          '네 식물에 동일한 잘라내기를 적용한 실험입니다. 반투명 혼합이 필요한 재질은 따로 판단하세요.',
        ],
      ],
      [
        'opaque',
        'thin',
        ['Light through leaves', '잎의 빛 투과'],
        ['Cutout', '마스크만'],
        ['Thin sheet', '얇은 잎'],
        [
          'The holes are already open. Now compare how much warm backlight reaches the shaded faces of the leaves.',
          '잎 사이 빈 곳을 유지한 채 뒤에서 오는 따뜻한 빛이 잎의 어두운 면에 얼마나 닿는지 보세요.',
        ],
        ['Cutout, no thin-sheet transmission', '마스크 적용, 얇은 잎 투과 끔'],
        ['Colored translucent mix at 0.43', '색이 있는 반투명 셰이더를 0.43 혼합'],
        [
          'A rendering approximation. The moss uses 40% of this mix weight.',
          '이 수치는 표현을 위한 근사값입니다. 이끼는 이 혼합 강도의 40%를 사용합니다.',
        ],
      ],
      [
        'thin',
        'excess',
        ['Excess transmission', '과도한 투과'],
        ['Moderate', '중간'],
        ['Strong', '강함'],
        [
          'Does a brighter leaf still look solid? Compare the shaded tips and overlapping fronds against the dark rock.',
          '더 밝은 잎도 두께가 느껴지나요? 어두운 바위 앞에서 서로 겹친 잎과 그늘진 끝을 보세요.',
        ],
        ['Thin-sheet mix 0.43', '얇은 잎 혼합 강도 0.43'],
        ['Thin-sheet mix 0.94', '얇은 잎 혼합 강도 0.94'],
        [
          'This is a stress test. The right side intentionally pushes the effect too far.',
          '오른쪽은 효과를 의도적으로 과장해 한계를 확인한 장면입니다.',
        ],
      ],
    ],
  },
  street: {
    title: ['After the rain', '비가 그친 골목'],
    region: '54% 81%',
    shot: '36 mm · 96 spp',
    modes: [
      [
        'dry',
        'ripples',
        ['Full wet treatment', '젖은 바닥 전체'],
        ['Dry paving', '마른 돌'],
        ['Wet paving', '젖은 돌'],
        [
          'Find the window reflected below the hydrant. Water collects in the gaps while raised stones break the reflection.',
          '소화전 아래에 비친 창문을 찾아보세요. 돌 사이로 물이 고이고 높이 솟은 돌에서 반사가 끊깁니다.',
        ],
        ['Dry stone with mapped relief', '높이 맵을 적용한 마른 돌'],
        ['Damp stone, pools and ripple normals', '축축한 돌, 고인 물과 잔물결 노멀'],
        [
          'Only the ground treatment changes. The props stay damp in both captures.',
          '바닥 처리만 바꿨습니다. 소품은 두 화면 모두 젖어 있습니다.',
        ],
      ],
      [
        'uniform',
        'damp',
        ['Uniform gloss', '균일한 광택'],
        ['Polished', '낮은 고정값'],
        ['Varied', '분포 유지'],
        [
          'Compare the glossy crests against the gaps. Darkened stone alone cannot supply a level reflecting surface.',
          '돌의 윗면과 틈의 광택을 비교해 보세요. 돌을 어둡게 처리해도 평평한 반사면이 생기지는 않습니다.',
        ],
        ['Constant roughness 0.06', '거칠기 0.06 고정'],
        ['Authored roughness scaled by 0.37', '원래 거칠기 값에 0.37 곱하기'],
        [
          'Both substrates use the same darkening. Neither has a layer of standing water.',
          '두 장면의 바닥색은 같은 비율로 어둡게 했고, 고인 물은 없습니다.',
        ],
      ],
      [
        'damp',
        'pools',
        ['Standing water', '고인 물'],
        ['Damp', '습기만'],
        ['Pools', '웅덩이'],
        [
          'Follow a reflection from the low points onto higher stones. The extra surface intersects the displaced paving.',
          '낮은 웅덩이부터 높은 돌까지 반사선을 따라가세요. 물 표면을 실제 요철과 교차하게 놓았습니다.',
        ],
        ['Damp substrate alone', '축축한 돌만 배치'],
        ['Add an interface with IOR 1.333', '굴절률 1.333의 물 표면 추가'],
        [
          'A fixed water level approximates the pools. It cannot predict drainage or connected basins.',
          '수위를 고정한 근사입니다. 배수나 웅덩이의 연결은 계산하지 않습니다.',
        ],
      ],
      [
        'pools',
        'ripples',
        ['Ripple normals', '잔물결 노멀'],
        ['Still', '정지 수면'],
        ['Ripples', '파문'],
        [
          'Use 2× below the hydrant. Small wave fronts disrupt the reflected lights while the stone remains still.',
          '소화전 아래를 2배로 확대하세요. 돌은 그대로 있고 작은 파문이 물에 비친 빛을 흩뜨립니다.',
        ],
        ['Flat pool surface', '평평한 수면'],
        ['Damped ripple slopes on water only', '물에만 감쇠하는 파문 기울기 적용'],
        [
          'An analytic surface effect. It omits volume flow and reflected waves at the curb.',
          '수면 기울기를 수식으로 근사했습니다. 물의 흐름과 경계에서 반사되는 파동은 제외했습니다.',
        ],
      ],
    ],
  },
}
