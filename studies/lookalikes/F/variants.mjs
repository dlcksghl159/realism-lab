function replaceOnce(source, from, to) {
  const start = source.indexOf(from);
  if (start < 0 || source.lastIndexOf(from) !== start) throw new Error("Expected one match for " + from);
  return source.slice(0, start) + to + source.slice(start + from.length);
}

export function variant(source, key) {
  let code = source.replaceAll("\r\n", "\n");
  const edit = (from, to) => { code = replaceOnce(code, from, to); };
  const heading = "    const heading = [direction, 0, 0];";
  const body = "  function hull(project, { center, heading }) {";
  const swap = "    if (run.tick === CROSSING) run.bank *= -1;\n";

  switch (key) {
    case "fault1":
      edit(heading, "    const heading = [direction * bank, 0, 0];");
      break;
    case "fault2":
      edit(heading + "\n", "");
      edit("return { center, heading, burner,", "return { center, burner,");
      edit(body, "  function hull(project, { center, aim }) {\n    const heading = unit([aim[0], 0, aim[2]]);");
      break;
    case "alternative":
      edit(`    const x = direction * (tick - CROSSING) / 25;
    const center = [x, 0.025 * Math.sin(tick / 11), 0];
` + heading, `    const at = t => [direction * (t - CROSSING) / 25, 0, 0];
    const center = add(at(tick), [0, 0.025 * Math.sin(tick / 11), 0]);
    const heading = unit(sub(at(tick + 1), at(tick - 1)));`);
      edit(`    const across = [-heading[2], 0, heading[0]];
    const ship = ([x, y, z]) => project(add(add(center, times(heading, x)), add([0, y, 0], times(across, z))));`,
        `    const yaw = Math.atan2(heading[2], heading[0]);
    const s = Math.sin(yaw), c = Math.cos(yaw);
    const ship = ([x, y, z]) => project(add(center, [c * x - s * z, y, s * x + c * z]));`);
      break;
    case "muted":
      edit(swap, "");
      break;
    case "paint":
      edit("    hull(project, scene);", `    ctx.save();
    const [mid] = project(scene.center);
    ctx.translate(mid, 0);
    ctx.scale(scene.bank, 1);
    ctx.translate(-mid, 0);
    hull(project, scene);
    ctx.restore();`);
      break;
    default:
      throw new Error("Unknown variant");
  }
  return code;
}
