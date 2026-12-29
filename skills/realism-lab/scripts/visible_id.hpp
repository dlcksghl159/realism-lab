#pragma once
#include <cstdint>
#include <cstddef>
#include <limits>

// Resolved top-left IDs. Pitch and count are in int32 samples, not bytes.
// 0 is empty, negative blocks, positive is an item. Treat negative outputs
// as no action, including a delayed read for a different request token.
namespace realism_lab {
namespace visible_id {
constexpr int blocked = -1;
constexpr int ambiguous = -2;
constexpr int unavailable = -3;

inline std::int32_t pick(const std::int32_t* ids, std::size_t count,
        int width, int height, int pitch, int x, int y,
        int reach, int lead, std::int64_t pass, std::int64_t request) {
    if (!ids || pass < 0 || pass != request ||
        width <= 0 || height <= 0 || pitch < width ||
        count / static_cast<std::size_t>(pitch) < static_cast<std::size_t>(height) ||
        x < 0 || y < 0 || x >= width || y >= height ||
        reach < 0 || lead < 0 || reach > 64 || lead > 64)
        return unavailable;
    const auto read = [=](int u, int v) {
        const auto k = ids[static_cast<std::size_t>(v) * pitch + u];
        return k < 0 ? blocked : k;
    };
    const auto direct = read(x, y);
    if (direct != 0 || !reach) return direct;

    constexpr auto far_value = (std::numeric_limits<int>::max)();
    const int pad = reach + lead;
    std::int32_t key = 0;
    int a = far_value, b = far_value;
    const int right = width - 1 - x < pad ? width - 1 : x + pad;
    const int bottom = height - 1 - y < pad ? height - 1 : y + pad;
    for (int j = y < pad ? 0 : y - pad; j <= bottom; ++j) {
        for (int i = x < pad ? 0 : x - pad; i <= right; ++i) {
            const auto k = read(i, j);
            if (!k) continue;
            const int d = (x - i) * (x - i) + (y - j) * (y - j);
            if (d < a) {
                if (key != k) b = a;
                a = d;
                key = k;
            } else if (key != k && d < b) b = d;
        }
    }
    if (a > reach * reach) return 0;
    if (b == far_value) return key;
    const std::int64_t delta = b - a - lead * lead;
    return delta > 0 && delta * delta > 4LL * a * lead * lead ? key : ambiguous;
}
} // namespace visible_id
} // namespace realism_lab
