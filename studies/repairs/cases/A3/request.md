# Lantern Orchard · brush sparks

The brush works on static flowers. With drifting flowers I can swipe straight through one and get no spark. Sometimes a flower lights up behind the brush even though it never caught up. Please fix `game.mjs` while preserving the Brush API, scoring order and spark coordinates.

Each sample gives the poses at the end of the interval. Between consecutive down samples, the tip centre, each flower centre and each flower radius interpolate linearly in time. Count first contact of the two filled discs, including a tangent or endpoint. The tip has a 2 px radius. A held, motionless tip still counts. Emit a spark at the tip centre at the actual time of contact.

A new touch only tests its current pose at the sample time. A null tip ends the stroke with no sweep or sparks. The clock keeps advancing. On each stroke light up to two distinct flowers, earliest first. Keep those charges spent until lift. The same flower may light again on a new stroke. Internal state and collision method are up to you.

Within a sample, group contacts up to 0.000001 ms after the earliest remaining contact, inclusive. Award them by ascending numeric ID, keeping their actual timestamps. Repeat for later groups. Either classification is fine within 1e-10 ms of the cutoff. Each timestamp or coordinate allows an error of 2e-7 times the larger of 1 and its expected magnitude.

Report each sample immediately. Splitting a straight interval must preserve the spark sequence when each tie group stays together. Contact exactly at a split belongs in the sample ending there.
