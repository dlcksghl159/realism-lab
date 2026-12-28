#pragma once
#include <cstddef>
#include <cstdint>

// One suspected target. Use fixed point in a shared unit such as millimetres.
// This header needs C++17 only. No actor pointers or engine-owned goal state.
namespace realism_lab {

class TrackXZ {
public:
    using Tick = std::int64_t;
    struct Observation {
        Tick round, at, id;
        bool sight;
        std::int32_t x, z;
    };
    enum class Mode { idle, track, search, investigate };
    struct Decision {
        Mode state = Mode::idle;
        Observation source{}; // Only valid outside idle. x and z locate the goal.
    };

    TrackXZ(Tick sight_duration, Tick noise_duration)
        : sight_ticks(sight_duration), noise_ticks(noise_duration) {}

    // Returns false on invalid input. No changes to the track or output on failure.
    bool step(Tick now, Tick encounter, const Observation* cues,
              std::size_t count, Decision& out) {
        if (now < 0 || now <= tick || encounter < 0 || encounter < round ||
            sight_ticks <= 0 || noise_ticks <= 0 || (count && !cues)) return false;
        for (std::size_t i = 0; i < count; ++i) {
            const auto& c = cues[i];
            if (c.at < 0 || c.at > now || c.round < 0 || c.id < 0) return false;
        }
        tick = now;
        if (encounter != round) {
            round = encounter;
            last = {};
            last.at = -1;
            active = false;
        }
        for (std::size_t i = 0; i < count; ++i) {
            const auto& c = cues[i];
            if (c.round != round || expired(c) || c.at < last.at) continue;
            if (c.at == last.at && (c.sight == last.sight ? c.id <= last.id : !c.sight))
                continue;
            last = c;
            active = true;
        }

        if (!active || expired(last)) {
            // Keep the winning timestamp and tie break across expiry.
            active = false;
            last.x = last.z = 0;
            out = {};
        } else {
            out.source = last;
            out.state = !last.sight ? Mode::investigate :
                        last.at == now ? Mode::track : Mode::search;
        }
        return true;
    }

private:
    Tick sight_ticks, noise_ticks;
    Tick round = -1, tick = -1;
    Observation last{};
    bool active = false;

    bool expired(const Observation& c) const {
        return tick - c.at >= (c.sight ? sight_ticks : noise_ticks);
    }
};

} // namespace realism_lab
