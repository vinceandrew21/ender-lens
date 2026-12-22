"""Which points get an arrow to each other, given where the camera stood. Pure numpy, tested in test_doors.py."""
import numpy as np

MIN_SHARED = 8  # features seen from both points; fewer usually means a wall between them
MIN_ANGLE = np.radians(35)  # arrows closer together than this overlap on a phone
MAX_DOORS = 5


def pick_pairs(xy: np.ndarray, shared: np.ndarray) -> set[tuple[int, int]]:
    """Nearest points that can see each other, one per direction, plus whatever is needed so no point is cut off."""
    n = len(xy)
    dist = np.linalg.norm(xy[:, None] - xy[None], axis=2)
    pairs = set()

    # Spanning tree, preferring pairs with a line of sight; every point can be walked to.
    cost = dist + np.where(shared >= MIN_SHARED, 0, 1000 * (dist.max() + 1))
    joined = {0}
    while len(joined) < n:
        i, j = min(((i, j) for i in joined for j in range(n) if j not in joined), key=lambda p: cost[p])
        pairs.add((min(i, j), max(i, j)))
        joined.add(j)

    for i in range(n):
        taken = [j if a == i else a for a, j in pairs if i in (a, j)]
        for j in np.argsort(dist[i]):
            if j == i or j in taken or shared[i, j] < MIN_SHARED or len(taken) >= MAX_DOORS:
                continue
            u = xy[j] - xy[i]
            if all(_angle(u, xy[k] - xy[i]) >= MIN_ANGLE for k in taken):
                taken.append(int(j))
                pairs.add((min(i, int(j)), max(i, int(j))))
    return pairs


def _angle(u: np.ndarray, v: np.ndarray) -> float:
    return abs(np.arctan2(u[0] * v[1] - u[1] * v[0], u @ v))
