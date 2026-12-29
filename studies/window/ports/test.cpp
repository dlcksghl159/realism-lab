#include "visible_id.hpp"
#include <cstdio>
#include <cstdlib>
#include <cstdint>

int main() {
    char row[32768];
    std::int32_t ids[1024];
    auto* f = std::fopen("cases.txt", "r");
    if (!f) return 2;
    int n = 0;
    while (std::fgets(row, sizeof(row), f)) {
        char* p = row;
        std::int64_t args[10];
        for (auto& a : args) a = std::strtoll(p, &p, 10);
        int count = 0;
        while (*p == ' ' && count < 1024)
            ids[count++] = static_cast<std::int32_t>(std::strtol(p, &p, 10));
        const auto answer = realism_lab::visible_id::pick(ids, count, args[1], args[2], args[3],
            args[4], args[5], args[6], args[7], args[8], args[9]);
        if (answer != args[0]) {
            std::fprintf(stderr, "C++ mismatch at %d\n", n);
            return 1;
        }
        ++n;
    }
    std::fclose(f);
    std::printf("C++17 passed %d\n", n);
}
