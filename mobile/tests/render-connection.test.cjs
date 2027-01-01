const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const vercel = require("../vercel.json");
const render = "https://zeevn.onrender.com";
const publicBase = "https://www.zeevan.shop/aws";
const source = fs.readFileSync(path.join(__dirname, "../src/services/apiEndpointBalancer.js"), "utf8")
  .replace(/^import .*$/gm, "")
  .replace(/export (async )?function /g, "$1function ");

function client(base = publicBase, fallback = render) {
  const requests = [];
  const api = vm.createContext({
    getApiBaseUrl: () => base,
    process: { env: { EXPO_PUBLIC_API_URL_FALLBACK: fallback } },
    URL, AbortController, setTimeout, clearTimeout,
    fetch: async (url) => {
      requests.push(url);
      return { ok: url.startsWith(render), status: url.startsWith(render) ? 200 : 502 };
    },
  });
  vm.runInContext(source, api);
  return { ...api, requests };
}

test("all public shop API rewrites, including Socket.IO, point at the Zeevan Render service", () => {
  const api = vercel.rewrites.filter((rule) => rule.source.startsWith("/aws"));
  assert.equal(api.length, 6);
  for (const {source, destination} of api) {
    assert.equal(new URL(destination).origin, render);
    assert.equal(destination.replace(/\/$/, ""), render + source.slice(4).replace(/\/$/, ""));
    assert.ok(vercel.rewrites.indexOf(api.find(x => x.source === source)) <
      vercel.rewrites.findIndex(rule => rule.source === "/(.*)"));
  }
  assert.ok(vercel.buildCommand.includes("EXPO_PUBLIC_API_URL_FALLBACK=" + render + " "));
});

test("catalog reads can fall back to Render after a proxy failure", async () => {
  const c = client();
  assert.equal((await c.fetchBalanced("/products")).status, 200);
  assert.deepEqual(c.requests, [publicBase + "/products", render + "/products"]);
});

test("failed order and payment requests are never replayed on the second address", async () => {
  for (const method of ["POST", "PATCH", "PUT", "DELETE"]) {
    const c = client();
    await assert.rejects(c.fetchBalanced("/orders", { method }), /502/);
    assert.deepEqual(c.requests, [publicBase + "/orders"]);
  }
});

test("local development and insecure fallback addresses stay isolated", () => {
  const local = "http://127.0.0.1:5001";
  assert.deepEqual([...client(local).getApiEndpointCandidates()], [local]);
  assert.deepEqual([...client(publicBase, "http://example.org").getApiEndpointCandidates()], [publicBase]);
});
