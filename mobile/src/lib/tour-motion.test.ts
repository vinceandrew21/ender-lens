import assert from "node:assert/strict";
import { test } from "node:test";
// Lives in web/, shared through the viewer bundle; tested here because web has no test runner.
import { nextStop } from "../../../web/lib/tour-motion.ts";

const point = (id: string, ...to: string[]) => ({ id, links: to.map((nodeId) => ({ nodeId })) });
const walk = (points: ReturnType<typeof point>[], start: string) => {
  const seen = new Set([start]);
  const path = [start];
  for (let next; (next = nextStop(points, path.at(-1)!, seen)); ) {
    path.push(next);
    seen.add(next);
  }
  return path.join("");
};

test("Play visits every point, walking back through linked points instead of jumping", () => {
  // c is a dead end off b; d can only be reached from a.
  assert.equal(walk([point("a", "b", "d"), point("b", "a", "c"), point("c", "b"), point("d", "a")], "a"), "abcbad");
});

test("Play leaves out points nothing leads to, and copes with links to missing points", () => {
  assert.equal(walk([point("a", "b", "gone"), point("b", "a"), point("lost")], "a"), "ab");
  assert.equal(nextStop([point("a")], "a", new Set(["a"])), null);
});
