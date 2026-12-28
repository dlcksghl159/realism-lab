# What happens after the stop?

A training touch scores on contact. When the actors start moving again, the attacker's hand should give way. Playing the entire thrust through the opponent made steel pass through the coat, even with a very close first contact.

We held the [damage rule](armour.md) constant. We changed the **remaining animation** after a scored hit. Keep the action clock, root movement and recovery deadline. Start from the contact pose, move the grip away along the contact normal, draw the arm back toward the earlier pose and blend to the original recovery. A second version adds 32 mm of local withdrawal only on the thrust's first recovery key.

## Count after the actors move again

We sampled each of the first 40 advancing action ticks after contact, excluding every frozen pose. A tick counts if the rendered blade mesh intersects a scoring surface. Here one tick is 1/120 s of game time. The table counts **ticks with intersection**, including repeated ticks from the same contact.

| Input set | Contacts | Continue through | Withdraw | Extra withdrawal on thrust |
| --- | ---: | ---: | ---: | ---: |
| Demonstration plus passive defeat | 6 | 44 | 0 | 0 |
| Scheduled replies to the first parry | 50 | 383 | 7 | 0 |
| Mixed cases | 96 | 272 | 4 | 4 |
| Additional mixed cases | 144 | 441 | 1 | 1 |

Each scheduled reply uses one delay from 1 to 50 ticks after the parry. Twenty-seven are thrusts and the rest are ordinary cuts. The seven remaining intersections belonged to late thrusts at offsets 21–27. The added withdrawal removed them. In the two authored routes, peak hand travel per tick increased from 62.145 to 67.905 mm between the two withdrawal versions. We kept the extra motion for the thrust.

The 144 additional routes included only **one** counter. They help check other attacks, with limited evidence about the revised thrust. The four mixed failures across both sets were incoming side cuts or overheads. One contained two separated intersecting ticks. All tested first events and subsequent root, action and age sequences matched. Neither arm nor leg targets exceeded 1 mm of reach error. The largest adjacent knee motion still approached 80 mm. Inspect fast movement in motion.

These tests do not bound penetration depth, intersections between sampled ticks or motion of non-scoring sleeves. A weapon meant to pass through its target needs a different test. For a heavy blocked swing, include the defender's reaction and check the next input opportunity.

[Plan](withdraw-plan.md) · [Source](retraction.mjs) · [All 888 rows](withdraw.csv)

Run `node studies/court/retraction.mjs` after `npm ci`. The additional cases start from mixed inputs at seeds 87001–87144. Controller generation is independent of the opponent. The event test alternates side cut and overhead as the opening move. Every tape reached a qualifying hit.
