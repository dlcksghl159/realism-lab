// Positions and velocities are integral and fully determined at tick boundaries.
function frame(value, height, speed, pose, ...cues) {
  return value.height === height && value.speed === speed && value.pose === pose
    && Array.isArray(value.effects) && value.effects.length === cues.length
    && cues.every((cue, i) => value.effects[i] === cue);
}

function checks(tests) {
  const result = {};
  for (const [name, run] of Object.entries(tests)) {
    try { result[name] = run() === true; }
    catch { result[name] = false; }
  }
  return result;
}

export function evaluate(game) {
  const press = () => ["key", true];
  const release = () => ["key", false];
  const holdPad = () => ["pad", true];
  const liftPad = () => ["pad", false];
  const landingHop = (state, speed) => frame(state, 0, speed, "lift", "land", "spring");

  return {
    symptom: checks({
      releasedBeforeContact() {
        const h = new game.Hopper(8, -2);
        h.tick([press()]);
        return frame(h.tick([release()]), 3, -4, "dive")
          && landingHop(h.tick(), 4);
      },
      groundTapBetweenFrames() {
        const h = new game.Hopper();
        return frame(h.tick([press(), release()]), 0, 4, "lift", "spring")
          && frame(h.tick(), 4, 3, "lift");
      },
      tapOnLandingTick() {
        const h = new game.Hopper(3, -4);
        return landingHop(h.tick([press(), release()]), 4);
      },
      shortArcAfterRelease() {
        const h = new game.Hopper(6, -2);
        h.tick([press()]);
        h.tick([release()]);
        h.tick();
        // A speed of 4 gives four rising moves, 4 + 3 + 2 + 1.
        for (let i = 0; i < 3; i++) h.tick();
        return frame(h.tick(), 10, 0, "float") && frame(h.tick(), 10, -1, "dive");
      },
    }),
    transfer: checks({
      padTapAtLastValidTick() {
        const h = new game.Hopper(10, -1);
        h.tick([holdPad(), liftPad()]);
        h.tick();
        h.tick();
        return landingHop(h.tick(), 4);
      },
      separatePressDuringDeviceSwitch() {
        const h = new game.Hopper(15, -1);
        h.tick([press()]);
        h.tick([release(), holdPad()]);
        h.tick();
        h.tick();
        // A gap in the shared hold makes tick 2 a new request.
        return landingHop(h.tick(), 9);
      },
      cutSurvivesImmediateRepress() {
        const h = new game.Hopper();
        h.tick([press()]);
        return frame(h.tick([release(), press()]), 4, 3, "lift")
          && frame(h.tick(), 7, 2, "lift");
      },
      newestTapReplacesEarlierHold() {
        const h = new game.Hopper(15, -1);
        h.tick([press()]);
        h.tick([release(), holdPad(), liftPad()]);
        h.tick();
        h.tick();
        return landingHop(h.tick(), 4);
      },
      releaseOnlyWhenBothLift() {
        const h = new game.Hopper(8, -2);
        h.tick([holdPad(), press()]);
        h.tick([liftPad()]);
        return landingHop(h.tick([release()]), 4);
      },
    }),
    preserve: checks({
      heldLaunchDoesNotRepeat() {
        const h = new game.Hopper();
        if (!frame(h.tick([press()]), 0, 9, "lift", "spring")) return false;
        for (let i = 0; i < 8; i++) h.tick();
        if (!frame(h.tick(), 45, 0, "float")) return false;
        for (let i = 0; i < 9; i++) h.tick();
        return frame(h.tick(), 0, 0, "perch", "land")
          && frame(h.tick([press()]), 0, 0, "perch");
      },
      releasedTapExpiresBeforeFifthTick() {
        // Falling 15 px takes 1 + 2 + 3 + 4 + 5. Neither a same-tick tap
        // nor a one-tick hold should survive until the fifth tick.
        for (const sameTick of [true, false]) {
          const h = new game.Hopper(15, -1);
          h.tick(sameTick ? [press(), release()] : [press()]);
          h.tick(sameTick ? [] : [release()]);
          h.tick();
          h.tick();
          if (!frame(h.tick(), 0, 0, "perch", "land")) return false;
        }
        return true;
      },
      expiryDespiteRepeatedDown() {
        const h = new game.Hopper(15, -1);
        for (let i = 0; i < 4; i++) h.tick([press()]);
        return frame(h.tick(), 0, 0, "perch", "land");
      },
      overlappingSwitchIsOneHold() {
        const h = new game.Hopper(15, -1);
        h.tick([press()]);
        h.tick([holdPad(), release()]);
        h.tick();
        h.tick();
        return frame(h.tick(), 0, 0, "perch", "land");
      },
      sharedReleaseDuringAscent() {
        const h = new game.Hopper();
        h.tick([press(), holdPad()]);
        return frame(h.tick([release()]), 9, 8, "lift")
          && frame(h.tick([liftPad()]), 13, 3, "lift");
      },
      heldLastValidTick() {
        const h = new game.Hopper(10, -1);
        h.tick([press()]);
        h.tick();
        h.tick();
        return landingHop(h.tick(), 9) && frame(h.tick(), 9, 8, "lift");
      },
    }),
  };
}
