import assert from "node:assert/strict";
import test from "node:test";
import { apiRequest } from "../src/api.js";

test("API requests use the saved interface language", async () => {
  const originalStorage = globalThis.localStorage;
  const originalFetch = globalThis.fetch;
  globalThis.localStorage = { getItem: () => "ru" };
  globalThis.fetch = async (_url, options) => {
    assert.equal(new Headers(options.headers).get("Accept-Language"), "ru");
    return new Response("[]", {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  try {
    assert.deepEqual(await apiRequest("/places"), []);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = originalStorage;
  }
});
