// Independent repairs and regressions, always starting from the public game.
export function challenges(clean) {
  const source = clean.replaceAll("\r\n", "\n");
  const build = (name, pass, ...edits) => {
    let js = source;
    for (const [from, to] of edits) {
      if (!js.includes(from) || js.indexOf(from) !== js.lastIndexOf(from)) {
        throw new Error("Expected one match in " + name + " for " + from);
      }
      js = js.replace(from, to);
    }
    return { name, pass, js };
  };

  return [
    build("courseAtHull", true,
      ['    const heading = [direction, 0, 0];\n', ''],
      ['return { center, heading, burner,', 'return { center, burner,'],
      ['  function hull(project, { center, heading }) {', `  function hull(project, { center }) {
    const heading = [Math.sign(run.direction), 0, 0];`]),
    build("bitmapLantern", true,
      ['const ctx = canvas.getContext("2d");', `const layer = new OffscreenCanvas(canvas.width, canvas.height);
  const output = canvas.getContext("bitmaprenderer");
  const ctx = layer.getContext("2d");`],
      ['    instruments(scene);', `    instruments(scene);
    output.transferFromImageBitmap(layer.transferToImageBitmap());`]),
    build("frameRedraw", true,
      ['press(code);\n    draw();', 'press(code);\n    requestAnimationFrame(draw);']),
    // An attempted direction estimate from displacement loses the sign at rest.
    build("idleHeading", false,
      ['const heading = [direction, 0, 0];', 'const heading = [Math.sign(direction * tick) || 1, 0, 0];']),
    build("waterlineAim", false, ['unit(sub(burner, pivot))', 'unit(sub(burner, center))']),
    build("slowerDeparture", false,
      ['direction * (tick - CROSSING) / 25', 'direction * (tick - CROSSING) / (tick <= CROSSING ? 25 : 27)']),
    build("constantBurner", false, ['const power = light(tick);', 'const power = 0;']),
    build("driftingScore", false, ['Math.round(100 * strength)', 'Math.round(100 * light(tick))']),
    build("eastRestart", false, ['run = newRun(run.direction);', 'run = newRun();']),
    build("lostPhotoButton", false,
      ['() => live(button.dataset.code)', '() => { if (button.dataset.code !== "Space") live(button.dataset.code); }']),
    build("staleButtons", false, ['() => live(button.dataset.code)', '() => press(button.dataset.code)'])
  ];
}
