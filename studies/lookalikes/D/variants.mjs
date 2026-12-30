const instrument = `  const pickups = new Float64Array(2);

  function sampleInstrument(faces) {
    pickups[0] = faces.left;
    pickups[1] = faces.right;
    const span = faces.right - faces.left;
    const reading = (Math.round(span / 10) / 10).toFixed(1);
    return { reading, connected: pickups[0] === pickups[1] };
  }`;

const lens = `  function lamp(x, y, connected) {
    const glass = connected ? ["#b0ffd4","#48ffab","#18cf85","#0d795e"]
                            : ["#ffed9b","#ffbb41","#ff9427","#a04314"];`;

export function variant(source, key) {
  const newline = source.match(/\r?\n/)?.[0] || "\n";
  function change(before, after) {
    const target = before.replaceAll("\n", newline);
    const offset = source.indexOf(target);
    if (offset < 0 || source.lastIndexOf(target) !== offset) {
      throw new Error("Expected one matching source block for " + key);
    }
    source = source.slice(0, offset) + after.replaceAll("\n", newline)
           + source.slice(offset + target.length);
  }
  switch (key) {
    case "fault1":
      change("const pickups = new Float64Array(2);", "const pickups = new Float32Array(2);");
      break;
    case "fault2":
      change(instrument, `  function sampleInstrument(faces) {
    const span = faces.right - faces.left;
    const tenths = Math.round(span / 10);
    return { reading: (tenths / 10).toFixed(1), connected: tenths === 0 };
  }`);
      break;
    case "alternative":
      change(instrument, `  function sampleInstrument() {
    const remaining = run.site.opening - run.travel;
    const tenths = Math.floor((remaining + 5) / 10);
    return {
      reading: (tenths / 10).toFixed(1),
      connected: run.travel === run.site.opening
    };
  }`);
      change("consolePanel(sampleInstrument(faces));", "consolePanel(sampleInstrument());");
      break;
    case "muted":
      change(lens, `  function lamp(x, y) {
    const glass = ["#8297a1","#5b7581","#3c515c","#182b36"];`);
      change("function consolePanel({ reading, connected })", "function consolePanel({ reading })");
      change("lamp(96, 659, connected);", "lamp(96, 659);");
      break;
    case "paint":
      change(lens, `  function lamp(x, y, connected) {
    const glass = connected ? ["#ffed9b","#ffbb41","#ff9427","#a04314"]
                            : ["#b0ffd4","#48ffab","#18cf85","#0d795e"];`);
      break;
    default:
      throw new Error("Unknown variant " + key);
  }
  return source;
}
