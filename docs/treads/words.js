// One catalog for the controls, conditions, narration and measurements.
const YardWords = {
  en: {
    head:['Kiln Run','How far does a tire keep printing after it leaves wet clay?','Language','Comparison','Drive','Target length'],
    cases:['Carry more or fade later','Seconds or metres','Keep the first prints','Reverse over the prints','Fixed point on the road','Only one tire gets wet','Room for 40 marks','Control · dry tires'],
    drives:['2 m/s','1 m/s','2 m/s · stop for 2 s','2 m/s · reverse 1 m'],
    act:['Return to the seam','Back 0.05 s','Play','Pause','Forward 0.05 s','At 7 m','Watch fading','Elapsed time','Show A or B in the yard'],
    rules:['Longer life','Timer','Travel distance','Travel + life','Each tread block','Road position','Every contact','Refresh the cell'],
    labels:['Life','Last centre','New','At least 50%','None'],
    scene:'Overhead view of a pottery cart crossing from red clay onto pale paving.',
    result:'Axle at {x} m. Marks at half opacity or higher on the upper tire path {a}, on the lower path {b}.',
    why:[
      'A keeps old marks longer. B prints for {d} m of travel. Switch between them at the same instant.',
      'A prints for {k} s. B prints for {d} m. Compare 2 m/s with 1 m/s.',
      'Both spend clay by distance. B also keeps the marks longer. Pause on the road and check the first metre.',
      'On the return trip A spends clay on every metre. B can use up some blocks while others still have clay.',
      'A counts all travel. B prints wherever the axle is within {d} m of the seam, including repeated visits.',
      'Only three blocks on the upper tire touch clay. A loads the whole tire. B loads only those three blocks.',
      'Both stores hold 40 marks for up to 12 s. A spends a slot on every print. B reuses a slot on a repeat visit. Try reversing.',
      'Neither tire touches clay. A road crossing alone must leave the paving clean.'
    ],
    help:['Reading the strips','Each tire has ten blocks and rolls 2 m per turn. The strips show the latest mark in each 20 cm cell before the cart covers it. New counts both tires and repeat visits. The last centre belongs to the latest new mark. Each mark fades over its final second. Half opacity is a drawing rule.','Choose A or B to change the large picture. The slider moves in 0.05 s steps. Play stops at 7 m. Watch fading keeps the cart still.']
  },
  ko: {
    head:['가마터 수레','젖은 흙을 벗어난 뒤 바퀴 자국은 어디까지 이어질까요?','언어','비교','주행','목표 길이'],
    cases:['더 멀리 찍기와 오래 남기기','시간과 거리','첫 자국 지키기','자국 위로 후진','도로 위 위치가 기준일 때','한쪽 바퀴만 젖을 때','자국 40개만 저장','대조군 · 마른 바퀴'],
    drives:['2 m/s','1 m/s','2 m/s · 2초 정차','2 m/s · 1 m 후진'],
    act:['경계로 돌아가기','0.05초 뒤로','재생','일시 정지','0.05초 앞으로','7 m 지점','사라지는 과정','경과 시간','화면에 A 또는 B 표시'],
    rules:['오래 남기기','시간 기준','이동 거리','거리와 유지 시간','돌기별로 계산','도로 위 위치','접촉마다 저장','같은 칸 갱신'],
    labels:['유지 시간','마지막 자국','찍힌 횟수','농도 50% 이상','없음'],
    scene:'도자기를 실은 수레가 붉은 진흙에서 밝은 포장도로로 나오는 모습을 위에서 봅니다.',
    result:'차축은 {x} m 지점에 있습니다. 농도 50% 이상인 자국은 위쪽 바퀴에 {a}개, 아래쪽 바퀴에 {b}개입니다.',
    why:[
      'A는 기존 자국을 오래 남깁니다. B는 {d} m를 이동할 동안 찍습니다. 같은 순간에 전환해 보세요.',
      'A는 {k}초 동안, B는 {d} m를 이동할 동안 자국을 찍습니다. 속도를 2 m/s에서 1 m/s로 바꿔 보세요.',
      '둘 다 이동한 만큼 흙이 줄어듭니다. B는 자국도 오래 남깁니다. 정차한 뒤 첫 1 m를 확인하세요.',
      '후진할 때 A는 이동한 거리만큼 흙을 씁니다. B는 일부 돌기에만 흙이 남을 수 있습니다.',
      'A는 이동한 거리를 모두 셉니다. B는 경계에서 {d} m 안이면 같은 곳에도 다시 찍습니다.',
      '위쪽 바퀴의 돌기 세 개만 진흙에 닿습니다. A는 이 바퀴 전체에, B는 세 돌기에만 흙이 묻습니다.',
      '두 방식 모두 자국 40개를 최대 12초간 저장합니다. A는 매번 한 칸을 씁니다. B는 같은 곳에 다시 찍을 때 그 칸을 갱신합니다. 후진해 보세요.',
      '두 바퀴 모두 진흙에 닿지 않습니다. 경계를 지나도 자국이 생기면 안 됩니다.'
    ],
    help:['띠 읽는 법','바퀴마다 돌기 10개가 있고 한 바퀴에 2 m를 갑니다. 띠는 수레에 가려진 곳까지 20 cm 칸마다 가장 최근 자국을 보여 줍니다. 찍힌 횟수에는 양쪽 바퀴와 덧찍은 자국이 모두 포함됩니다. 마지막 자국은 가장 최근에 찍힌 자국의 중심 위치입니다. 자국은 마지막 1초 동안 흐려집니다. 농도 50%는 여기서 정한 기준입니다.','A 또는 B를 눌러 큰 그림을 전환하세요. 슬라이더는 0.05초씩 움직입니다. 재생은 7 m에서 멈춥니다. 사라지는 과정에서는 수레가 멈춰 있습니다.']
  },
  ja: {
    head:['窯場の台車','ぬれた粘土を抜けてから、タイヤの跡はどこまで続くでしょうか。','言語','比較','走行','目標の長さ'],
    cases:['遠くまで残すか長く残すか','秒数と距離','最初の跡を残す','跡の上を後退','道路の位置で決める','片方だけぬれる','記録は40個まで','対照 · 乾いたタイヤ'],
    drives:['2 m/s','1 m/s','2 m/s · 2秒停止','2 m/s · 1 m後退'],
    act:['境界に戻る','0.05秒戻る','再生','一時停止','0.05秒進む','7 m地点','消え方を見る','経過時間','大きく表示する方を選択'],
    rules:['長く残す','時間','移動距離','距離と寿命','突起ごと','道路上の位置','毎回記録','同じマスを更新'],
    labels:['寿命','最後の中心','押した回数','濃さ50%以上','なし'],
    scene:'陶器を載せた台車が赤い粘土から明るい舗装路に出る様子を真上から見ています。',
    result:'車軸は{x} m地点です。濃さが半分以上の跡は上の列に{a}個、下の列に{b}個あります。',
    why:[
      'Aは古い跡を長く残します。Bは{d} m進む間、跡をつけます。同じ時点で切り替えてみましょう。',
      'Aは{k}秒間、Bは{d} m進む間、跡をつけます。2 m/sと1 m/sで比べてください。',
      '両方とも移動距離に応じて土が減ります。Bは跡も長く残します。途中で止まり、最初の1 mを確認してください。',
      '後退するときもAは距離に応じて土を使います。Bでは一部の突起だけに土が残ることがあります。',
      'Aは全移動距離を使います。Bは境界から{d} m以内なら同じ場所にも跡をつけます。',
      '上のタイヤの突起が3個だけ粘土に触れます。Aはそのタイヤ全体に、Bは3個だけに土がつきます。',
      'どちらも最大12秒、40個まで記録します。Aは毎回1枠を使い、Bは同じ位置の枠を再利用します。後退してみましょう。',
      'どちらのタイヤも粘土に触れません。境界を越えるだけでは跡はつきません。'
    ],
    help:['帯の見方','各タイヤには突起が10個あり、1回転で2 m進みます。帯は台車に隠れる部分も含め、20 cmのマスごとに最新の跡を示します。回数は両輪と重ね押しを含みます。最後の中心は一番新しく押した位置です。跡は最後の1秒で薄くなります。濃さ半分は作画上の基準です。','AかBで大きな絵を切り替えます。スライダーは0.05秒刻みです。再生は7 mで停止します。消え方を見る間は台車が止まります。']
  },
  'zh-Hant': {
    head:['窯場小車','離開濕黏土後，車輪還會留下多遠的印痕？','語言','比較','行駛方式','目標長度'],
    cases:['印得更遠或留得更久','秒數與距離','保留最早的印痕','沿著印痕倒車','按路面位置判斷','只有一輪沾濕','只能存 40 個印痕','對照組 · 乾輪胎'],
    drives:['2 m/s','1 m/s','2 m/s · 停 2 秒','2 m/s · 倒車 1 m'],
    act:['回到交界','後退 0.05 秒','播放','暫停','前進 0.05 秒','到 7 m 處','觀看淡出','經過時間','選擇要放大的畫面'],
    rules:['保留更久','經過時間','行駛距離','距離與保留時間','各胎塊分開計','路面位置','每次都存','更新原格'],
    labels:['保留時間','最後中心','新印次數','濃度至少 50%','無'],
    scene:'從上方看，載著陶器的小車從紅色黏土駛上淺色鋪面。',
    result:'車軸在 {x} m 處。濃度至少一半的印痕，上排有 {a} 個，下排有 {b} 個。',
    why:[
      'A 讓舊印痕保留更久。B 在行駛 {d} m 的過程中留下新印痕。切換看看同一時刻的差別。',
      'A 持續印 {k} 秒，B 持續印 {d} m。比較車速為 2 m/s 和 1 m/s 的結果。',
      '兩者都依行駛距離消耗黏土。B 還延長印痕的保留時間。停車後看看最早的 1 m。',
      '倒車也會增加 A 計算的距離。B 的部分胎塊可能還有黏土，其他胎塊已經用完。',
      'A 計算總行駛距離。B 在交界後 {d} m 以內都留印痕，重複通過也一樣。',
      '只有上輪的三個胎塊碰到黏土。A 讓整個輪胎沾上黏土，B 只讓這三塊沾上。',
      '兩者都能存 40 個印痕，最久 12 秒。A 每次都佔一格。B 重複經過時更新原格。試試倒車。',
      '兩輪都沒碰到黏土。光是越過交界，鋪面應該仍然乾淨。'
    ],
    help:['如何讀取色帶','每個輪胎有十個胎塊，轉一圈走 2 m。色帶顯示每個 20 cm 格子最新的印痕，也包含被車身遮住的地方。新印次數包含兩輪與重複蓋印。最後中心是最新印痕的中心。印痕在最後一秒淡出，濃度一半是本例的繪圖標準。','選 A 或 B 切換大圖。滑桿每格 0.05 秒。播放至 7 m 處會停止。觀看淡出時小車不動。']
  },
  'zh-Hans': {
    head:['窑场小车','驶出湿黏土后，轮胎还能留下多远的印迹？','语言','比较','行驶方式','目标长度'],
    cases:['印得更远或留得更久','秒数和距离','保留最早的印迹','沿印迹倒车','按路面位置判断','只有一轮沾湿','只能存 40 个印迹','对照组 · 干轮胎'],
    drives:['2 m/s','1 m/s','2 m/s · 停 2 秒','2 m/s · 倒车 1 m'],
    act:['回到交界处','后退 0.05 秒','播放','暂停','前进 0.05 秒','到 7 m 处','观看淡出','经过时间','选择要放大的画面'],
    rules:['保留更久','经过时间','行驶距离','距离与保留时间','单独计算胎块','路面位置','每次都记录','更新原格'],
    labels:['保留时间','最后的中心','新印次数','浓度至少 50%','无'],
    scene:'俯视装满陶器的小车从红色黏土驶上浅色铺装路面。',
    result:'车轴在 {x} m 处。浓度至少一半的印迹，上排有 {a} 个，下排有 {b} 个。',
    why:[
      'A 让旧印迹保留更久。B 在行驶 {d} m 的过程中留下新印迹。切换看看同一时刻的差别。',
      'A 持续印 {k} 秒，B 持续印 {d} m。比较车速为 2 m/s 和 1 m/s 时的结果。',
      '两者都根据行驶距离消耗黏土。B 还延长印迹的保留时间。停车后看看最早的 1 m。',
      '倒车也会增加 A 计算的距离。B 的部分胎块可能还有黏土，其他胎块已经用完。',
      'A 计算总行驶距离。B 在交界后 {d} m 内都留印迹，重复经过也一样。',
      '只有上轮的三个胎块接触黏土。A 让整个轮胎沾上黏土，B 只让这三块沾上。',
      '两者都能存 40 个印迹，最长 12 秒。A 每次都占一格，B 重复经过时更新原格。试试倒车。',
      '两轮都没碰到黏土。只过交界，路面应该仍然干净。'
    ],
    help:['如何看色带','每个轮胎有十个胎块，转一圈走 2 m。色带显示每个 20 cm 格子里最新的印迹，包括被车身挡住的部分。新印次数包括两轮和重复盖印。最后的中心是最新印迹的中心。印迹在最后一秒淡出，浓度一半是本例的绘图标准。','选择 A 或 B 切换大图。滑块每格 0.05 秒。播放至 7 m 处时停止。观看淡出时小车不动。']
  },
  fr: {
    head:['La cour du four','Sur quelle distance un pneu laisse-t-il des traces après avoir quitté l’argile humide ?','Langue','Comparaison','Trajet','Distance visée'],
    cases:['Marquer plus loin ou plus longtemps','Secondes ou mètres','Garder les premières traces','Repasser en marche arrière','Repère sur la chaussée','Un seul pneu humide','Place pour 40 traces','Témoin · pneus secs'],
    drives:['2 m/s','1 m/s','2 m/s · arrêt de 2 s','2 m/s · recul de 1 m'],
    act:['Retour au seuil','Reculer de 0,05 s','Lecture','Pause','Avancer de 0,05 s','À 7 m','Voir la disparition','Temps écoulé','Afficher A ou B dans la cour'],
    rules:['Durée accrue','Minuteur','Distance parcourue','Distance et durée','Par crampon','Position sur la voie','Chaque contact','Case mise à jour'],
    labels:['Durée','Dernier centre','Empreintes','À 50 % ou plus','Aucun'],
    scene:'Vue de dessus d’un chariot de poterie qui passe de l’argile rouge au dallage clair.',
    result:'Essieu à {x} m. Empreintes à mi-opacité ou plus sur la ligne du haut {a}, sur celle du bas {b}.',
    why:[
      'A garde les empreintes plus longtemps. B en laisse sur {d} m de trajet. Passez de l’un à l’autre au même instant.',
      'A imprime pendant {k} s et B sur {d} m de trajet. Comparez 2 m/s et 1 m/s.',
      'Les deux consomment de l’argile selon la distance. B garde aussi les marques plus longtemps. Observez le premier mètre après un arrêt.',
      'Au retour, A dépense de l’argile à chaque mètre. Avec B, certains crampons peuvent encore en avoir quand les autres sont déjà secs.',
      'A compte toute la distance parcourue. B imprime à moins de {d} m du seuil, même en repassant au même endroit.',
      'Seuls trois crampons du pneu du haut touchent l’argile. A charge le pneu entier et B seulement ces trois crampons.',
      'Chaque réserve garde 40 empreintes pendant 12 s au plus. A prend une place à chaque contact. B réutilise la même case au retour. Essayez la marche arrière.',
      'Aucun pneu ne touche l’argile. Le simple passage du seuil doit laisser les dalles propres.'
    ],
    help:['Lire les bandes','Chaque pneu a dix crampons et parcourt 2 m par tour. Les bandes montrent la dernière empreinte par case de 20 cm, même sous le chariot. Le total inclut les deux pneus et les passages répétés. Le dernier centre est celui de la plus récente empreinte créée. Les marques pâlissent durant leur dernière seconde. La mi-opacité est un choix graphique.','Choisissez A ou B pour la grande image. Le curseur avance par pas de 0,05 s. La lecture s’arrête à 7 m. Le chariot reste immobile pendant la disparition.']
  },
  de: {
    head:['Am Brennofen','Wie weit hinter dem feuchten Ton hinterlässt ein Reifen noch Abdrücke?','Sprache','Vergleich','Fahrt','Zielstrecke'],
    cases:['Weiter drucken oder länger sichtbar','Sekunden oder Meter','Erste Abdrücke erhalten','Auf der Spur zurück','Fester Punkt am Weg','Nur ein Reifen wird nass','Platz für 40 Abdrücke','Kontrolle · trockene Reifen'],
    drives:['2 m/s','1 m/s','2 m/s · 2 s Halt','2 m/s · 1 m rückwärts'],
    act:['Zum Übergang','0,05 s zurück','Start','Pause','0,05 s vor','Bei 7 m','Verblassen ansehen','Vergangene Zeit','A oder B im Hof zeigen'],
    rules:['Längere Dauer','Zeitlimit','Gefahrene Strecke','Strecke und Dauer','Je Profilblock','Position am Weg','Jeder Kontakt','Feld erneuern'],
    labels:['Dauer','Letzte Mitte','Neu','Ab 50 %','Keine'],
    scene:'Ein Wagen mit Keramik fährt vom roten Ton auf helles Pflaster, von oben gesehen.',
    result:'Achse bei {x} m. Mindestens halb deckend sind oben {a} und unten {b} Abdrücke.',
    why:[
      'Bei A bleiben Abdrücke länger sichtbar. B erzeugt auf {d} m Fahrt neue Abdrücke. Wechseln Sie zum Vergleich im Standbild zwischen A und B.',
      'A hinterlässt {k} s lang Abdrücke, B auf {d} m Fahrt. Vergleichen Sie 2 m/s und 1 m/s.',
      'Beide verbrauchen Ton je nach Fahrstrecke. B erhält die Spuren zudem länger. Achten Sie nach einem Halt auf den ersten Meter.',
      'A verbraucht auch rückwärts auf jedem Meter Ton. Bei B können einzelne Profilblöcke noch Ton tragen, wenn andere schon leer sind.',
      'A zählt die gesamte Fahrstrecke. B druckt innerhalb von {d} m ab dem Übergang, auch mehrmals an derselben Stelle.',
      'Nur drei Profilblöcke am oberen Reifen berühren den Ton. A belädt diesen Reifen ganz, B nur die drei Blöcke.',
      'Beide speichern bis zu 40 Abdrücke für höchstens 12 s. A belegt jedes Mal einen Platz. B nutzt am selben Ort den alten Platz erneut. Versuchen Sie es mit der Rückwärtsfahrt.',
      'Kein Reifen berührt den Ton. Beim Überqueren der Grenze allein muss das Pflaster sauber bleiben.'
    ],
    help:['Die Streifen lesen','Jeder Reifen hat zehn Profilblöcke und rollt 2 m pro Umdrehung. Die Streifen zeigen den neuesten Abdruck je 20-cm-Feld, auch unter dem Wagen. Neu zählt beide Reifen und wiederholte Abdrücke. Die letzte Mitte gehört zum jüngsten Abdruck. Die Spuren verblassen in ihrer letzten Sekunde. Halbe Deckkraft ist hier eine gestalterische Vorgabe.','Wählen Sie A oder B für die große Ansicht. Der Regler bewegt sich in Schritten von 0,05 s. Die Fahrt endet bei 7 m. Beim Verblassen steht der Wagen still.']
  },
  'pt-BR': {
    head:['No pátio do forno','Até onde o pneu deixa marcas depois de sair da argila molhada?','Idioma','Comparação','Percurso','Distância desejada'],
    cases:['Marcar mais longe ou durar mais','Segundos ou metros','Manter as primeiras marcas','Dar ré sobre as marcas','Ponto fixo no caminho','Só um pneu se molha','Espaço para 40 marcas','Controle · pneus secos'],
    drives:['2 m/s','1 m/s','2 m/s · parar por 2 s','2 m/s · dar 1 m de ré'],
    act:['Voltar à divisa','Recuar 0,05 s','Iniciar','Pausar','Avançar 0,05 s','Aos 7 m','Ver as marcas sumirem','Tempo decorrido','Mostrar A ou B no pátio'],
    rules:['Maior duração','Temporizador','Distância percorrida','Distância e duração','Por bloco do pneu','Posição no caminho','Cada contato','Atualizar a célula'],
    labels:['Duração','Último centro','Novas','Pelo menos 50%','Nenhum'],
    scene:'Vista de cima de um carrinho com cerâmicas saindo da argila vermelha para um piso claro.',
    result:'Eixo em {x} m. Há {a} marcas com pelo menos metade da opacidade na faixa de cima e {b} na de baixo.',
    why:[
      'A mantém as marcas antigas por mais tempo. B deixa novas marcas ao longo de {d} m de percurso. Alterne entre as duas no mesmo instante.',
      'A deixa marcas por {k} s e B por {d} m de percurso. Compare 2 m/s e 1 m/s.',
      'Ambas gastam argila conforme a distância. B também mantém as marcas por mais tempo. Observe o primeiro metro depois de uma parada.',
      'A gasta argila a cada metro, mesmo na ré. Em B, alguns blocos do pneu podem ficar sem argila enquanto outros ainda têm um pouco.',
      'A conta todo o percurso. B marca o piso até {d} m da divisa, mesmo ao passar várias vezes pelo mesmo lugar.',
      'Só três blocos do pneu de cima tocam a argila. A carrega o pneu inteiro. B carrega só esses três blocos.',
      'Cada opção armazena 40 marcas por até 12 s. A ocupa uma vaga a cada marca. B reutiliza a mesma vaga ao voltar ao mesmo lugar. Experimente dar ré.',
      'Nenhum pneu toca a argila. Só cruzar a divisa deve deixar o piso limpo.'
    ],
    help:['Como ler as faixas','Cada pneu tem dez blocos e avança 2 m por volta. As faixas mostram a marca mais recente em cada célula de 20 cm, mesmo sob o carrinho. Novas inclui os dois pneus e as repetições. O último centro é o da marca mais recente. Cada marca some aos poucos no último segundo. A metade da opacidade é um critério visual deste desenho.','Escolha A ou B para mudar a figura maior. A barra avança em passos de 0,05 s. O carrinho para aos 7 m e fica parado enquanto as marcas desaparecem.']
  },
  es: {
    head:['El patio del horno','¿Hasta dónde deja huellas una rueda al salir de la arcilla húmeda?','Idioma','Comparación','Recorrido','Distancia deseada'],
    cases:['Marcar más lejos o durar más','Segundos o metros','Conservar las primeras huellas','Retroceder sobre las huellas','Punto fijo en el camino','Solo se moja una rueda','Espacio para 40 huellas','Control · ruedas secas'],
    drives:['2 m/s','1 m/s','2 m/s · parada de 2 s','2 m/s · retroceso de 1 m'],
    act:['Volver al límite','Retroceder 0,05 s','Reproducir','Pausar','Avanzar 0,05 s','A los 7 m','Ver cómo se borran','Tiempo transcurrido','Mostrar A o B en el patio'],
    rules:['Mayor duración','Temporizador','Distancia recorrida','Distancia y duración','Por taco de la rueda','Posición en el camino','Cada contacto','Actualizar la casilla'],
    labels:['Duración','Último centro','Nuevas','Al menos un 50 %','Ninguno'],
    scene:'Vista desde arriba de un carro de cerámica que pasa de la arcilla roja al pavimento claro.',
    result:'Eje a {x} m. Con al menos la mitad de opacidad hay {a} huellas en la franja superior y {b} en la inferior.',
    why:[
      'A conserva las huellas antiguas más tiempo. B deja huellas nuevas durante {d} m de recorrido. Alterna entre ambas en el mismo instante.',
      'A deja huellas durante {k} s y B durante {d} m de recorrido. Compara 2 m/s y 1 m/s.',
      'Ambas gastan arcilla según la distancia recorrida. B también conserva las huellas más tiempo. Observa el primer metro tras una parada.',
      'A gasta arcilla en cada metro, incluso al retroceder. En B, algunos tacos pueden quedarse sin arcilla mientras otros aún la tienen.',
      'A cuenta todo el recorrido. B deja huellas hasta {d} m del límite, incluso al repetir el trayecto.',
      'Solo tres tacos de la rueda superior tocan la arcilla. A carga toda esa rueda y B solo esos tres tacos.',
      'Ambas guardan 40 huellas un máximo de 12 s. A ocupa un espacio por huella. B reutiliza el mismo espacio al volver al mismo lugar. Prueba a retroceder.',
      'Ninguna rueda toca la arcilla. Cruzar el límite por sí solo debe dejar el suelo limpio.'
    ],
    help:['Cómo leer las franjas','Cada rueda tiene diez tacos y recorre 2 m por vuelta. Las franjas muestran la última huella de cada casilla de 20 cm, incluso bajo el carro. Nuevas incluye ambas ruedas y las repeticiones. El último centro corresponde a la huella más reciente. Cada huella se desvanece en su último segundo. La opacidad del 50 % es un criterio de dibujo.','Elige A o B para cambiar la vista principal. El control avanza en pasos de 0,05 s. La reproducción se detiene a los 7 m. El carro se queda quieto mientras las huellas se borran.']
  }
}
