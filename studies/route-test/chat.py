"""One local chat session. The field supplies snapshots, never raw insertion deltas."""

from dataclasses import dataclass, replace
from itertools import product


@dataclass(frozen=True)
class Event:
    tick: int
    kind: str
    value: str = ""
    composing: bool = False
    handled: bool | None = None  # None if the input method's handling is unknown.


class Chat:
    """Model of one Enter key and one Send control. It cannot post anything."""

    def __init__(self, draft, policy="review", limit=0):
        if policy not in ("release", "latch", "timer", "review"):
            raise ValueError(policy)
        self.policy, self.limit = policy, limit
        self.draft = self.display = draft
        self.pending = self.closed = False
        self.held = None
        self.unresolved = None
        self.outbox = []

    @property
    def hint(self):
        if self.closed or self.pending:
            return ""
        if self.policy == "review" and self.unresolved is not None:
            return "Use Send to post"
        return ""

    def on_down(self, event):
        if self.pending or event.composing or event.handled:
            return "edit"
        if self.unresolved is not None and event.handled is None:
            if self.policy == "review":
                return "review"
            if self.policy == "timer" and event.tick - self.unresolved <= self.limit:
                return "review"
        return "submit"

    def feed(self, event):
        if self.closed:
            return
        if event.kind == "preview":
            self.display = event.value
            self.pending = True
            if self.held == "submit":
                self.held = "review"
        elif event.kind == "settle":  # Includes cancellation with the old value.
            self.draft = self.display = event.value
            self.pending = False
            self.unresolved = None if self.held == "edit" else event.tick
            if self.held == "submit":
                self.held = "review"
        elif event.kind == "plain":  # An ordinary edit outside composition.
            if self.pending:
                raise ValueError("Settle the pending edit first")
            self.draft = self.display = event.value
        elif event.kind == "down":
            if self.held is None:
                self.held = self.on_down(event)
        elif event.kind == "repeat":
            return
        elif event.kind == "up":
            owner, self.held = self.held, None
            if owner is None or event.composing or event.handled:
                return
            if self.policy == "release" or owner == "submit":
                self.send()
        elif event.kind == "activate":  # Distinct user activation of Send.
            self.send()
        elif event.kind == "leave":  # Invalidate this entire session.
            self.closed = True
            self.held = None
            self.pending = False
            self.display = self.draft
        else:
            raise ValueError(event.kind)

    def send(self):
        if not self.closed and not self.pending and self.draft:
            self.outbox.append(self.draft)
            self.closed = True
            self.held = None


BASE = "North "
VIEWS = (BASE + "や", BASE + "やま")
WORD = BASE + "山"
CASES = ("key first", "end first", "fresh")
GAPS = (0, 1, 2, 4, 8)
DELAYS = (1, 4)


def events(case, gap, delay, tagged=False):
    """Make observations only. The intended command stays outside the chat."""
    if case not in CASES or gap < 0 or delay not in DELAYS:
        raise ValueError((case, gap, delay))
    preview = [Event(t, "preview", v, True) for t, v in enumerate(VIEWS)]
    down = Event(3 + gap, "down")
    if case == "key first":
        down = replace(down, tick=2, composing=True)
    if tagged:
        down = replace(down, handled=case != "fresh")
    end = Event(3, "settle", WORD)
    sequence = preview + ([down, end] if case == "key first" else [end, down])
    if delay == 4:
        sequence.append(Event(4 + gap, "repeat"))
    return (*sequence, Event(3 + gap + delay, "up"))


def trials(tagged=False):
    for case, gap, delay in product(CASES, GAPS, DELAYS):
        yield events(case, gap, delay, tagged), case == "fresh"


def play(trace, policy="review", limit=0):
    chat = Chat(BASE, policy, limit)
    for event in trace:
        chat.feed(event)
    return chat
