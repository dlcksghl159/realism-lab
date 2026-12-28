using System;
using System.Collections.Generic;

namespace RealismLab
{
    // Construct one instance per strike. Use one nonnegative integer clock.
    // Each interval is [start, end). Pass actual occupied and eligible ranges.
    public sealed class StrikeLedger
    {
        public enum Kind { Wall, Parry, Body }

        public struct Span
        {
            public Kind Type;
            public int Actor, Part, Enter, Leave, From, Until;

            public Span(Kind type, int actor, int part, int enter, int leave, int from, int until)
            {
                Type = type; Actor = actor; Part = part;
                Enter = enter; Leave = leave; From = from; Until = until;
            }
        }

        public struct Event
        {
            public int At, Actor, Part;
            public Kind Type;
        }

        private int next;
        private readonly HashSet<int> spent = new HashSet<int>();
        private readonly List<Event> queue = new List<Event>();
        private static readonly Comparison<Event> Order = Compare;
        public bool Stopped { get; private set; }

        private static int Compare(Event a, Event b)
        {
            int t = a.At.CompareTo(b.At);
            if (t != 0) return t;
            t = ((int)a.Type).CompareTo((int)b.Type);
            if (t != 0) return t;
            t = a.Actor.CompareTo(b.Actor);
            return t != 0 ? t : a.Part.CompareTo(b.Part);
        }

        // Clip to the active span and cancellation first. Returns false on invalid
        // input or a closed ledger without changing the ledger or the output.
        public bool Step(int start, int end, IList<Span> spans, List<Event> events)
        {
            if (Stopped || start < next || start > end || spans == null || events == null)
                return false;
            queue.Clear();
            for (int i = 0; i < spans.Count; ++i)
            {
                Span s = spans[i];
                if (s.Actor < 0 || s.Part < 0 || (int)s.Type < 0 || (int)s.Type > (int)Kind.Body ||
                    s.Enter < 0 || s.From < 0 || s.Enter > s.Leave || s.From > s.Until)
                    return false;
                int t = Math.Max(start, Math.Max(s.Enter, s.From));
                if (t < Math.Min(end, Math.Min(s.Leave, s.Until)))
                    queue.Add(new Event { At = t, Type = s.Type, Actor = s.Actor, Part = s.Part });
            }
            queue.Sort(Order);
            events.Clear();
            for (int i = 0; i < queue.Count; ++i)
            {
                Event item = queue[i];
                if (item.Type != Kind.Wall && !spent.Add(item.Actor))
                    continue;
                events.Add(item);
                if (item.Type == Kind.Body) continue;
                Stopped = true;
                break;
            }
            next = end;
            return true;
        }
    }
}
