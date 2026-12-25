// Keeps the game smooth. It counts frames that arrive late, and if there are too many it makes the drawing easier, one step at a time.
// If none of it helps, it's all undone: then the computer is busy with something else, and a plainer picture would be for nothing.
// The steps are judged together, because a screen rounds each frame's time up, so one step can help without it showing yet.
const FEW = 0.06, WINDOW = 1500, REST = 500;
/** `steps` are ways to make drawing easier, gentlest first: { name, when?(screen), on(), off() }. `when` says whether a step suits this screen */
export function pacer(steps) {
  let gaps = [], span = 0, rest = REST, next = 0, first = 0, bad = 0, half = false, screen = 60, late = 0, rate = 60, stuck = false; const used = [];
  return {
    get half() { return half; }, set half(v) { half = v; },
    get report() { return { rate, late, screen, used: used.map((s) => s.name), stuck }; },
    /** Something slow is expected, such as a new level: don't count the next moment */
    pause() { gaps = []; span = 0; rest = REST; },
    /** Tells it how long the last frame took, in milliseconds */
    frame(ms) {
      if (ms > 400 || ms <= 0) return this.pause(); if (rest > 0) { rest -= ms; return; }
      gaps.push(ms); span += ms; if (span < WINDOW) return;
      const usual = [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length * 0.25)]; if (!half) screen = Math.round(1000 / usual); rate = Math.round((gaps.length * 1000) / span);
      const due = half ? 1000 / 60 : Math.min(usual, 1000 / 60); late = gaps.filter((g) => g > due * 1.45).length / gaps.length; gaps = []; span = 0; // slower than sixty a second always counts as late
      bad = late > FEW ? bad + 1 : 0; if (bad < 2 || stuck) return; bad = 0; rest = REST;
      while (next < steps.length && steps[next].when && !steps[next].when(screen)) next++;
      if (next < steps.length) { if (!used.length) first = late; const step = steps[next++]; used.push(step); step.on(); return; }
      stuck = true; if (late > first * 0.7) while (used.length) used.pop().off();
    },
  };
}
