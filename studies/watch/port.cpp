#include <cstdio>
#include <vector>
#include "track_xz.hpp"
using Track = realism_lab::TrackXZ;

int main(int argc, char** argv) {
    if (argc != 3) return 2;
    auto* input = std::fopen(argv[1], "r");
    auto* output = std::fopen(argv[2], "w");
    if (!input || !output) return 3;
    int sight, noise, tick, round, count;
    Track track(1,1);
    for (;;) {
        int ok = std::fscanf(input,"%d%d%d%d%d",&sight,&noise,&tick,&round,&count);
        if (ok == EOF) break;
        if (ok != 5 || count < 0 || count > 512) return 4;
        if (sight != 0) track = Track(sight,noise);
        std::vector<Track::Observation> packets;
        for(int i = 0; i < count; ++i) {
            int r,t,id,s,x,z;
            if (std::fscanf(input,"%d%d%d%d%d%d",&r,&t,&id,&s,&x,&z) != 6) return 5;
            packets.push_back({r,t,id,s!=0,x,z});
        }
        Track::Decision out;
        if (!track.step(tick,round,packets.data(),packets.size(),out)) return 6;
        const auto& c=out.source;
        std::fprintf(output,"%d %d %d %d %d %d %d\n",int(out.state),int(c.round),int(c.at),
                     int(c.id),int(c.sight),int(c.x),int(c.z));
    }
    std::fclose(input);
    return std::fclose(output) != 0;
}
