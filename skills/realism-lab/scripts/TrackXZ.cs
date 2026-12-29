// One suspected target. Tick once per step with a list owned by the caller.
// All times and IDs are nonnegative, with one unique ID per observation.
// Coordinates are fixed point in a common unit such as millimetres.
using System;
using System.Collections.Generic;

namespace RealismLab
{
    public sealed class TrackXZ
    {
        public enum Mode { Idle, Track, Search, Investigate }

        public struct Observation
        {
            public long Round, At, Id;
            public bool Sight;
            public int X, Z;
        }

        public struct Decision
        {
            public Mode State;
            public Observation? Source;  // X and Z give the requested point
        }

        readonly long sightTicks, noiseTicks;
        long tick = -1, round = -1, lastTime = -1, lastId;
        bool lastSight, active;
        int x, z;

        public TrackXZ(long sightDuration, long noiseDuration)
        {
            if (sightDuration <= 0 || noiseDuration <= 0)
                throw new ArgumentOutOfRangeException("Expected positive durations");
            sightTicks = sightDuration;
            noiseTicks = noiseDuration;
        }

        public Decision Step(long now, long encounter, IList<Observation> cues)
        {
            if (now < 0 || now <= tick || encounter < 0 || encounter < round)
                throw new ArgumentOutOfRangeException("Advance time and never rewind a round");
            if (cues == null) throw new ArgumentNullException("cues");
            for (int i = 0; i < cues.Count; ++i)
            {
                var c = cues[i];
                if (c.At < 0 || c.At > now || c.Round < 0 || c.Id < 0)
                    throw new ArgumentException("Invalid report");
            }
            tick = now;
            if (encounter != round)
            {
                round = encounter;
                lastTime = -1;
                active = false;
                x = z = 0;
            }
            for (int i = 0; i < cues.Count; ++i)
            {
                var c = cues[i];
                if (c.Round != round || now - c.At >= (c.Sight ? sightTicks : noiseTicks))
                    continue;
                if (c.At < lastTime) continue;
                if (c.At == lastTime && (c.Sight == lastSight ? c.Id <= lastId : !c.Sight))
                    continue;
                lastTime = c.At;
                lastId = c.Id;
                lastSight = c.Sight;
                x = c.X;
                z = c.Z;
                active = true;
            }

            if (!active || now - lastTime >= (lastSight ? sightTicks : noiseTicks))
            {
                // Retain precedence only. An old packet must never resurrect a goal.
                x = z = 0;
                active = false;
                return new Decision { State = Mode.Idle };
            }
            return new Decision {
                State = !lastSight ? Mode.Investigate : now == lastTime ? Mode.Track : Mode.Search,
                Source = new Observation { Round = round, At = lastTime, Id = lastId,
                                           Sight = lastSight, X = x, Z = z }
            };
        }
    }
}
