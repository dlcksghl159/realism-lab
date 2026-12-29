# A path answered from the wrong place

Draw four things on a top view. Mark the point the actor was allowed to pursue, the start of the request, the pose when it returned and the first point the body actually followed. If the character turns back at each reply, compare the last two first.

## Separate the handoffs

- **Evidence.** Choose the destination from the actor's permitted information. On loss of sight, a live target reference can silently keep updating a goal. [Compare two hidden turns](actors.md#fork-a-recording).
- **Reachability.** Check the intended floor, actor radius, costs, slopes, door state and traversal links. A ray can cross a pit. A point projected onto the nearest polygon can land on the wrong floor. A partial path can have a valid last point while failing to reach the requested area.
- **Readiness.** Test one known connection after level load. Include the start, endpoint and a required detour. A map update alone may leave the region you expect unavailable. Use a finite timeout, then an explicit failure and a fallback. Repeatedly querying an actually disconnected room wastes work.
- **Ownership.** Establish a single writer of the final pose. Log desired speed, avoidance velocity, swept displacement, root motion and any correction separately. A good global path can still fail locally at a doorway.
- **Progress.** Record late separation over a fixed interval, time to first reach, longest stop while trying to move, motion away from the target, route calls and CPU time. For a companion, measure time inside the intended follow band. Closing to zero may be a failure.

## Receive from here

1. Invalidate the engagement immediately on reset, teleport, new owner, changed intent or incompatible navigation revision. Cancel steering and reject late results even if the new goal has the same coordinates. A timeout also needs a finite retry budget.
2. Within one continuing engagement, retain a still-valid route while a new question is pending. Coalesce small changes. If the target can move farther than the request threshold during delivery, discarding every reply that misses the latest point can prevent the first step forever.
3. Rejoin the route from the **current** pose. Use the engine's path corridor or prove a walkable connection. Check the swept footprint, support, traversable area, corridor boundary, link order and one-way rules. Reject shortcuts across hazards or a forbidden drop. On a blocked or partial result, stop or continue only a known safe prefix while selecting a fallback.
4. Test a moving target that never stops, a blocker added after submission, a retry while waiting, a switch between two similar goals, a narrow passage and two stacked floors. Try one-tick and longer delivery delays. When testing activation order, inject delay in your queue without pretending to measure the pathfinder.

### Godot queue example

[route_queue.gd](../scripts/route_queue.gd) uses metres and integer simulation ticks. Operate it on the simulation thread. Use one instance per actor. Keep the instance alive while any callbacks can arrive. A newly created instance could reuse an old ID.

- On interruption call `begin_context()` and clear steering. Discard the old caller's callbacks.
- Pass the returning ID and world route to `receive` with the current position and a callable that proves a legal shortcut. Without a callable it starts at the route origin, useful for reproducing the backward step. Choose an endpoint tolerance compatible with projection onto your mesh.
- Get the next point from `advance(position, radius)`. Supply zero motion for a null result unless an explicit alternative owns the pose. Stop arriving agents inside the intended radius. Sweep the actual body and check support. A waypoint radius bigger than the obstacle clearance can cut corners.
- While pursuing call `offer(goal, tick, timeout_steps, change_m)`. A positive result requests a path from this pose. Preserve that ID. The timeout is checked when offering a replacement. Handle a hard deadline or an interruption before processing replies if the design requires one. Cancel underlying work where supported.
- Measure pending counts, applied and discarded results, duration and stop time. Reduce needless work after arrival. The helper does not make a ray into a walkability test or impose a retry policy.

## Engine checks

- **Godot.** Check [ray query timing](https://docs.godotengine.org/en/stable/tutorials/physics/ray-casting.html), [map synchronization](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_using_navigationservers.html), [path queries](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_using_navigationpaths.html) and [navigation versus avoidance](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_using_navigationagents.html).
- **Unreal.** Review [perception memory and automatic success radius](https://dev.epicgames.com/documentation/en-us/unreal-engine/ai-perception-in-unreal-engine). [Move to Actor](https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/AI/Navigation/MovetoActor) tracks an entity. For a lost contact, consider a [location request](https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/AI/Navigation/MovetoLocation) at the last measured point. Inspect perception, blackboard and movement together in the [AI debugger](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/ai-debugging-in-unreal-engine).
- **Unity.** Verify the [ray origin and mask](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Physics.Raycast.html). [SetDestination](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AI.NavMeshAgent.SetDestination.html) can leave a request pending. Inspect complete, partial and invalid paths. [ResetPath](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AI.NavMeshAgent.ResetPath.html) during an off-mesh traversal can immediately finish that link.
- **Other engines.** [Recast path corridors](https://recastnav.com/classdtPathCorridor.html) show how to maintain a local route through motion. [Flow fields](https://www.redblobgames.com/pathfinding/tower-defense/) are useful when many actors share a destination.
