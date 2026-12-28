#include "../../skills/realism-lab/scripts/strike_ledger.hpp"
#include <fstream>

using Ledger = realism_lab::StrikeLedger;
using Kind = Ledger::Kind;
using Events = std::vector<Ledger::Event>;
using Spans = std::vector<Ledger::Span>;

bool check() {
    Ledger l;
    Events result;
    const auto hi = std::int32_t(2147483647);
    Spans good{{Kind::body,hi,hi,0,hi,3,hi}};
    auto bad = good;
    bad.push_back({Kind::body,2,0,6,4,0,10});
    if (l.step(2,5,bad,result) || !result.empty()) return false;
    if (!l.step(0,4,good,result) || result.size()!=1 || result[0].at!=3) return false;
    if (l.step(3,5,good,result) || result.size()!=1) return false;
    if (!l.step(4,5,good,result) || !result.empty()) return false;
    good.push_back({Kind::wall,hi,0,5,7,0,hi});
    if (!l.step(5,hi,good,result) || result.size()!=1 || !l.stopped()) return false;
    if (l.step(hi,hi,good,result)) return false;
    Ledger fresh;
    return fresh.step(0,hi,good,result) && result.size()==2 && fresh.stopped();
}

int main(int argc,char** argv) {
    if (argc != 3 || !check()) return 1;
    std::ifstream in(argv[1]);
    std::ofstream out(argv[2]);
    int count;
    if (!(in >> count) || !out) return 2;
    std::vector<std::pair<int,int>> schedules(count);
    for(auto& s:schedules) in >> s.first >> s.second;
    int begin, end, cancel, n;
    while(in >> begin >> end >> cancel >> n) {
        Spans list;
        for (int i=0;i<n;i++) {
            int rank;
            Ledger::Span s{};
            if(!(in >> rank >> s.actor >> s.part >> s.enter >> s.leave >> s.from >> s.until)) return 3;
            s.kind=static_cast<Kind>(rank);
            list.push_back(s);
        }
        const int stop = std::min(end,cancel);
        for(const auto& [period,phase]:schedules) {
            for(int order=0;order<2;order++) {
                std::reverse(list.begin(),list.end());
                Ledger mode;
                Events result;
                int t=begin;
                for(int edge=phase?phase:period;t<stop&&!mode.stopped();edge+=period) {
                    if(edge<=t) continue;
                    int next=std::min(stop,edge);
                    if(!mode.step(t,next,list,result)) return 4;
                    for (const auto& e:result)
                        out << e.at << ' ' << int(e.kind) << ' ' << e.actor << ' ' << e.part << ' ';
                    t=next;
                }
                out << "-1\n";
            }
        }
    }
    return out.good()?0:5;
}
