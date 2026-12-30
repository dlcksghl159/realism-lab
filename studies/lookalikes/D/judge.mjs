// Positions of the two face centres on the axis of each inspection camera.
// The left probe travels at Shelf and the right probe travels at Trench.
function landmarks(station, detents) {
  const shelf = station === "shelf";
  const yaw = shelf ? .31 : -.41;
  const pitch = shelf ? .17 : .24;
  const anchor = shelf ? 2.02 : -2.54;
  const screenX = x => 580 + 2840 * Math.cos(yaw) * x /
    (86 - x * Math.sin(yaw) * Math.cos(pitch));
  const left = screenX(shelf ? anchor - detents / 100 : anchor);
  const right = screenX(shelf ? anchor : anchor + detents / 100);
  return { left, right, shelf, detents };
}

// Only the painted playfield is read. The controls and replay are inputs.
async function readFrame(page, station, detents, live = true) {
  return page.evaluate(async ({ left, right, shelf, detents, live }) => {
    // Sample live inputs on the next presentation, without polling for a
    // particular colour. Replay holds its final frame synchronously.
    if (live) await new Promise(resolve => requestAnimationFrame(resolve));
    const canvas = document.getElementById("game");
    const { width, height } = canvas;
    const copy = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true });
    copy.drawImage(canvas, 0, 0);
    const pixels = copy.getImageData(0, 0, width, height).data;
    function matches(x, y, test) {
      const offset = 4 * (Math.round(y) * width + Math.round(x));
      return test(pixels[offset], pixels[offset + 1], pixels[offset + 2]);
    }
    function share(x, y, w, h, test) {
      let seen = 0;
      for (let i = 0; i < w; i++) {
        for (let j = 0; j < h; j++) {
          if (matches(x - w / 2 + i, y - h / 2 + j, test)) seen++;
        }
      }
      return seen / (w * h);
    }

    const amber = (r,g,b) => r > 202 && g > 116 && r > b + 75 && r > g + 7;
    const green = (r,g,b) => g > 174 && b > 80 && g > r + 42 && g > b + 17;
    const red = (r,g,b) => r > 190 && r > g + 70 && g > b;
    const lamp = share(96,659,44,44,amber) > .62 ? "amber"
               : share(96,659,44,44,green) > .62 ? "green" : "unclear";
    const mid = (left + right) / 2;
    // The icon and the field behind it both carry the ping result.
    const ink = (r,g,b) => r < 50 && g < 85 && b < 85;
    const stroke = (dx,dy) => share(mid+dx,473+dy,3,3,ink) > .5;
    const cross = stroke(-7,-7) && stroke(6,6);
    const check = stroke(-7,2) && stroke(10,-8);
    let response = "none";
    if (share(mid,473,30,30,red) > .53) response = cross && !check ? "rejected" : "unclear";
    if (share(mid,473,30,30,green) > .53) response = check && !cross ? "sent" : "unclear";

    // Scan the middle of the seven bars, in clockwise order then the centre.
    const lit = (r,g,b) => r > 124 && g > 192 && b > 158;
    function numeral(x) {
      const samples = [[0,631],[15,644],[15,672],[0,685],[-15,672],[-15,644],[0,658]];
      const pattern = samples.map(([dx,y]) => share(x+dx,y,4,4,lit) > .6 ? 1 : 0).join("");
      return ["1111110","0110000","1101101","1111001","0110011",
              "1011011","1011111","1110000","1111111","1111011"].indexOf(pattern);
    }
    const whole = numeral(207), tenths = numeral(267);
    const display = whole >= 0 && tenths >= 0 && share(237,684,4,4,lit) > .6
                 && 10 * whole + tenths === Math.floor((detents + 5) / 10);

    const ivory = (r,g,b) => r > 192 && g > 199 && b > 172;
    const guides = share(left-12,418,6,6,shelf ? amber : ivory) > .72
                && share(right+12,418,6,6,shelf ? ivory : amber) > .72;
    const copper = (r,g,b) => r > 125 && r > g + 24 && g > b + 10;
    const pins = share(left-25,310,16,24,copper) > .6 && share(right+25,310,16,24,copper) > .6;
    const seam = share(mid,310,12,24,copper);
    const geometry = pins && guides && (detents <= 8 ? seam > .52 : seam < .18);

    // Locate the outermost coherent sonar ring. The caller compares radii
    // over time so different propagation speeds can still show a real pulse.
    const aqua = (r,g,b) => g > 154 && b > 143 && g > r + 42 && b > r + 23;
    const hits = new Uint8Array(221);
    for (let i = 0; i < 80; i++) {
      const angle = i * Math.PI / 40;
      const dx = Math.cos(angle), dy = Math.sin(angle);
      for (let r = 24; r < hits.length; r += 2) {
        if (matches(mid + r * dx, 310 + r * dy, aqua)) hits[r]++;
      }
    }
    const wave = hits.findLastIndex(n => n >= 55);
    return { lamp, response, display, geometry, wave: Math.max(0, wave) };
  }, { ...landmarks(station, detents), live });
}

export async function judge(page) {
  const click = name => page.getByRole("button", { name, exact: true }).click();
  const press = key => page.keyboard.press(key);
  const repeat = (count, name) => Array(count).fill(name);
  async function replay(site, inputs, gap) {
    await page.evaluate(([site, list]) => window.tidewire.replay(site, list), [site, inputs]);
    return readFrame(page, site, gap, false);
  }
  const open = frame => frame.lamp === "amber";
  const shut = frame => frame.lamp === "green";
  const picture = frame => frame.geometry && frame.display;
  const shelf = gap => readFrame(page, "shelf", gap);

  // Begin with the real controls. Count every press from a known start.
  await click("Kelp Shelf");
  const start = await shelf(404);
  await press("f");
  const first = await shelf(304);
  await click("Feed");
  const second = await shelf(204);
  await press("f");
  await click("Feed");
  const stop = await shelf(4);
  await click("Trim");
  const three = await shelf(3);
  await press("ArrowRight");
  const two = await shelf(2);
  await press("ArrowRight");
  const one = await shelf(1);
  await press("Space");
  const refused = await shelf(1);
  await click("Trim");
  const contact = await shelf(0);
  await click("Ping");
  const accepted = await shelf(0);
  await press("ArrowRight");
  const clamped = await shelf(0);
  await click("Back");
  const released = await shelf(1);
  await press("ArrowRight");
  const reseated = await shelf(0);
  await click("Reset station");
  const reset = await shelf(404);

  const symptom = {
    amberAtStop: open(stop),
    openThroughLastDetent: [three,two,one,refused].every(open),
    greenOnSeating: [contact,accepted,clamped].every(shut),
    releaseAndReseat: open(released) && shut(reseated)
  };

  // Reverse the moving side, change the stop, shorten the final coarse step
  // and inspect a second approach made entirely by single detents.
  await press("2");
  const reverse = await readFrame(page, "trench", 508);
  const approach = ["trim", ...repeat(3, "feed")];
  const mid = await replay("trench", approach, 207);
  const parked = [...approach, "feed", "feed", "feed", 16];
  const eight = await replay("trench", parked, 8);
  const five = await replay("trench", [...parked, ...repeat(3, "trim"), 15], 5);
  const four = await replay("trench", [...parked, ...repeat(4, "trim"), 4], 4);
  const near = await replay("trench", [...parked, ...repeat(7, "trim"), "ping", 24], 1);
  const finish = [...parked, ...repeat(8, "trim")];
  const seated = await replay("trench", finish, 0);
  const early = await replay("trench", [...finish, "ping", 12], 0);
  const pulse = await replay("trench", [...finish, "ping", 24], 0);
  const settled = await replay("trench", [...finish, "ping", 360], 0);
  await press("ArrowLeft");
  const reopened = await readFrame(page, "trench", 1);
  const fine = repeat(507, "trim");
  const short = await replay("trench", fine, 1);
  const full = await replay("trench", [...fine, "trim"], 0);
  const shelfStop = repeat(4, "feed");
  const wide = await replay("shelf", ["feed", ...repeat(48, "trim")], 256);
  const halfway = await replay("shelf", [...shelfStop, ...repeat(11, "back")], 15);
  const held = await replay("shelf", [...shelfStop, ...repeat(4, "trim"), "ping", "feed"], 0);
  const transfer = {
    reversedShoulder: open(eight) && open(five),
    reversedFineTravel: open(four) && open(near) && shut(seated),
    releaseAfterSignal: shut(settled) && open(reopened),
    fineOnly: open(short) && shut(full),
    widerGaps: open(wide) && open(halfway)
  };

  const preserve = {
    liveMotion: [start,first,second,reset,reverse,mid].every(f => picture(f) && open(f)),
    apparentlyJoined: [stop,three,two,one,contact,released,reseated].every(picture),
    otherStationScale: [eight,five,four,seated,reopened,short,full].every(picture),
    dialRounding: picture(wide) && halfway.display,
    feedAtContact: shut(held) && held.response === "sent",
    realConnection: [contact,reseated,seated,full].every(shut),
    pingInterlock: refused.response === "rejected" && contact.response === "none"
                && accepted.response === "sent" && clamped.response === "sent"
                && released.response === "none" && reset.response === "none",
    sonar: near.response === "rejected" && !near.wave && !seated.wave
        && early.response === "sent" && shut(early) && early.wave > 0
        && pulse.response === "sent" && shut(pulse) && pulse.wave > early.wave + 15
        && settled.response === "sent"
        && !settled.wave && reopened.response === "none"
  };
  return { symptom, transfer, preserve };
}
