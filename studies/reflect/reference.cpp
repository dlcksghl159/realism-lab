// Evaluate a batch of local directions using the authors' RGB reader.
// Build instructions, upstream commit and license are in the study README.
#include <cmath>
#include <exception>
#include <iomanip>
#include <iostream>
#include <limits>
#include <stdexcept>
#include <tuple>

#define POWITACQ_IMPLEMENTATION 1
#define POWITACQ_CLIP_RGB 0
#include "powitacq_rgb.h"

int main(int argc, char** argv) {
    if (argc != 2) {
        std::cerr << "Expected one RGB BSDF input path\n";
        return 2;
    }
    try {
        using namespace powitacq_rgb;
        const BRDF material(argv[1]);
        std::cout << std::setprecision(std::numeric_limits<float>::max_digits10);
        std::cin.tie(nullptr);
        Vector3f v, l;
        while (std::cin >> v[0]) {
            if (!(std::cin >> v[1] >> v[2] >> l[0] >> l[1] >> l[2]))
                throw std::runtime_error("Expected a view and light per sample");
            const auto rgb = material.eval(v, l);
            for (int i = 0; i < 3; ++i) {
                if (!std::isfinite(rgb[i]))
                    throw std::runtime_error("Nonfinite sample");
                std::cout << (i ? " " : "") << rgb[i];
            }
            std::cout << '\n';
        }
        if (!std::cin.eof())
            throw std::runtime_error("Malformed input");
    } catch (const std::exception &error) {
        std::cerr << error.what() << '\n';
        return 1;
    }
    return 0;
}
