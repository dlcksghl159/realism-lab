#pragma once
#include <algorithm>
#include <cstdint>
#include <tuple>
#include <unordered_set>
#include <vector>

namespace realism_lab {

// One ledger per attack activation. Inputs describe actual occupation,
// not the error bounds on a time of first contact. All intervals are [a, b).
class StrikeLedger {
public:
    using Tick = std::int32_t;
    enum class Kind { wall, parry, body };
    struct Span {
        Kind kind;
        Tick actor, part;
        Tick enter, leave; // Overlap with this shape.
        Tick from, until;  // Eligibility of this shape.
    };
    struct Event {
        Tick at;
        Kind kind;
        Tick actor, part;
    };

    bool stopped() const { return closed; }

    // Clip the input slice to activation and cancellation before calling.
    // False means the call was rejected. The ledger and output are unchanged.
    bool step(Tick begin, Tick end, const std::vector<Span>& spans,
              std::vector<Event>& events) {
        if (closed || begin < next || begin > end) return false;
        for (const auto& s : spans) {
            if (s.actor < 0 || s.part < 0 || s.kind < Kind::wall || s.kind > Kind::body ||
                s.enter < 0 || s.from < 0 || s.enter > s.leave || s.from > s.until)
                return false;
        }
        queue.clear();
        for (const auto& s : spans) {
            const auto t = std::max({begin, s.enter, s.from});
            if (t < std::min({end, s.leave, s.until}))
                queue.push_back({t, s.kind, s.actor, s.part});
        }
        std::sort(queue.begin(), queue.end(), [](const Event& a, const Event& b) {
            return std::tie(a.at, a.kind, a.actor, a.part) <
                   std::tie(b.at, b.kind, b.actor, b.part);
        });
        events.clear();
        for (const auto& e : queue) {
            if (e.kind != Kind::wall && !spent.insert(e.actor).second) continue;
            events.push_back(e);
            if (e.kind != Kind::body) {
                closed = true;
                break;
            }
        }
        next = end;
        return true;
    }
private:
    Tick next = 0;
    bool closed = false;
    std::vector<Event> queue;
    std::unordered_set<Tick> spent;
};

} // namespace realism_lab
