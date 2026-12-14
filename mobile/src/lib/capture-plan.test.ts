import assert from "node:assert/strict";
import { test } from "node:test";
import { baseName, plannedDoors, removeRoom, uniqueName, type CapturedRoom } from "./capture-plan.ts";

const room = (key: string, from: string | null): CapturedRoom => ({ key, name: key, uri: `file:///${key}.jpg`, type: "image/jpeg", from });

test("uniqueName numbers repeats, case-insensitively", () => {
  assert.equal(uniqueName("Sala", []), "Sala");
  assert.equal(uniqueName("Bedroom", ["Sala", "bedroom"]), "Bedroom 2");
  assert.equal(uniqueName("Bedroom", ["Bedroom", "Bedroom 2"]), "Bedroom 3");
  assert.equal(uniqueName("  ", []), "Room");
});

test("each walked-in link makes a door each way; the first room has none", () => {
  const doors = plannedDoors([room("a", null), room("b", "a"), room("c", "a")]);
  assert.deepEqual(
    doors.map((d) => d.id),
    ["a>b", "b>a", "a>c", "c>a"],
  );
  assert.equal(doors.find((d) => d.id === "b>a")!.yaw, Math.PI);
});

test("doors leaving the same room point different ways", () => {
  const doors = plannedDoors([room("a", null), room("b", "a"), room("c", "a"), room("d", "b")]);
  const fromA = doors.filter((d) => d.from === "a").map((d) => d.yaw);
  assert.equal(new Set(fromA).size, fromA.length);
  assert.equal(doors.find((d) => d.id === "b>d")!.yaw, 0);
});

test("links to a room no longer in the session are ignored", () => {
  assert.deepEqual(plannedDoors([room("b", "gone")]), []);
});

test("removing a room keeps the chain connected", () => {
  const left = removeRoom([room("a", null), room("b", "a"), room("c", "b")], "b");
  assert.deepEqual(
    left.map((r) => [r.key, r.from]),
    [
      ["a", null],
      ["c", "a"],
    ],
  );
});

test("baseName drops the spot number so the next spot continues it", () => {
  assert.equal(baseName("Sala 3"), "Sala");
  assert.equal(baseName("Master bedroom"), "Master bedroom");
  assert.equal(uniqueName(baseName("Sala 2"), ["Sala", "Sala 2"]), "Sala 3");
});
