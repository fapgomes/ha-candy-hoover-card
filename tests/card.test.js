import { test } from "node:test";
import assert from "node:assert/strict";

// Node has no DOM: just enough of one for the module to register itself.
const registry = new Map();
// A shadow root that records what the card puts in it and which listeners it adds.
class FakeRoot {
  content = { innerHTML: "" };
  listeners = {};
  activeElement = null;
  innerHTML = "";
  getElementById() {
    return this.content;
  }
  addEventListener(type, listener) {
    this.listeners[type] = listener;
  }
}
globalThis.HTMLElement = class {
  attachShadow() {
    this.shadowRoot = new FakeRoot();
    return this.shadowRoot;
  }
};
globalThis.customElements = {
  define: (name, constructor) => registry.set(name, constructor),
  get: (name) => registry.get(name),
};
globalThis.window = globalThis;
globalThis.document = { documentElement: { lang: "pt" } };

const { CARD_VERSION } = await import("../dist/ha-candy-hoover-card.js");
const { makeHass, washingMachine } = await import("./fake-hass.js");
const Card = customElements.get("candy-hoover-card");

test("the card registers its element and its entry in the card picker", () => {
  assert.ok(Card);
  assert.equal(CARD_VERSION, "0.1.0");
  const entry = window.customCards.find((card) => card.type === "candy-hoover-card");
  assert.ok(entry);
  assert.equal(entry.documentationURL, "https://github.com/fapgomes/ha-candy-hoover-card");
});

test("the settings form picks a candy_hoover device and a layout", () => {
  const form = Card.getConfigForm();
  const device = form.schema.find((field) => field.name === "device_id");
  assert.equal(device.selector.device.filter.integration, "candy_hoover");
  const layout = form.schema.find((field) => field.name === "layout");
  assert.deepEqual(layout.selector.select.options.map((option) => option.value), ["list", "compact"]);
  assert.equal(form.computeLabel({ name: "layout" }), "Arrumação");
  assert.deepEqual(layout.selector.select.options.map((option) => option.label), ["Lista", "Compacto"]);
});

test("an unknown layout is refused", () => {
  assert.throws(() => new Card().setConfig({ layout: "grid" }));
});

test("a new card needs no settings when there is one machine", () => {
  assert.deepEqual(Card.getStubConfig(), {});
});

test("the card does not redraw under an open list, and catches up when it closes", async () => {
  const card = new Card();
  card.setConfig({});
  card.hass = makeHass({ ...washingMachine(), language: "pt" });
  const root = card.shadowRoot;
  assert.match(root.content.innerHTML, /30 °C/);
  root.activeElement = { tagName: "SELECT" };
  card.hass = makeHass({ ...washingMachine({ set: { temperature: { state: "40" } } }), language: "pt" });
  assert.match(root.content.innerHTML, /30 °C/);
  root.activeElement = null;
  root.listeners.focusout({});
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.match(root.content.innerHTML, /40 °C/);
});
