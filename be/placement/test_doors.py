"""python placement/test_doors.py"""
import numpy as np
from doors import pick_pairs

line = np.array([[0, 0], [1, 0], [2, 0], [3, 0]], float)
everyone = np.full((4, 4), 100)
# A hallway links each point to the next one, not past it.
assert pick_pairs(line, everyone) == {(0, 1), (1, 2), (2, 3)}

# Neighbours through a wall (nothing seen in common) are not linked when there is a way round.
square = np.array([[0, 0], [0, 1], [1, 1], [1, 0]], float)
wall = everyone.copy()
wall[0, 3] = wall[3, 0] = 0
wall[0, 2] = wall[2, 0] = wall[1, 3] = wall[3, 1] = 0
assert pick_pairs(square, wall) == {(0, 1), (1, 2), (2, 3)}

# A point that shares too little with the others still gets one arrow, so nothing is unreachable.
alone = everyone.copy()
alone[3, :] = alone[:, 3] = 0
assert pick_pairs(line, alone) == {(0, 1), (1, 2), (2, 3)}
print("ok")
