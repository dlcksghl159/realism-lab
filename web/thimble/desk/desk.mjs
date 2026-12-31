// Thimble's little workbench. MIT code. Artwork and landmarks by Realism Lab.
// Distances are millimetres, Y up. The two supplied strips have straight alpha.
const thimbleDesk = (() => {
  const size = 48, count = 24, cellsPerMm = 48 / 128, pivotX = 26.625, pivotY = 41.625
  const pitch = 54, inlay = -7.32
  const names = ['joint', 'head', 'tip', 'near', 'far', 'nearToward', 'farToward', 'nearBack', 'farBack']

  // Local XYZ triples from studies/thimble/mooring/keys.tsv. Use the published
  // whole drawings (quarters 0,4,...,92) of Run and then Rest. The origin is zero.
  const keys = [
    [-3.12,25.1600016,0,10.5328805,63.0406561,0.695017,34.6736222,57.1909122,6.4938351,9.0000005,0,6.2800003,-12.5325608,3.6991337,-6.2800003,17.1900005,0,6.2800003,-4.663871,1.4276098,-6.2800003,0.8100005,0,6.2800003,-20.4012506,5.9706577,-6.2800003],
    [-3.12,24.5700013,0,10.2171964,62.8512726,0.5522271,34.4347707,57.3869833,6.4064424,6.7500005,0,6.2800003,-10.6937569,5.1306739,-6.2800003,14.9400005,0,6.2800003,-2.9344716,2.5096833,-6.2800003,-1.4399995,0,6.2800003,-18.4530422,7.7516645,-6.2800003],
    [-3.12,23.980001,0,9.6984146,62.821265,0.3727796,34.0658496,58.1312828,6.2764548,4.5000002,0,6.2800003,-7.7463872,6.4984902,-6.2800003,12.6900002,0,6.2800003,0.161181,4.366246,-6.2800003,-3.6899998,0,6.2800003,-15.6539554,8.6307343,-6.2800003],
    [-3.12,23.5480908,0,9.1072065,62.9532843,0.1851033,33.6322406,59.2244865,6.1214296,2.25,0,6.2800003,-4.0266459,7.6288893,-6.2800003,10.44,0,6.2800003,4.1262636,6.8503226,-6.2800003,-5.94,0,6.2800003,-12.1795555,8.4074561,-6.2800003],
    [-3.12,23.3900007,0,8.6068732,63.2128104,0.0087087,33.2485178,60.3770327,5.9558863,3e-7,0,6.2800003,-0.0246135,8.2911254,-6.2800003,8.1900003,0,6.2800003,8.1007777,9.317828,-6.2800003,-8.1899997,0,6.2800003,-8.1500047,7.2644228,-6.2800003],
    [-3.12,23.5480908,0,8.3445936,63.5368907,-0.1521736,33.0488559,61.2877223,5.7859964,-2.2499997,0,6.2800003,3.8554871,8.2505065,-6.2800003,5.9400003,0,6.2800003,11.633287,10.8160337,-6.2800003,-10.4399997,0,6.2800003,-3.9223127,5.6849793,-6.2800003],
    [-3.12,23.980001,0,8.3988695,63.8442376,-0.3046443,33.1198427,61.7208656,5.6102501,-4.5000003,0,6.2800003,7.3738257,7.4336217,-6.2800003,3.6899997,0,6.2800003,14.8682829,10.7365312,-6.2800003,-12.6900003,0,6.2800003,-0.1206315,4.1307122,-6.2800003],
    [-3.12,24.5700013,0,8.7503769,64.0511449,-0.4551596,33.4450145,61.5640502,5.4279041,-6.7500004,0,6.2800003,10.2927021,5.9867627,-6.2800003,1.4399996,0,6.2800003,17.8606476,9.1176253,-6.2800003,-14.9400004,0,6.2800003,2.7247565,2.8559002,-6.2800003],
    [-3.12,25.1600014,0,9.2919201,64.0954333,-0.5984197,33.9081554,60.8582956,5.2482121,-8.9999994,0,6.2800003,12.2877525,4.2008676,-6.2800003,-0.8099994,0,6.2800003,20.1564422,6.4723919,-6.2800003,-17.1899994,0,6.2800003,4.4190628,1.9293433,-6.2800003],
    [-3.12,25.5919098,0,9.870061,63.9601713,-0.7153087,34.3553525,59.7922385,5.0915872,-11.1304626,0.3262226,6.2800003,13.0835358,2.4445262,-6.2800003,-2.9411134,0.2229794,6.2800003,21.1870712,3.631461,-6.2800003,-19.3198118,0.4294658,6.2800003,4.9800004,1.2575913,-6.2800003],
    [-3.12,25.7500019,0,10.3345664,63.6831114,-0.7807383,34.6680892,58.6538837,4.9818773,-12.6410892,1.1700571,6.2800003,12.6299939,1.062721,-6.2800003,-4.4718518,0.5872527,6.2800003,20.8116331,1.4326946,-6.2800003,-20.8103266,1.7528615,6.2800003,4.4483547,0.6927474,-6.2800003],
    [-3.12,25.5919099,0,10.5740911,63.3447535,-0.7754641,34.7958451,57.750321,4.9368175,-13.1642004,2.3408242,6.2800003,11.1301931,0.2475512,-6.2800003,-5.0994754,0.9138308,6.2800003,19.320135,0.2784026,-6.2800003,-21.2289254,3.7678176,6.2800003,2.9402512,0.2166998,-6.2800003],
    [-3.12,25.1600016,0,10.5328805,63.0406561,-0.695017,34.7386556,57.3229193,4.9626448,-12.5325608,3.6991337,6.2800003,9.0000005,0,-6.2800003,-4.663871,1.4276098,6.2800003,17.1900005,0,-6.2800003,-20.4012506,5.9706577,6.2800003,0.8100005,0,-6.2800003],
    [-3.12,24.5700012,0,10.2171963,62.8512726,-0.5522271,34.5152634,57.4840342,5.052939,-10.6937567,5.1306741,6.2800003,6.7500002,0,-6.2800003,-2.9344713,2.5096835,6.2800003,14.9400002,0,-6.2800003,-18.453042,7.7516646,6.2800003,-1.4399998,0,-6.2800003],
    [-3.12,23.9800009,0,9.6984145,62.821265,-0.3727796,34.1567519,58.1883835,5.190254,-7.7463864,6.4984904,6.2800003,4.4999997,0,-6.2800003,0.1611818,4.3662465,6.2800003,12.6899997,0,-6.2800003,-15.6539547,8.6307344,6.2800003,-3.6900003,0,-6.2800003],
    [-3.12,23.5480908,0,9.1072064,62.9532844,-0.1851033,33.7285454,59.2447216,5.3518114,-4.0266451,7.6288895,6.2800003,2.2499994,0,-6.2800003,4.1262645,6.8503232,6.2800003,10.4399994,0,-6.2800003,-12.1795546,8.4074559,6.2800003,-5.9400006,0,-6.2800003],
    [-3.12,23.3900007,0,8.6068734,63.2128103,-0.0087088,33.3447708,60.3673296,5.5194802,-0.0246153,8.2911252,6.2800003,0.0000013,0,-6.2800003,8.100776,9.317827,6.2800003,8.1900013,0,-6.2800003,-8.1500066,7.2644234,6.2800003,-8.1899987,0,-6.2800003],
    [-3.12,23.548091,0,8.3445936,63.5368909,0.1521736,33.1390068,61.2534869,5.6879067,3.8554888,8.2505063,6.2800003,-2.2500007,0,-6.2800003,11.6332884,10.816034,6.2800003,5.9399993,0,-6.2800003,-3.9223109,5.6849785,6.2800003,-10.4400007,0,-6.2800003],
    [-3.12,23.9800008,0,8.3988695,63.8442375,0.3046442,33.1975663,61.6627744,5.8622562,7.3738242,7.4336221,6.2800003,-4.4999993,0,-6.2800003,14.8682814,10.7365315,6.2800003,3.6900007,0,-6.2800003,-0.1206331,4.1307128,6.2800003,-12.6899993,0,-6.2800003],
    [-3.12,24.5700016,0,8.7503772,64.051145,0.4551596,33.5042226,61.4789653,6.0455285,10.2927032,5.9867619,6.2800003,-6.7500014,0,-6.2800003,17.8606488,9.1176242,6.2800003,1.4399986,0,-6.2800003,2.7247575,2.8558997,6.2800003,-14.9400014,0,-6.2800003],
    [-3.12,25.1600014,0,9.2919201,64.0954333,0.5984197,33.9436531,60.7436734,6.226827,12.2877525,4.2008676,6.2800003,-8.9999994,0,-6.2800003,20.1564422,6.4723919,6.2800003,-0.8099994,0,-6.2800003,4.4190628,1.9293433,6.2800003,-17.1899994,0,-6.2800003],
    [-3.12,25.5919101,0,9.8700615,63.9601711,0.7153088,34.3637872,59.6512349,6.3820248,13.0835358,2.4445247,6.2800003,-11.1304643,0.3262232,-6.2800003,21.1870714,3.6314587,6.2800003,-2.941115,0.2229798,-6.2800003,4.9800003,1.2575908,6.2800003,-19.3198135,0.4294667,-6.2800003],
    [-3.12,25.7500019,0,10.3345664,63.6831114,0.7807383,34.6489018,58.4978644,6.4857804,12.6299939,1.062721,6.2800003,-12.6410892,1.1700571,-6.2800003,20.8116331,1.4326946,6.2800003,-4.4718518,0.5872527,-6.2800003,4.4483547,0.6927474,6.2800003,-20.8103266,1.7528615,-6.2800003],
    [-3.12,25.5919096,0,10.5740912,63.3447532,0.775464,34.7514742,57.5969778,6.5233707,11.1301914,0.2475507,6.2800003,-13.1642002,2.3408253,-6.2800003,19.3201333,0.2784021,6.2800003,-5.0994754,0.9138311,-6.2800003,2.9402495,0.2166994,6.2800003,-21.2289251,3.7678196,-6.2800003],
    [0.3135538,25.9080939,0,4.8187494,65.5931621,0.0660543,29.730378,63.4499366,5.1097181,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [0.3899823,26.1058174,0,5.1128859,65.8337298,0.0668865,30.0216399,63.6437891,5.1046772,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [0.4398341,26.2999013,0,5.3182529,66.0766623,0.0619426,30.2144788,63.8388312,5.1404511,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [0.4597119,26.4613703,0,5.420332,66.2848848,0.0514272,30.2950027,64.0012999,5.2144877,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [0.4482611,26.5667345,0,5.4116084,66.4277577,0.0363839,30.2567697,64.1035401,5.3219468,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [0.406262,26.6029332,0,5.2923362,66.4875916,0.0185402,30.1015871,64.1303344,5.4559663,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [0.3365769,26.5698098,0,5.0706564,66.462943,0,29.8396527,64.0820864,5.6079891,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [0.2439546,26.479492,0,4.762003,66.368043,-0.0171438,29.4889296,63.9742182,5.7681741,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [0.1347073,26.3529234,0,4.3878631,66.2284419,-0.0311778,29.0737962,63.8328465,5.9259213,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [0.0162798,26.2144842,0,3.9740882,66.0741869,-0.041031,28.6231517,63.6880249,6.0705236,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [-0.1032571,26.0860939,0,3.5489922,65.9322475,-0.0463736,28.1682335,63.5662216,6.1919019,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [-0.2157572,25.9823762,0,3.1414279,65.8202813,-0.047545,27.7403767,63.4840962,6.2813689,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [-0.3135538,25.9080939,0,2.7789516,65.7432665,-0.0453417,27.3688857,63.4450979,6.3323354,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [-0.3899823,25.8584376,0,2.4861072,65.6938997,-0.0407316,27.0791019,63.439814,6.3408758,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [-0.4398341,25.8220024,0,2.2828414,65.6564431,-0.0345706,26.8907243,63.4498104,6.3060974,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [-0.4597119,25.7855188,0,2.1831097,65.6129168,-0.0273984,26.8164492,63.4539128,6.2302762,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [-0.4482611,25.7389862,0,2.1937975,65.5498385,-0.0193677,26.8610452,63.4351521,6.118726,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [-0.406262,25.6797019,0,2.3141256,65.4635244,-0.0103225,27.0210035,63.3863872,5.979409,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [-0.3365769,25.6140083,0,2.5356687,65.362499,0,27.2848465,63.3130873,5.8223114,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [-0.2439546,25.5562588,0,2.8430303,65.2662092,0.0117136,27.6340984,63.2324018,5.6586392,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [-0.1347073,25.5251788,0,3.2150685,65.2003172,0.0245556,28.0447721,63.1687191,5.4999212,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [-0.0162797,25.5386327,0,3.6264961,65.1898476,0.037765,28.4891632,63.1469393,5.3571175,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [0.1032571,25.6081913,0,4.0496271,65.2519777,0.0501082,28.9377108,63.1852444,5.2398193,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003],
    [0.2157573,25.7349966,0,4.4561366,65.3904507,0.0600529,29.3607908,63.2893656,5.1556239,7.3700002,0,6.2800003,-1.1300002,0,-6.2800003,15.5600002,0,6.2800003,7.0599998,0,-6.2800003,-0.8199998,0,6.2800003,-9.3200002,0,-6.2800003]
  ]

  function frameOf(phase) {
    const n = Math.floor(phase * count)
    if (!Number.isSafeInteger(n)) throw new RangeError('Choose a finite clip phase')
    return ((n % count) + count) % count
  }

  const model = Object.freeze({size, count, cellsPerMm, pivotX, pivotY, pitch, inlay,
    wideZoom: 8 / 15, frameOf, names: Object.freeze(names)})

  function lens(options, canvas) {
    const {width = canvas.width, height = canvas.height, pan = 0, panY = 0,
      table = 0, tilt = 0, focus = 47, zoom = 1, background = 'native'} = options
    if (background !== 'native' && background !== 'cells') throw new RangeError('Choose native or cells')
    const cells = background === 'cells'
    if (![width, height].every(n => Number.isSafeInteger(n) && n > 0) ||
        ![pan, panY, table, tilt, focus, zoom].every(Number.isFinite) || zoom <= 0) {
      throw new RangeError('Expected a positive size and zoom and a finite camera')
    }
    const angle = tilt * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle)
    const scale = height * zoom / 128
    const centerX = pan - 7, centerY = panY + focus
    const cx = c * centerX + s * centerY, cy = c * centerY - s * centerX
    function project(x, y = 0, z = 0) {
      return {x, y, z, u: width / 2 + (x - centerX) * scale, v: height / 2 + (centerY - y) * scale}
    }
    function point(x, y, z) {
      return project(x * c - y * s, x * s + y * c, z)
    }
    // A desk coordinate is relative to the board. A pose's x already
    // includes any carrier motion. Applying table a second time would slide it.
    function board(x, y = 0, z = 0) {
      return point(x + table, y, z)
    }
    return {width, height, cells, table, scale, centerX, centerY, cx, cy, c, s, project, point, board}
  }

  function pose(camera, options) {
    const {action = 'Run', phase = 0, x = 0, y = 0, z = 0, facing = 1,
      snap = false, nudgeX = 0, nudgeY = 0} = options
    if (action !== 'Run' && action !== 'Rest') throw new RangeError('Choose Run or Rest')
    if (![phase, x, y, z, nudgeX, nudgeY].every(Number.isFinite) || ![1, -1].includes(facing)) {
      throw new RangeError('Expected a finite pose facing 1 or -1')
    }
    const {width, height, cx, cy, c, s, point} = camera
    const frame = frameOf(phase), sample = keys[(action === 'Run' ? 0 : count) + frame]
    const origin = point(x, y, z)
    const cell = camera.scale / cellsPerMm
    const sourceX = facing > 0 ? pivotX : size - pivotX
    // Round the top-left of the complete drawing on the unrotated camera grid.
    const col = width / (2 * cell) + (x - cx) * cellsPerMm - sourceX
    const row = height / (2 * cell) - (y - cy) * cellsPerMm - pivotY
    const left = snap ? Math.floor(col + nudgeX + .5) : col + nudgeX
    const top = snap ? Math.floor(row + nudgeY + .5) : row + nudgeY
    const dx = snap ? left - col : nudgeX, dy = snap ? top - row : nudgeY
    const du = cell * (c * dx + s * dy), dv = cell * (c * dy - s * dx)
    const pivot = {u: origin.u + du, v: origin.v + dv, du, dv, cell, sourceX, sourceY: pivotY, left, top}
    origin.drawU = pivot.u
    origin.drawV = pivot.v
    const marks = {origin, pivot, frame, action, facing}
    for (let i = 0; i < names.length; i++) {
      // Reflect only the profile. The boot drawn in front retains its lane.
      const j = 3 * i
      const mark = point(x + facing * sample[j], y + sample[j+1], z + sample[j+2])
      mark.drawU = mark.u + du
      mark.drawV = mark.v + dv
      marks[names[i]] = mark
    }
    return marks
  }

  // The environment has two art pixels per sprite cell. Work on a fixed
  // palette with integer stair steps and ordered, world-locked shading.
  const W = 1296, H = 720, leftEdge = -486, topEdge = -240
  const ox = 165.25, oy = 125.25, density = .75
  const night = 0x211c2b, umber = 0x452830, walnut = 0x683631, oak = 0x995236
  const lightOak = 0xc77e46, bronze = 0x96502d, ochre = 0xcf8032, honey = 0xf1af53
  const brass = 0xffdb81, ivory = 0xffefbd, spruce = 0x193639, jade = 0x286263
  const enamel = 0x388575, mint = 0x85bea0, rose = 0x9e3840, scarlet = 0xd45441
  const dither = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
  const sat = t => t < 0 ? 0 : t > 1 ? 1 : t
  const threshold = (x,y) => (dither[(x & 3) + 4 * (y & 3)] + .5) / 16
  const mix = (a,b,t) => {
    const q = Math.round(sat(t) * 256), p = 256 - q
    return ((((a & 0xff00ff) * p + (b & 0xff00ff) * q) >>> 8) & 0xff00ff) |
      ((((a & 0xff00) * p + (b & 0xff00) * q) >>> 8) & 0xff00)
  }
  const light = (x,y,t) => Math.floor(sat(t) * 9 + .23 + .54 * threshold(x,y)) / 9

  function dice(seed) {
    let state = seed | 0
    return (a,b) => {
      state ^= state << 13
      state ^= state >>> 17
      state ^= state << 5
      return a + Math.floor((b + 1 - a) * (state >>> 0) / 4294967296)
    }
  }

  function brush() {
    const data = new Uint32Array(W * H)
    let dx = -leftEdge, dy = -topEdge
    function move(x, y) {
      dx = Math.round(x) - leftEdge
      dy = Math.round(y) - topEdge
    }
    function dot(x, y, ink) {
      const u = Math.round(x) + dx, v = Math.round(y) + dy
      if (u >= 0 && u < W && v >= 0 && v < H) data[v * W + u] = ink
    }
    function color(x,y) {
      return data[(y + dy) * W + x + dx]
    }
    function rect(x, y, w, h, ink) {
      const lo = Math.max(0, Math.round(x) + dx), hi = Math.min(W, Math.round(x + w) + dx)
      if (hi <= lo) return
      const bottom = Math.min(H, Math.round(y + h) + dy)
      for (let j = Math.max(0, Math.round(y) + dy); j < bottom; j++) {
        data.fill(ink, j * W + lo, j * W + hi)
      }
    }
    function line(x, y, u, v, ink) {
      x = Math.round(x)
      y = Math.round(y)
      u = Math.round(u)
      v = Math.round(v)
      const a = Math.abs(u - x), b = Math.abs(v - y), sx = u > x ? 1 : -1, sy = v > y ? 1 : -1
      let error = a - b
      for (;;) {
        dot(x, y, ink)
        if (x === u && y === v) break
        const d = error * 2
        if (d > -b) { error -= b; x += sx }
        if (d < a) { error += a; y += sy }
      }
    }
    function trace(ink, coords) {
      for (let i = 2; i < coords.length; i += 2) line(coords[i-2], coords[i-1], coords[i], coords[i+1], ink)
    }
    function oval(x, y, a, b, ink) {
      for (let j = -b; j <= b; j++) {
        const radius = Math.floor((a + .28) * Math.sqrt(1 - (j / (b + .2)) ** 2))
        rect(x - radius, y + j, 2 * radius + 1, 1, ink)
      }
    }
    function bevel(x,y,w,h,ink) {
      rect(x+1, y, w-2, h, ink)
      rect(x, y+1, w, h-2, ink)
    }
    function shade(x, y, w, h, ink, weight) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const u = x + i, v = y + j, original = color(u,v)
        if (original) dot(u,v,mix(original,ink,weight))
      }
    }
    return {data, move, dot, rect, line, trace, oval, bevel, color, shade}
  }

  function windowLight(p) {
    const {rect, line, trace, oval, dot, bevel} = p
    const pick = dice(62429)
    const mid = 68
    // Arched mahogany window, with a small town beyond the hills.
    oval(mid,20,48,47,0x283338)
    rect(20,20,97,58,0x283338)
    for (const [r,ink] of [[46,umber],[45,oak],[42,lightOak],[41,walnut],[39,honey],[38,umber]]) {
      oval(mid,20,r,r,ink)
      rect(mid-r,20,2*r+1,54,ink)
    }
    const arch = y => y >= 20 ? 36 : Math.floor(Math.sqrt(36**2 - (20-y)**2))
    for (let y = -16; y < 74; y++) {
      const r = arch(y)
      for (let x = mid-r; x <= mid+r; x++) {
        let ink = mix(0x77adb4,0xffda93,light(x,y,(y+4)/43))
        const d = Math.hypot(x-84,y-22)
        ink = mix(ink,0xfff0ac,.68*light(x,y,1-d/27))
        if (d <= 8.3) ink = 0xfff8ce
        if (y >= 33 + Math.floor(5*Math.sin(x*.09)+2*Math.cos(x*.23))) ink = 0xdbb37f
        if (y >= 43 + Math.floor(5*Math.sin(x*.071)-Math.sin(x*.25))) ink = 0xba9273
        if (y >= 52 + Math.floor(6*Math.cos(x*.071)+2*Math.sin(x*.13))) ink = 0x8d7970
        dot(x,y,ink)
      }
    }
    for (const [x,y,w] of [[47,12,14],[64,21,8],[56,22,13],[92,28,10],[39,25,6],[86,29,6],[79,7,13]]) {
      rect(x-w,y,w*2,1,0xffecbb)
      oval(x-2,y-1,Math.floor(w*.51),1,0xffe9bc)
    }
    for (const [x,y] of [[55,13],[62,9],[67,11]]) {
      trace(0x986b51,[x-2,y-1,x,y,x+1,y-1,x+2,y-1])
    }
    for (let i = 0; i < 11; i++) {
      const x = pick(33,99), y = pick(44,59), ink = pick(0,1) ? 0x625965 : 0x886565
      rect(x,y,2,68-y,ink)
      rect(x-1,y,4,1,ink)
      rect(x-1,y+2,4,1,honey)
    }
    for (let i = 0; i < 8; i++) {
      const x = 35+i*9, y = pick(48,62), w = pick(4,8)
      rect(x-w,y,w*2+1,74-y,0xe1ad74)
      for (let a = 0; a < w; a++) {
        rect(x-a,y-w+a,2*a+1,1,0x995452)
        dot(x-a,y-w+a,0xf0a65f)
      }
      rect(x-w-1,y,w*2+3,2,0x7a4b4e)
      for (let j = 0; j < 3; j++) rect(x-4+j*4,y+4,2,4,j===0?honey:0x7b5751)
    }
    for (let j = 0; j < 37; j++) {
      const x = pick(35,99), y = pick(62,72)
      oval(x,y,pick(3,6),4,y<67 ? 0x8f8957 : 0x536559)
      rect(x-2,y-4,3,1,0xe4bd63)
    }
    for (const x of [29,53,79,104]) {
      const y = x===29 || x===104 ? 18 : -13
      rect(x,y,4,74-y,walnut)
      rect(x+2,y,1,74-y,oak)
      rect(x+3,y,1,74-y,0xe99852)
    }
    for (const [a,b] of [[-9,50],[2,34],[14,29],[41,29],[69,29]]) {
      rect(b,a,137-2*b,3,walnut)
      rect(b,a+2,137-2*b,1,lightOak)
      rect(b,a-1,137-2*b,1,honey)
    }
    for (let side = -1; side <= 1; side += 2) {
      // Velvet folds and a braided tie.
      for (let y = -32; y <= 76; y++) {
        const span = 17+Math.floor(Math.abs(34-y)**1.53*.061)
        for (let i = 0; i <= span; i++) {
          const x = mid+side*(51-i), wave = .39+.34*Math.cos(i*26/span)+.27*i/span
          let ink = mix(0x4a2d3a,0xcb5250,light(i,y,wave))
          if (i===span-2 || i===span-4) ink = lightOak
          if (i===span) ink = rose
          if (i===0) ink = umber
          dot(x,y,ink)
        }
      }
      const x = mid+side*43
      for (let i = -2; i <= 2; i++) {
        line(x-10*side,35+i,x+9*side,40+i,i===-2?brass:i===2?walnut:honey)
      }
      trace(ochre,[x,38,x+4,42,x+4,49])
      oval(x+4,50,2,2,bronze)
      for (let i = 0; i < 5; i++) rect(x+2+i,51,1,7-i%2,[bronze,brass,honey,ochre,walnut][i])
      dot(x+4,49,ivory)
    }
    bevel(13,75,109,8,umber)
    rect(13,75,110,2,honey)
    rect(14,77,106,2,oak)
    rect(22,81,92,2,bronze)
  }

  function plaster(p) {
    const {rect, line, dot, trace, bevel, color} = p
    const pick = dice(41801)
    for (let y = -148; y < 183; y++) {
      for (let x = -54; x < 378; x++) {
        const dx = x-126
        const sky = Math.max(0,1-Math.abs(dx)/225)
        const value = light(x,y,sky*.49+.28+.32*(1-Math.abs(y-81)/120))
        dot(x,y,mix(0x1c2935,0x425e60,value))
      }
    }
    // Small block-printed damask sprigs.
    for (let y = -134; y < 156; y+=13) for (let x = -47; x < 372; x+=18) {
      const a = x+(y%2===0?0:9)
      const ink = mix(color(a,y),0x9dc19a,.095)
      trace(ink,[a-3,y,a-1,y+2,a,y+2,a+2,y,a+2,y-1])
      dot(a-3,y-1,ink)
      line(a,y,a,y-2,ink)
      dot(a,y+4,ink)
    }
    for (const x of [-46,11,116,249,364]) {
      rect(x,-141,11,311,spruce)
      rect(x+1,-141,8,309,0x533d40)
      rect(x+2,-141,1,309,0x996048)
      rect(x+7,-141,2,309,0x342f37)
      rect(x+5,-141,1,309,0x70413a)
      for (let y = -110; y < 170; y+=33) {
        bevel(x-1,y,12,5,0x503238)
        line(x,y,x+9,y,0x9e6742)
        dot(x+4,y+2,0xe9a655)
      }
    }
    rect(-54,96,432,134,0x1e3140)
    for (let x = -54; x < 378; x+=9) {
      rect(x,98,8,94,pick(0,1)?0x253843:0x283f46)
      rect(x,99,1,94,0x2f4349)
    }
    rect(-54,92,432,6,0x253640)
    rect(-54,92,432,1,0x405455)
    rect(-54,94,432,1,0x2e4346)
    for (let i = 0; i < 115; i++) {
      const x = pick(-54,376), y = pick(-28,90)
      dot(x,y,mix(color(x,y),honey,.22))
    }
  }

  function fleck(p,x,y,k) {
    p.line(x-1,y,x+1,y,k)
    p.line(x,y-2,x,y+2,k)
    p.dot(x,y,ivory)
  }

  function reel(p,x,y,r,h,dye) {
    // Shadowed wooden flanges and crossed cotton threads.
    const {rect,bevel,line,oval,dot} = p
    const pick = dice(497+x+23*r)
    const t = y-h
    bevel(x-r,t,2*r+1,h,umber)
    for (const b of [t,y-4]) {
      bevel(x-r-2,b,2*r+5,5,umber)
      bevel(x-r-1,b,2*r+3,4,bronze)
      rect(x-r,b+1,2*r-1,2,lightOak)
      rect(x-r+1,b+1,r,1,honey)
      dot(x-r+2,b+1,ivory)
      dot(x+r-1,b+2,oak)
    }
    for (let j = 4; j < h-4; j++) for (let i = -r; i <= r; i++) {
      const w = (i+r)/(2*r)
      const l = Math.sin((.21+.98*w)*Math.PI)*.95 + ((i+j*4) % 6 === 0 ? .2 : 0)
      const tone = light(i,j,l*(j===4 || j===h-5 ? .56 :.91) + pick(-6,4)*.02)
      dot(x+i,t+j,mix(mix(umber,dye,.27),dye,tone))
    }
    const glint = mix(dye,brass,.41)
    for (let j = t+6; j < y-5; j+=3) {
      const u = x+pick(0,3)-Math.floor(r*.52)
      line(u,j,u+pick(2,5),j+(j%3===1?1:-1),glint)
    }
    line(x+r-1,t+6,x-r+1,y-8,mix(umber,dye,.72))
    line(x+r-2,t+5,x-r+1,y-9,glint)
    oval(x,t,3,1,oak)
    rect(x-2,t-1,4,1,umber)
  }

  function linen(p,x,y,w,colors) {
    const {rect,line,bevel,dot} = p
    const pick = dice(213+x)
    for (const dye of colors) {
      const width = w+pick(-5,3), a = x+pick(-2,3)
      y-=7
      const lit = mix(dye,ivory,.44), shade = mix(dye,night,.59)
      bevel(a-1,y,width+2,9,night)
      bevel(a,y,width,8,shade)
      bevel(a,y,width-2,6,dye)
      line(a+2,y+1,a+width-5,y+1,lit)
      line(a+3,y+4,a+width-4,y+4,shade)
      for (let i = 5; i < width-10; i+=4) {
        line(a+i,y+3,a+i+1,y+3,lit)
        dot(a+i,y+5,lit)
      }
      for (let i = 0; i < 3; i++) line(a+width-6+i,y,a+width-6+i,y+6,i===2?shade:lit)
    }
  }

  function snips(p,x,y) {
    const {oval,line,dot} = p
    // Long steel blades, brass bows and pivot.
    for (let i = -4; i <= 4; i++) {
      const ink = [night,0x739397,0xd5dbbd,0x629596,spruce,0x8f9e97,0xcee6bf,0x638587,night][i+4]
      line(x+i,y+4,x+Math.sign(i),y+28-(i>2?2:0),ink)
    }
    for (const side of [-1,1]) {
      const a = x+side*6
      for (let i = -2; i <= 2; i++) {
        const ink = [umber,ochre,brass,bronze,umber][i+2]
        line(x+i+side*2,y-2,x+i-side*3,y+8,ink)
      }
      for (let j = -8; j <= 8; j++) for (let i = -6; i <= 6; i++) {
        const d = Math.hypot(i-.21*j*side,j*.74)
        const ink = i+j<=0?brass:ochre
        if (d > 2.65 && d < 6) dot(a+i,y+j-5,d > 5.2 || d < 3.4 ? umber : ink)
      }
      dot(a-3,y-10,ivory)
    }
    oval(x,y+5,3,3,umber)
    oval(x,y+5,2,2,honey)
    line(x-1,y+4,x+1,y+6,bronze)
    dot(x-1,y+5,ivory)
  }

  function sprig(p,x,y) {
    const {oval,line,trace,dot} = p
    trace(0x366150,[x-2,y+10,x+2,y+4,x+2,y-6])
    for (const [u,v,s] of [[-5,6,-1],[6,3,1],[-3,0,-1]]) {
      oval(x+u,y+v,3,2,0x4a7750)
      line(x+u+s*3,y+v-2,x+u-s*2,y+v+1,0x8da85c)
    }
    for (const [u,v] of [[-4,-6],[-2,-10],[2,-10],[4,-6],[1,-3],[-2,-3]]) {
      oval(x+u,y+v,2,2,scarlet)
      dot(x+u-1,y+v-2,honey)
    }
    oval(x,y-7,3,3,rose)
    oval(x,y-7,2,2,honey)
    dot(x-1,y-8,ivory)
  }

  function hanging(p) {
    const {dot,rect,line,oval,bevel,trace,shade} = p
    // Floral sampler clamped in a boxwood hoop.
    trace(umber,[136,8,145,-8,154,8])
    trace(ochre,[136,7,145,-9,154,7])
    for (const [r,ink] of [[18,spruce],[17,umber],[16,lightOak],[15,honey],[14,bronze],[13,0xdbc289]]) {
      oval(145,21,r,r,ink)
    }
    for (let y = -11; y <= 11; y+=3) {
      for (let x = -11; x <= 11; x+=3) if (x*x+y*y < 160) dot(145+x,21+y,0xf0d399)
    }
    sprig(p,145,22)
    rect(142,1,7,4,walnut)
    rect(143,1,5,2,honey)
    line(143,0,143,4,ochre)
    line(147,0,147,4,ochre)
    // Open hutch.
    rect(249,-70,129,106,0x382531)
    for (const x of [249,282,326,366]) {
      rect(x,-70,5,106,walnut)
      rect(x,-70,1,106,lightOak)
    }
    for (const y of [-49,-13,23]) {
      for (const [x,dye] of [[262,enamel],[275,scarlet],[341,honey],[357,0xb57872]]) {
        reel(p,x,y,5,x===357?31:24,dye)
      }
      linen(p,287,y-1,34,[0x9b4546,0xc9a266,0x45666c,0x689a87])
      rect(247,y,131,8,umber)
      rect(248,y,130,4,oak)
      rect(249,y,128,1,lightOak)
      rect(250,y+5,128,1,bronze)
    }
    shade(250,-25,126,48,night,.16)
    for (const x of [264,288,312,336,360]) {
      rect(x-1,29,3,7,walnut)
      bevel(x-2,34,5,4,bronze)
      line(x-1,34,x+1,34,honey)
    }
    snips(p,270,45)
    // Folded tape, with the markings disappearing into the fold.
    for (let i = -4; i <= 4; i++) {
      const ink = i===4?walnut:i===-4?ochre:honey
      trace(ink,[288+i,36,292+i,47,287+i,66,289+i,81])
      trace(i===4?umber:ochre,[288+i,36,284+i,49,282+i,62])
    }
    for (let i = 0; i < 14; i++) {
      const x = i<4 ? 285+i : 288-Math.min(4,i-4)
      line(x,39+3*i,x+1+(i%3===0?2:0),39+3*i,walnut)
    }
    // A narrow run of apothecary drawers.
    for (let y = 42; y <= 120; y+=18) for (let x = 305; x < 369; x+=32) {
      bevel(x,y,31,17,umber)
      bevel(x+1,y,29,15,oak)
      rect(x+1,y+1,28,1,lightOak)
      rect(x+4,y+4,23,1,walnut)
      bevel(x+11,y+7,9,5,walnut)
      bevel(x+11,y+6,9,4,ochre)
      rect(x+13,y+6,5,1,brass)
      rect(x+13,y+8,5,1,bronze)
    }
    shade(304,33,74,90,night,.25)
  }

  function ivy(p,x,y) {
    const {oval,rect,line,dot,bevel} = p
    const pick = dice(8172)
    for (let i = 0; i < 15; i++) {
      const u = i<6?i*7-15:pick(-15,18), v = pick(-25,-13)
      line(x,y-4,x+u,y+v,spruce)
      for (let j = 0; j < 8; j++) {
        const a = x+u+pick(-4,4), b = y+v+pick(-3,3), ink = pick(0,1)?0x417151:0x627b44
        oval(a,b,2,3,spruce)
        oval(a,b-1,2,2,ink)
        line(a-1,b-3,a+1,b-3,0x9baa57)
      }
      if (i===2 || i===4 || i===14) {
        oval(x+u,y+v-2,3,2,scarlet)
        oval(x+u,y+v-2,1,1,honey)
      }
    }
    bevel(x-10,y-12,21,12,umber)
    bevel(x-9,y-12,19,11,0xb15a40)
    rect(x-7,y-9,4,8,0xe18a54)
    rect(x+5,y-10,3,9,walnut)
    bevel(x-12,y-14,25,5,walnut)
    bevel(x-11,y-14,23,3,lightOak)
    line(x-8,y-14,x-1,y-14,brass)
    for (let i = 0; i < 19; i++) {
      const a = x-11-Math.floor(3*Math.sin(i*.4)), b = y-16+i*2
      line(a,b,a,b+2,spruce)
      const d = i%2===0 ? 1:-1
      oval(a+2*d,b,2,2,spruce)
      line(a+d*3,b-2,a+d,b,0x84a957)
    }
  }

  function lamp(p,x,y) {
    const {dot,rect,line,trace,oval,bevel} = p
    const metal = [umber,bronze,ochre,honey,ivory,honey,ochre,bronze,walnut]
    const brasswork = (a,b,r,h) => {
      for (let i = -r; i <= r; i++) {
        const index = Math.round((i+r)*8/(2*r))
        const ink = metal[index]
        rect(a+i,b,1,h,ink)
      }
      line(a-r+1,b,a+r-1,b,honey)
      line(a-r,b+h-1,a+r,b+h-1,walnut)
    }
    // The lamp and its pool of light both travel with the board.
    const a = x-43, b = y-83
    for (let j = -32; j < 90; j++) {
      const r = 25+(j+2)*.43
      for (let i = -72; i <= 72; i++) {
        const u = a+i, v = b+j
        const halo = .8*sat(1-Math.hypot(i,j)*.023)**2
        const cast = j > -1 ? .28*sat((r-Math.abs(i+j*.12))*.13)*sat(1-j/103) : 0
        const alpha = Math.floor(232*light(u,v,halo+cast))
        if (alpha && v < 115) dot(u,v,(alpha << 24) | 0xffcd6f)
      }
    }
    trace(night,[x+10,y-8,x+25,y-10,x+33,y-6,x+53,y])
    trace(umber,[x+10,y-9,x+25,y-11,x+33,y-7,x+53,y-1])
    // Jointed neck with a fluted foot.
    for (let i = 4; i >= 0; i--) {
      const ink = [brass,honey,ochre,bronze,umber][i]
      for (let j = 0; j <= 96; j++) {
        const theta = Math.PI*.76*j/96
        const u = x - 25*(1-Math.cos(theta))
        const v = b - 25*Math.sin(theta)
        oval(Math.round(u),Math.round(v),i,i,ink)
      }
    }
    for (let i = 0; i < 9; i++) line(x+i-4,b,x+i-4,y-15,metal[i])
    for (let j = 0; j < 7; j++) {
      const t = j*.31
      const u = r => x-25 + r*Math.cos(t), v = r => b-r*Math.sin(t)
      line(u(21),v(21),u(29),v(29),bronze)
      if (j>0) dot(u(27),v(27)-1,brass)
    }
    brasswork(x,b+10,6,5)
    brasswork(x,y-37,7,5)
    brasswork(x,y-33,5,11)
    oval(x,y-25,8,6,umber)
    oval(x,y-26,7,5,ochre)
    oval(x-1,y-27,5,4,bronze)
    oval(x-1,y-27,4,3,honey)
    dot(x-3,y-29,ivory)
    brasswork(x,y-21,8,4)
    for (let j = 0; j < 11; j++) {
      const w = 9+Math.floor(j*j*.129)
      for (let i = -w; i <= w; i++) {
        const shade = .88-.6*Math.abs(i/w+.38)-j*.015
        dot(x+i,y-17+j,mix(umber,ochre,light(i,j,shade)))
      }
    }
    trace(honey,[x-8,y-17,x-11,y-12,x-19,y-7])
    for (const [r,j,h,ink] of [[22,-7,8,night],[21,-7,6,bronze],[19,-7,4,oak],[18,-7,2,honey]]) {
      bevel(x-r,y+j,r*2+1,h,ink)
    }
    rect(x-14,y-7,11,1,ivory)
    // Pull-chain and glass finial.
    line(a+18,b-3,a+18,b+25,bronze)
    for (let j = 1; j < 24; j+=3) {
      rect(a+18,b+j,2,2,ochre)
      dot(a+18,b+j,honey)
    }
    bevel(a+16,b+23,5,6,umber)
    bevel(a+17,b+23,3,5,scarlet)
    dot(a+17,b+24,brass)
    // Enamel bell. The scalloped lip stays bright against the wallpaper.
    brasswork(a,b-24,6,10)
    brasswork(a,b-20,9,4)
    oval(a,b,10,7,honey)
    oval(a,b-1,9,7,brass)
    oval(a-1,b-1,8,6,0xfff6ca)
    for (let t = 0; t <= 15; t++) {
      const r = 10+Math.floor(t*.62+.036*t*t)
      for (let i = -r; i <= r; i++) {
        const q = i/r, spec = Math.abs(q+.48)
        const v = b-16+t
        const shine = sat(.71-q*.4+.19*Math.cos(q*4)-.15*t/16)
        let ink = mix(0x133943,0x379075,light(i,t,shine))
        if (q>.78 && q<.91) ink = jade
        if (spec<.07 || spec<.13 && t<7) ink = mint
        if (q<-.87) ink = 0x68b082
        if (Math.abs(i)===r) ink = spruce
        dot(a+i,v,ink)
      }
    }
    trace(0xc8e6a6,[a-5,b-15,a-8,b-12,a-8,b-11])
    bevel(a-29,b-3,59,5,umber)
    line(a-28,b-3,a+28,b-3,honey)
    line(a-28,b-2,a+28,b-2,ochre)
    line(a-28,b-1,a+28,b-1,brass)
    line(a-26,b,a+26,b,ivory)
    rect(a-23,b,47,2,0xfff7ce)
    rect(a-17,b-2,7,1,ivory)
    fleck(p,a-23,b-2,brass)
  }

  function fronts(p) {
    const {dot,line,rect,bevel,oval,trace,shade} = p
    const pick = dice(17012)
    // Carved walnut drawer fronts and swan-neck brass pulls.
    for (let i = 0; i < 5; i++) {
      const y = 145+i*40
      for (let j = 0; j < 4; j++) {
        const x = -51+j*108
        bevel(x,y,104,37,umber)
        bevel(x+1,y,102,35,0x763938)
        rect(x+1,y+1,102,2,oak)
        rect(x+1,y+3,2,30,0x965039)
        rect(x+7,y+6,90,23,walnut)
        rect(x+8,y+7,88,1,0x412734)
        rect(x+8,y+8,1,19,0x492b31)
        rect(x+9,y+28,88,1,0xa65b3b)
        for (let k = 0; k < 50; k++) {
          const a = x+pick(9,79), b = y+pick(9,26)
          line(a,b,a+pick(5,16),b+pick(-1,1),pick(0,1)?0x713c34:0x613034)
        }
        for (const side of [1,-1]) {
          const a = x+52+side*15
          oval(a,y+15,6,6,umber)
          oval(a,y+14,5,5,bronze)
          oval(a,y+14,4,4,ochre)
          oval(a,y+14,3,3,walnut)
          line(a-2,y+9,a+2,y+9,honey)
          for (let u = 0; u < 5; u++) {
            const ink = [umber,ochre,honey,bronze,umber][u]
            trace(ink,[a+2-u,y+14,a+2-u,y+19,a-side*6,y+22+u,a-side*15,y+22+u])
          }
          oval(a,y+14,2,2,bronze)
          line(a-1,y+13,a+1,y+13,brass)
          dot(a-1,y+14,honey)
        }
        rect(x+46,y+24,6,1,brass)
        for (const a of [x+4,x+99]) {
          trace(bronze,[a,y+12,a,y+5,a+(a>x+50?-7:7),y+5])
          dot(a+1,y+6,honey)
        }
      }
    }
    shade(-54,144,432,6,night,.33)
    for (let i = 0; i < 27; i++) shade(-54,165+i,432,1,night,i*.023)
    shade(-54,192,432,165,night,.65)
  }

  function timber(p) {
    const {dot,rect,line,color} = p
    const pick = dice(9840)
    rect(-54,115,432,364,0x241e2a)
    fronts(p)
    // Shallow foreshortening on the back of the apron. The collision line
    // is the bright top of the ruler drawn separately in support space.
    for (let y = 115; y <= 142; y++) {
      const lit = y < 125 ? 0xdf9254 : y < 136 ? 0xb56237 : oak
      const dark = y < 125 ? oak : walnut
      for (let x = -54; x < 378; x++) {
        const grain = .084*Math.sin(.08*x+4*y) + pick(-1,1)*.03
        const v = .25 + .35*sat(1-Math.abs(x-73)/109)+.59*sat(1-Math.abs(x-195)/80)
        dot(x,y,mix(dark,lit,light(x,y,v+grain)))
      }
    }
    for (let i = 0; i < 118; i++) {
      const x = pick(-52,355), y = pick(116,142)
      const ink = mix(color(x,y),pick(0,1)?brass:umber,.14)
      line(x,y,x+pick(4,22),y,ink)
    }
    rect(-54,115,432,1,0xe2904d)
    rect(-54,116,432,1,0xae5c3a)
    rect(-54,122,432,1,0xc37648)
    rect(-54,124,432,1,0xf4ac58)
    rect(-54,136,432,2,0x492836)
    rect(-54,138,432,1,0xc67644)
    rect(-54,140,432,2,walnut)
    rect(-54,142,432,1,0x3f2831)
    rect(-54,144,432,1,oak)
    rect(-54,145,432,1,0x261b2c)
    for (let i = 0; i < 50; i++) {
      const x = pick(-51,361), y = pick(0,1)?138:124
      line(x,y,x+pick(2,13),y,y===138?0x94513b:0xcc7742)
    }
    for (const [x,w,b] of [[19,36,116],[60,15,118],[88,21,116],[103,24,118],[244,32,117],[297,58,118]]) {
      for (let y = 114; y <= b+2; y++) {
        for (let i = -w; i <= w; i++) {
          const k = color(x+i,y)
          if (k) dot(x+i,y,mix(k,umber,.64*sat(1-(i/w)**2-((y-b)/3)**2)))
        }
      }
    }
  }

  function velvet(p,x,y) {
    const {dot,line,oval,trace} = p
    // A tomato pincushion with felt leaves and a small berry.
    const pick = dice(227)
    for (let j = -17; j <= 15; j++) {
      const r = Math.floor(28*Math.sqrt(1-(j/17)**2)+1)
      for (let i = -r; i <= r; i++) {
        const u = i/r, v = j/17
        const l = .75-(u+.15)*.21-.4*(v+.53)**2-.12*u*u
        const seam = Math.pow(Math.abs(Math.cos(u*5.8-.43*v)),6)
        let ink = mix(0x5b2337,0xe54540,light(i,j,l+.25*seam+pick(-1,1)*.023))
        if (Math.abs(i)===r) ink = 0x522032
        if (j===-16 || i===-r+1 && j < 5) ink = 0xf47450
        dot(x+i,y+j,ink)
      }
    }
    for (const [u,v] of [[-15,-9],[-12,-11],[-7,-9],[-4,-9],[10,-10],[-21,-5]]) {
      line(x+u,y+v,x+u+2,y+v,0xff9963)
    }
    oval(x,y-15,11,3,0x315246)
    oval(x+3,y-16,7,3,0x507541)
    for (const [dx,dy] of [[-12,0],[-4,5],[8,3]]) {
      for (let i = -1; i <= 1; i++) line(x,y-16+i,x+dx,y-16+dy+i,i===0?0x92ab54:0x537442)
    }
    oval(x,y-18,3,1,0x7a8e51)
    for (const [u,v,a,b,dye] of [
      [-16,-4,-32,-27,ivory],[12,-6,25,-33,mint],[16,-4,34,-17,brass],
      [-3,-14,-6,-41,scarlet],[6,-5,9,-33,ivory],[-7,-5,-17,-24,0x539eb0]
    ]) {
      line(x+u+1,y+v,x+a+1,y+b,umber)
      line(x+u,y+v,x+a,y+b,0xc8cbba)
      oval(x+a,y+b,3,3,umber)
      oval(x+a,y+b,2,2,dye)
      dot(x+a-1,y+b-1,ivory)
      dot(x+a+1,y+b+1,mix(dye,night,.32))
    }
    trace(0x70905c,[x+24,y+8,x+33,y+12,x+40,y+9,x+45,y+8,x+50,y+15])
    oval(x+51,y+12,6,5,0x7c2e3c)
    oval(x+50,y+11,5,4,scarlet)
    oval(x+51,y+7,4,1,0x477145)
    dot(x+48,y+10,brass)
    dot(x+51,y+12,honey)
    dot(x+49,y+14,honey)
  }

  function build() {
    const wall = brush(), board = brush()
    wall.data.fill(0x27303a)
    for (const offset of [-432,0,432]) {
      wall.move(offset,0)
      plaster(wall)
      windowLight(wall)
      hanging(wall)
      ivy(wall,37,75)
      wall.shade(-54,-55,432,210,0x203243,.27)
      const rnd = dice(54929)
      for (let y = -16; y < 121; y++) for (let x = 8; x <= 176; x++) {
        const u = x-y*.58
        const shape = u>24 && u<43 || u>47 && u<81 || u>86 && u<91
        const q = sat(1-Math.hypot(x-80,y-25)/97)
        wall.dot(x,y,mix(wall.color(x,y),0xffdd94,light(x,y,q*.31+(shape ? .135 : 0))))
      }
      for (let i = 0; i < 32; i++) {
        const x = rnd(72,238), y = rnd(18,110)
        if (i%12===1 && y<56) fleck(wall,x,y,honey)
        else if (y>83 && x>100) continue
        else wall.dot(x,y,rnd(0,1)?honey:lightOak)
      }
      board.move(offset,0)
      timber(board)
      lamp(board,237,118)
      reel(board,68,117,12,37,0xc24a40)
      reel(board,91,117,13,29,mint)
      reel(board,108,119,9,24,0xc88644)
      linen(board,284,117,69,[scarlet,0x446580,0x789361,honey,0xc47371])
      reel(board,284,118,14,48,0xbc4050)
      reel(board,262,119,12,32,0x438574)
      reel(board,-13,115,13,43,honey)
      velvet(board,24,102)
      for (let y = -8; y < 119; y++) for (let x = -54; x < 378; x++) {
        const ink = board.color(x,y)
        if (!ink || ink > 0xffffff) continue
        const v = sat((y-38)/36)
        board.dot(x,y,mix(ink,0x1b303e,.025+v*.255))
      }
    }
    return {wall:wall.data, board:board.data}
  }

  // The scales follow the 3D desk's front. They stay in millimetres, including
  // the quarter-cell remainder in each 54 mm stride. No cumulative snapping.
  function rule(wood, x, depth, halfPixel) {
    if (depth < .54) return brass
    if (depth < .98 || Math.abs(depth - 10.04) < .34) return honey
    if (Math.abs(depth - 12.46) < .45) return ochre
    if (depth < 5.7) {
      const index = Math.floor(x / 3 + .5)
      const major = index % 3 === 0, middle = index % 9 === 0
      const length = middle ? 4.42 : major ? 3.27 : 1.82
      if (depth >= 1.22 && depth < 1.22 + length && Math.abs(x - index * 3) <= Math.max(halfPixel, major ? .33 : .21)) {
        return middle ? ivory : major ? brass : lightOak
      }
    }
    if (depth > 4.7 && depth < 10) {
      const u = Math.abs(x - pitch * Math.floor(x / pitch + .5)), v = depth + inlay
      const d = u * .69 + Math.abs(v)
      if (d < .73) return ivory
      if (d < 1.1) return walnut
      if (d < 1.66) return v <= 0 ? brass : honey
      if (d < 2.24) return umber
      if ((27-u) ** 2 + v*v < 1.33) return v < 0 ? ivory : ochre
    }
    return wood
  }

  const little = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1
  function rgba(ink) {
    return little ? (ink >>> 16 | ink & 0xff00 | (ink & 255) << 16 | 0xff000000) : ink << 8 | 255
  }

  // Coverage-weighted, phase-locked 2x2 boxes avoid thin lines shimmering
  // as the camera moves. The ruler is always projected in millimetres.
  function reduce(values) {
    const half = new Uint32Array(W*H/4)
    let k = 0
    for (let y = 0; y < H; y+=2) for (let x = 0; x < W; x+=2) {
      let r = 0, g = 0, b = 0, coverage = 0
      for (let j = 0; j < 4; j++) {
        const ink = values[(y+(j>>1))*W+x+(j&1)]
        if (!ink) continue
        const alpha = (ink>>>24) || 255
        r += alpha * (ink>>16 & 255)
        g += alpha * (ink>>8 & 255)
        b += alpha * (ink & 255)
        coverage += alpha
      }
      if (coverage) {
        const alpha = coverage === 1020 ? 0 : Math.max(1,Math.round(coverage/4))
        half[k] = alpha << 24 | Math.round(r/coverage) << 16 |
                  Math.round(g/coverage) << 8 | Math.round(b/coverage)
      }
      k++
    }
    return half
  }

  function indexX(x, w) {
    const i = Math.floor(x)
    return i < 0 || i >= w ? ((i % w) + w) % w : i
  }

  function indexY(y, w, h) {
    return Math.min(h-1, Math.max(0, Math.floor(y))) * w
  }

  function scenery(dest, camera, art) {
    const {width, height, centerX, centerY, scale, table, cx, cy, c, s, cells} = camera
    const {wall, board} = art
    const factor = cells ? 2 : 1
    const w = W/factor, h = H/factor, period = density/factor
    const step = 1 / scale, thickness = Math.min(.7, step * .5)
    // Independent phases for the room and the moving, sloped desk.
    const ax = width * .5 * period * step, ay = height * .5 * period * step
    const align = (v, a) => cells ? a-Math.floor(a-v+.5) : v
    const backX = align((ox-leftEdge)/factor + centerX*period,ax)
    const backY = align((oy-topEdge)/factor - centerY*period,ay)
    const frontX = align((ox-leftEdge)/factor + (cx-table)*period,ax)
    const frontY = align((oy-topEdge)/factor - cy*period,ay)
    let k = 0
    for (let v = 0; v < height; v++) {
      const dy = (height * .5 - v - .5) * step
      const roomRow = indexY(backY-dy*period,w,h)
      for (let u = 0; u < width; u++) {
        const dx = (u + .5 - width * .5) * step
        const along = dx * c + dy * s, up = dy * c - dx * s
        let ink = board[indexY(frontY-up*period,w,h) + indexX(frontX+along*period,w)]
        if (!ink || ink > 0xffffff) {
          const behind = wall[roomRow + indexX(backX+dx*period,w)]
          ink = ink ? mix(behind,ink & 0xffffff,(ink>>>24)/255) : behind
        }
        const depth = -cy-up
        if (depth >= 0 && depth < 14) ink = rule(ink,cx-table+along,depth,thickness)
        dest[k++] = rgba(ink)
      }
    }
  }

  function strip(source) {
    const w = size * count
    if ((source?.naturalWidth || source?.width) !== w || (source?.naturalHeight || source?.height) !== size) {
      throw new RangeError('Provide both decoded 1152 × 48 Thimble strips')
    }
    const helper = typeof document === 'undefined' ? new OffscreenCanvas(w, size) : document.createElement('canvas')
    helper.width = w
    helper.height = size
    const ctx = helper.getContext('2d', {willReadFrequently:true})
    ctx.drawImage(source, 0, 0)
    const pixels = ctx.getImageData(0, 0, w, size).data
    // A matte behind the source art. Isolate the published pixels for checks
    // with shadows:false. Both published strips have a four-cell clear border.
    const shade = new Uint8Array(w * size)
    for (let y = 2; y < size-2; y++) for (let x = 0; x < w; x++) {
      const k = y*w+x, col = x%size
      if (col < 2 || col >= size-2) continue
      const alpha = pixels[4*k+3]
      if (!alpha) continue
      for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
        const i = k + u + v*w
        const weight = Math.max(0,.7-.13*(u*u+v*v))
        shade[i] = Math.max(shade[i],Math.round(alpha*weight))
      }
    }
    return {pixels,shade}
  }

  function soles(dest, camera, marks) {
    const {width, height, scale, c, s, point} = camera
    for (const boot of [marks.near, marks.far]) {
      const x = boot.x * c + boot.y * s + (marks.pivot.du * c - marks.pivot.dv * s) / scale
      const lift = Math.max(0, boot.y * c - boot.x * s - (marks.pivot.du * s + marks.pivot.dv * c) / scale)
      if (lift >= 16) continue
      const floor = point(x, 0, 0)
      const r = (10.4 + lift * .2) * scale
      const top = Math.max(0, Math.floor(floor.v - r)), bottom = Math.min(height, Math.ceil(floor.v + r))
      const left = Math.max(0, Math.floor(floor.u - r)), right = Math.min(width, Math.ceil(floor.u + r))
      for (let j = top; j < bottom; j++) for (let i = left; i < right; i++) {
        const dx = i + .5 - floor.u, dy = j + .5 - floor.v
        const u = (dx * c - dy * s) / r, v = (dx * s + dy * c) / (1.26 * scale)
        const radius = u * u + v * v
        if (radius < 1) {
          const amount = (1 - lift / 16) * (radius < .58 ? .57 : .26)
          const k = 4 * (j * width + i)
          for (let m = 0; m < 3; m++) dest[k+m] *= 1 - amount
        }
      }
    }
  }

  function stamp({pixels:src,shade}, dest, camera, marks, shadows) {
    const {width, height, s, c} = camera
    const {frame, facing, pivot} = marks
    const {sourceX, sourceY, cell} = pivot
    const xMid = (size / 2 - sourceX)*cell, yMid = (size / 2 - sourceY)*cell
    const centerU = pivot.u + c*xMid + s*yMid, centerV = pivot.v - s*xMid + c*yMid
    const extent = (Math.abs(c) + Math.abs(s)) * size * cell / 2
    const top = Math.max(0, Math.floor(centerV - extent)), bottom = Math.min(height, Math.ceil(centerV + extent))
    const left = Math.max(0, Math.floor(centerU - extent)), right = Math.min(width, Math.ceil(centerU + extent))
    const xScale = c / cell, yScale = s / cell
    for (let j = top; j < bottom; j++) {
      const dy = j + .5 - pivot.v
      const baseX = sourceX - dy * yScale, baseY = sourceY + dy * xScale
      for (let i = left; i < right; i++) {
        const dx = i + .5 - pivot.u
        const x = Math.floor(baseX + dx * xScale), y = Math.floor(baseY + dx * yScale)
        if (x < 0 || x >= size || y < 0 || y >= size) continue
        const sample = 4 * ((y * count + frame) * size + (facing < 0 ? size - 1 - x : x))
        const alpha = src[sample + 3]
        const dark = shadows && y<42 ? shade[sample>>>2] : 0
        if (!(alpha || dark)) continue
        const offset = 4 * (j * width + i)
        for (let n = 0; n < 3; n++) {
          let b = dest[offset + n]
          if (dark) b += ((n===0?17:n===1?26:38) - b) * (dark/255)
          dest[offset + n] = Math.round((alpha * src[sample + n] + (255-alpha) * b) / 255)
        }
      }
    }
  }

  let workshop
  function create(canvas, sheets) {
    let run = strip(sheets?.Run), rest = strip(sheets?.Rest)
    const ctx = canvas.getContext('2d', {willReadFrequently:true})
    if (!ctx) throw new TypeError('Expected a 2D canvas')
    if (!workshop) workshop = build()
    let image, pixels, base, camera
    function current() {
      if (!camera) throw new Error('Draw a pose first')
      return camera
    }
    function draw(options = {}) {
      if (!run) throw new Error('Desk has been disposed')
      const view = lens(options, canvas)
      const marks = pose(view, options)
      const {width, height} = view
      const resized = !image || width !== image.width || height !== image.height
      if (resized) {
        image = ctx.createImageData(width, height)
        pixels = new Uint32Array(image.data.buffer)
        base = new Uint32Array(width * height)
      }
      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height
      if (resized || ['table','scale','centerX','centerY','c','s','cells'].some(k => camera[k] !== view[k])) {
        if (view.cells && !workshop.cells) {
          workshop.cells = {wall:reduce(workshop.wall), board:reduce(workshop.board)}
        }
        scenery(base, view, view.cells ? workshop.cells : workshop)
      }
      camera = view
      pixels.set(base)
      const shadows = options.shadows !== false
      if (shadows) soles(image.data, view, marks)
      stamp(marks.action === 'Run' ? run : rest, image.data, view, marks, shadows)
      ctx.putImageData(image, 0, 0)
      return marks
    }
    function dispose() {
      image = pixels = base = camera = run = rest = null
    }
    const project = (...xyz) => current().project(...xyz)
    const board = (...xyz) => current().board(...xyz)
    const diamond = index => board(index * pitch, inlay, 68)
    return Object.freeze({draw, project, board, diamond, model, dispose})
  }
  return create
})()

/**
 * Supply decoded Run and Rest strips. The caller owns time, travel and CSS.
 * draw(options) returns world landmarks, ideal u,v, and displayed drawU,drawV.
 * The camera is orthographic. Positive tilt raises the right end of the desk.
 * Set snap:true for integer source placement and background:'cells' for a
 * matching scenery grid. Use shadows:false for source compositing checks.
 */
export function createDesk(canvas, sheets) {
  return thimbleDesk(canvas, sheets)
}
