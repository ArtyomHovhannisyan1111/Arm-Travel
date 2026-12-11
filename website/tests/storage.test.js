import assert from "node:assert/strict";
import test from "node:test";
import { readStorage, writeStorage } from "../src/storage.js";

test("user data storage emits changes for account synchronization", () => {
  const originalStorage = globalThis.localStorage;
  const originalWindow = globalThis.window;
  const values = new Map();
  const events = [];
  globalThis.localStorage = {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, value),
  };
  globalThis.window = {
    dispatchEvent: (event) => events.push(event),
  };

  try {
    const trips = [{ id: "trip-1" }];
    writeStorage("armtravel-trips", trips);

    assert.deepEqual(readStorage("armtravel-trips", []), trips);
    assert.equal(events.length, 1);
    assert.equal(events[0].type, "armtravel-user-data-change");
    assert.deepEqual(events[0].detail, { key: "armtravel-trips", value: trips });
  } finally {
    if (originalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = originalStorage;
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});
