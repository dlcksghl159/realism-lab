import { variant } from "./variants.mjs";

function edit(code, from, to) {
  if (code.split(from).length !== 2) throw new Error("Expected one occurrence of " + from);
  return code.replace(from, () => to);
}

export function challenges(clean) {
  const game = clean.replaceAll("\r\n", "\n");
  const owner = edit(edit(variant(game, "fault2"), "scan: tower.scan,", "owner: key,"),
    "p.name === receipt.scan.name", "p.key === receipt.owner");
  const bitmap = edit(edit(game, 'const canvas = document.getElementById("game");',
    `const display = document.getElementById("game");
  const target = display.getContext("bitmaprenderer");
  const canvas = new OffscreenCanvas(display.width, display.height);`),
    "      medal(carrier);\n    }",
    "      medal(carrier);\n    }\n    target.transferFromImageBitmap(canvas.transferToImageBitmap());");

  return [
    { name: "ownerKey", pass: true, js: owner },
    { name: "cockpitCenter", pass: true, js: edit(game,
      "g.translate(p.x, p.y - 76);", "g.translate(p.x - 9 * p.heading, p.y - 76);") },
    { name: "nextPaint", pass: true, js: edit(game,
      "      step();\n    }\n    present();", "      step();\n    }\n    requestAnimationFrame(present);") },
    { name: "bitmapDisplay", pass: true, js: bitmap },
    { name: "resumedHandoff", pass: false, js: edit(game, "    remainder = 0;",
      "    if (flight.receipt) flight.receipt.scan = flight.receipt.tower.scan;\n    remainder = 0;") },
    { name: "roundedGate", pass: false, js: edit(game,
      "const points = distance <= radius", "const points = Math.round(distance) < radius") },
    { name: "latePostmark", pass: false, js: edit(game,
      "if (receipt?.points) postmark(receipt);", "if (receipt?.points && tick - receipt.tick >= 42) postmark(receipt);") },
    { name: "noBeamFlash", pass: false, js: edit(game, "if (elapsed < 30)", "if (elapsed < 0)") },
    { name: "finalScoreOnly", pass: false, js: edit(game, "score ? score +", "score && done ? score +") },
    { name: "firstWindWest", pass: false, js: edit(game,
      "start(flight.launched ? -flight.breeze : 1);", "start(-flight.breeze);") },
    { name: "wrongPipButton", pass: false, js: edit(game,
      'pip.addEventListener("click", () => control("f"));', 'pip.addEventListener("click", () => control("j"));') }
  ];
}
