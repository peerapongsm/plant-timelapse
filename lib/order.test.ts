import { describe, it, expect } from "vitest";
import { sortByLastModified, moveItem, removeItem, applyPhotoCap } from "./order";

interface Item {
  id: string;
  lastModified: number;
}

describe("sortByLastModified", () => {
  it("sorts ascending by lastModified (oldest first)", () => {
    const items: Item[] = [
      { id: "c", lastModified: 300 },
      { id: "a", lastModified: 100 },
      { id: "b", lastModified: 200 },
    ];
    const sorted = sortByLastModified(items);
    expect(sorted.map((i) => i.id)).toEqual(["a", "b", "c"]);
  });

  it("is stable for equal timestamps, preserving original order", () => {
    const items: Item[] = [
      { id: "a", lastModified: 100 },
      { id: "b", lastModified: 100 },
      { id: "c", lastModified: 100 },
    ];
    const sorted = sortByLastModified(items);
    expect(sorted.map((i) => i.id)).toEqual(["a", "b", "c"]);
  });

  it("does not mutate the input array", () => {
    const items: Item[] = [
      { id: "b", lastModified: 200 },
      { id: "a", lastModified: 100 },
    ];
    const original = [...items];
    sortByLastModified(items);
    expect(items).toEqual(original);
  });
});

describe("moveItem", () => {
  it("moves an item forward", () => {
    const items = ["a", "b", "c", "d"];
    expect(moveItem(items, 0, 2)).toEqual(["b", "c", "a", "d"]);
  });

  it("moves an item backward", () => {
    const items = ["a", "b", "c", "d"];
    expect(moveItem(items, 3, 1)).toEqual(["a", "d", "b", "c"]);
  });

  it("no-ops when from equals to", () => {
    const items = ["a", "b", "c"];
    expect(moveItem(items, 1, 1)).toEqual(["a", "b", "c"]);
  });

  it("does not mutate the input array", () => {
    const items = ["a", "b", "c"];
    const original = [...items];
    moveItem(items, 0, 2);
    expect(items).toEqual(original);
  });

  it("no-ops on out-of-range indices", () => {
    const items = ["a", "b", "c"];
    expect(moveItem(items, -1, 1)).toEqual(["a", "b", "c"]);
    expect(moveItem(items, 1, 5)).toEqual(["a", "b", "c"]);
  });
});

describe("removeItem", () => {
  it("removes the item at the given index", () => {
    const items = ["a", "b", "c"];
    expect(removeItem(items, 1)).toEqual(["a", "c"]);
  });

  it("does not mutate the input array", () => {
    const items = ["a", "b", "c"];
    const original = [...items];
    removeItem(items, 1);
    expect(items).toEqual(original);
  });

  it("no-ops on out-of-range index", () => {
    const items = ["a", "b", "c"];
    expect(removeItem(items, 5)).toEqual(["a", "b", "c"]);
    expect(removeItem(items, -1)).toEqual(["a", "b", "c"]);
  });
});

describe("applyPhotoCap", () => {
  it("keeps all items when under the cap", () => {
    const items = [1, 2, 3];
    const result = applyPhotoCap(items, 200);
    expect(result.items).toEqual([1, 2, 3]);
    expect(result.droppedCount).toBe(0);
  });

  it("truncates to the cap and reports how many were dropped", () => {
    const items = Array.from({ length: 205 }, (_, i) => i);
    const result = applyPhotoCap(items, 200);
    expect(result.items.length).toBe(200);
    expect(result.items).toEqual(items.slice(0, 200));
    expect(result.droppedCount).toBe(5);
  });

  it("defaults the cap to 200", () => {
    const items = Array.from({ length: 201 }, (_, i) => i);
    const result = applyPhotoCap(items);
    expect(result.items.length).toBe(200);
    expect(result.droppedCount).toBe(1);
  });
});
