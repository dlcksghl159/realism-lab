function replaceOnce(source, from, to) {
  const start = source.indexOf(from);
  if (start < 0 || start !== source.lastIndexOf(from)) {
    throw new Error("Expected one occurrence of " + JSON.stringify(from));
  }
  return source.slice(0, start) + to + source.slice(start + from.length);
}

export function variant(source, key) {
  const scan = "scan: { ...tower.scan }, ";
  const newline = source.includes("\r\n") ? "\r\n" : "\n";
  const lookup = "const carrier = planes.find(p => p.name === receipt.scan.name);";
  const draw = [
    "    if (receipt?.points) {",
    "      " + lookup,
    "      medal(carrier);",
    "    }"
  ].join(newline);

  switch (key) {
    case "fault1":
      return replaceOnce(replaceOnce(source, scan, ""), lookup,
        "const carrier = nearest(planes, receipt.tower.x);");
    case "fault2":
      return replaceOnce(source, scan, "scan: tower.scan, ");
    case "alternative": {
      let code = replaceOnce(source, scan, "");
      code = replaceOnce(code, "{ ...p, x: 0, y: 0 }", "{ ...p, x: 0, y: 0, decorated: false }");
      code = replaceOnce(code, "    flight.receipt = { tower,",
        "    plane.decorated = points > 0;" + newline + "    flight.receipt = { tower,");
      return replaceOnce(code, draw, "    for (const p of planes) if (p.decorated) medal(p);");
    }
    case "muted": {
      let code = replaceOnce(replaceOnce(source, scan, ""), draw, "");
      const begin = code.indexOf("  function medal(p) {");
      const end = code.indexOf("  function draw() {");
      if (begin < 0 || end <= begin || begin !== code.lastIndexOf("  function medal(p) {") ||
          end !== code.lastIndexOf("  function draw() {")) throw new Error("Missing medal art");
      return code.slice(0, begin) + code.slice(end);
    }
    case "paint":
      return replaceOnce(source, "g.translate(p.x, p.y - 76);", "g.translate(W - p.x, p.y - 76);");
    default:
      throw new RangeError("Unknown variant");
  }
}
