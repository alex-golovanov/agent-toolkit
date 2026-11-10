import assert from "node:assert/strict";
import test from "node:test";
import { mountStyle } from "../src/mount.js";

function documentFixture() {
  const nodes = new Set();
  return {
    nodes,
    head: { append: (node) => nodes.add(node) },
    createElement(tag) {
      assert.equal(tag, "style");
      const node = { dataset: {}, remove: () => nodes.delete(node) };
      return node;
    },
  };
}

test("mount owns one stylesheet and disposal preserves unrelated styles", () => {
  const doc = documentFixture();
  const unrelated = {};
  doc.nodes.add(unrelated);
  const controller = new AbortController();
  const dispose = mountStyle(doc, controller.signal);
  assert.equal(doc.nodes.size, 2);
  const owned = [...doc.nodes].find((node) => node !== unrelated);
  assert.equal(owned.dataset.squareTabClose, "");
  assert.ok(owned.textContent.length > 0);
  dispose();
  dispose();
  controller.abort();
  assert.deepEqual([...doc.nodes], [unrelated]);
});

test("aborting removes styles and a later mount starts clean", () => {
  const doc = documentFixture();
  const first = new AbortController();
  mountStyle(doc, first.signal);
  first.abort();
  assert.equal(doc.nodes.size, 0);
  const second = new AbortController();
  const dispose = mountStyle(doc, second.signal);
  assert.equal(doc.nodes.size, 1);
  dispose();
  assert.equal(doc.nodes.size, 0);
});

test("an aborted generation never adds a stylesheet", () => {
  const doc = documentFixture();
  const controller = new AbortController();
  controller.abort();
  mountStyle(doc, controller.signal)();
  assert.equal(doc.nodes.size, 0);
});
