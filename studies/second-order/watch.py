"""An offline, integer-time switchboard. No clocks or network. MIT."""

from dataclasses import dataclass
from typing import Optional

# An opening names one particular visit to a tower. A0 starts accepted.
TOWER = {"A0": "Reed", "A1": "Bell", "A2": "Bell"}
RULES = ("Visit", "Key", "Tower", "Latest", "Wait")
# Tie order of Light relative to the fresh opening at the keeper's desk.
REOPEN = {"before": (-1, 0), "first": (0, 0), "last": (0, 2), "after": (1, 2)}


@dataclass(frozen=True)
class Script:
    free: bool = False      # Was Bell still free when the keeper considered A1?
    reply: int = 130        # Decision to local receipt
    draw: int = 16          # Receipt to first frame showing that decision
    offset: Optional[int] = -80  # Relative to that frame. None omits the tap.
    reopen: str = ""        # Optional fresh attempt A2 after A1 lost

    @property
    def frame(self):
        return 90 + self.reply + self.draw


@dataclass(frozen=True)
class State:
    ms: int
    event: str
    shown: str               # The panel in the last frame
    waiting: bool            # Is that panel provisional?
    known: str               # Last accepted visit known locally
    ring: str                # Tower with a provisional light mark, if any
    beam: str                # Confirmed local picture
    keeper: str              # Actual accepted visit
    lit: str                 # Actual lamp
    flashes: int             # Count distinct starts, including a duplicate if any
    result: str              # Unanswered, canceled, dropped, or a tower name


def run(case, rule, repeat=True):
    """Return a full history. Equal times use explicit order, then event name."""
    if rule not in RULES:
        raise ValueError(rule)
    frame = case.frame
    events = [(0, 1, "open A1"), (90, 1, "decide A1"),
              (90 + case.reply, 3, "receive A1"), (frame, 4, "paint A1")]
    if case.offset is not None:
        tap = frame + case.offset
        if tap <= 0:
            raise ValueError("Open the first panel before tapping.")
        when, priority = tap + 90, 0
        if case.reopen:
            if case.free or case.offset >= 0:
                raise ValueError("Reopening requires a refused visit and an early tap.")
            fresh = frame + 110
            events.extend([(fresh, 1, "open A2"), (fresh + 90, 1, "decide A2"),
                           (fresh + 90 + case.reply, 3, "receive A2"),
                           (fresh + 90 + case.reply + case.draw, 4, "paint A2")])
            delta, priority = REOPEN[case.reopen]
            when = fresh + 90 + delta
        events.extend([(tap, 5, "tap B"), (when, priority, "decide B"),
                       (when + case.reply, 6, "receive B")])

    # Duplicate commands get a previously recorded answer. A negative answer
    # must survive a later opening of the same tower. No second local cue.
    if repeat:
        for at, _, name in tuple(events):
            if name.startswith("decide"):
                kind = name.split()[1]
                events.append((at + (500 if kind == "A1" else 55), 7, "retry " + kind))

    keeper = known = shown = model = "A0"
    waiting = False
    ring = beam = lit = result = ""
    flashes = 0
    answers = {}
    held = None              # Identity kept with the Light key
    history = []
    for ms, _, event in sorted(events):
        verb, command = event.split()
        if verb == "open":
            shown, waiting = command, True
            model = command
        elif verb == "tap":
            if rule == "Wait" and waiting:
                result = "dropped"
            else:
                held = model if rule == "Latest" else shown
                ring = TOWER[shown]
                result = "waiting"
        elif verb in ("decide", "retry"):
            if command == "B" and held is None:
                continue
            if command not in answers:
                if command != "B":
                    if command == "A2" or case.free:
                        keeper = command
                    answers[command] = keeper
                else:
                    allowed = (rule == "Key" or
                               (rule == "Tower" and TOWER[held] == TOWER[keeper]) or
                               held == keeper)
                    answers[command] = TOWER[keeper] if allowed else "canceled"
                    if allowed:
                        flashes += 1
                        lit = answers[command]
        elif verb == "receive" and command != "B":
            known = model = answers[command]
        elif verb == "paint":
            shown, waiting = known, False
            if command != shown:
                ring = ""
        elif verb == "receive":
            if held is None:
                continue
            result = answers["B"]
            ring, beam = "", lit
        else:
            raise ValueError(event)
        history.append(State(ms, event, shown, waiting, known, ring, beam,
                             keeper, lit, flashes, result))
    return history
