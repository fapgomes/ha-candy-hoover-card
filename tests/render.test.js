import { test } from "node:test";
import assert from "node:assert/strict";
import { findRoles } from "../dist/entities.js";
import { escapeHtml, renderCard } from "../dist/render.js";
import { machineView, startSettings } from "../dist/view.js";
import { NO_TANKS, makeHass, washingMachine } from "./fake-hass.js";

const NOW = new Date(2026, 11, 9, 11, 12);
const DESCRIPTION = "Ciclo curto para pouca roupa.";

function html(options = {}, card = {}) {
  const hass = makeHass({ ...washingMachine(options), language: "pt", translations: { rapid_30: DESCRIPTION } });
  const roles = findRoles(hass, "machine1");
  return renderCard({
    view: machineView(hass, roles, NOW),
    settings: startSettings(hass, roles),
    layout: "list",
    language: "pt",
    locale: hass.locale,
    title: "Máquina",
    expanded: null,
    message: null,
    now: NOW,
    ...card,
  });
}

const running = {
  state: { state: "running" },
  phase: { state: "rinse" },
  remaining: { state: "30", attributes: { total_minutes: 60 } },
  pause: { state: "unknown" },
};

test("the list layout shows the whole start screen", () => {
  const out = html();
  assert.match(out, /Programa/);
  assert.match(out, /<select data-action="select" data-entity="select.maquina_programa"/);
  assert.match(out, /<option value="Rápido 30 min" selected>Rápido 30 min<\/option>/);
  assert.match(out, /<option value="Total Care">Total Care<\/option>/);
  assert.match(out, /30 °C/);
  assert.match(out, /1000 rpm/);
  assert.match(out, /Sem atraso/);
  assert.match(out, /até 2,5 kg/);
  assert.match(out, new RegExp(DESCRIPTION));
  assert.match(out, /0h30/);
  assert.match(out, /termina às 11:42/);
  assert.match(out, /data-action="start"/);
});

test("special values are written out, and missing parts are left out", () => {
  const out = html({ set: { temperature: { state: "0" } }, omit: NO_TANKS });
  assert.match(out, /Frio/);
  assert.doesNotMatch(out, /Nível de sujidade/);
  assert.doesNotMatch(out, /Auto dosagem/);
});

test("the compact layout has a button per program and opens one value at a time", () => {
  const closed = html({}, { layout: "compact" });
  assert.equal(closed.match(/data-action="option" data-entity="select.maquina_programa"/g).length, 3);
  assert.doesNotMatch(closed, /data-setting="temperature" data-dir="1"/);
  const open = html({}, { layout: "compact", expanded: "temperature" });
  assert.match(open, /data-action="step" data-setting="temperature" data-dir="1"/);
});

test("a running program shows the bar only when its length is known", () => {
  const out = html({ set: running });
  assert.match(out, /class="progress"/);
  assert.match(out, /0h30/);
  assert.match(out, /termina às 11:42/);
  const noTotal = html({ set: { ...running, remaining: { state: "30", attributes: { total_minutes: null } } } });
  assert.doesNotMatch(noTotal, /class="progress"/);
});

test("finished offers Keep Fresh disabled until the integration can turn it on", () => {
  const out = html({ set: { state: { state: "finished" } } });
  assert.match(out, /<button data-action="press" data-entity="" disabled>[^<]*Ativar Keep Fresh/);
  assert.match(out, /O Home Assistant ainda não consegue ativar o Keep Fresh\./);
});

test("with remote control off every control is disabled and the card says why", () => {
  const out = html({ set: { remoteControl: { state: "off" } } });
  for (const control of out.match(/<(button|select)[^>]*data-action="(press|start|step|select|toggle)"[^>]*>/g)) {
    assert.match(control, / disabled/, control);
  }
  assert.match(out, /O controlo remoto está desligado/);
});

test("an empty tank warning is shown", () => {
  const out = html({ set: { detergentEmpty: { state: "on" }, softenerEmpty: { state: "on" } } });
  assert.match(out, /Os depósitos de detergente e de amaciador estão vazios/);
});

test("program names are text, never markup", () => {
  const name = '<b>Quente & "forte"</b>';
  const out = html({ set: { program: { state: name, attributes: { options: [name] } } } });
  assert.match(out, /&lt;b&gt;Quente &amp; &quot;forte&quot;&lt;\/b&gt;/);
  assert.doesNotMatch(out, /<b>/);
  assert.equal(escapeHtml("<a href='x'>"), "&lt;a href=&#39;x&#39;&gt;");
});

test("an unavailable machine only says it is off", () => {
  const out = html({ set: { state: { state: "unavailable" } } });
  assert.match(out, /A máquina sai da rede quando é desligada/);
  assert.doesNotMatch(out, /data-action/);
});

test("a failed command is reported", () => {
  assert.match(html({}, { message: "not answering" }), /O comando falhou: not answering/);
});

test("with no program chosen the list shows an empty choice, not the first program", () => {
  const out = html({ set: { program: { state: "unknown" } } });
  assert.match(out, /<option value="" disabled selected hidden><\/option>/);
  assert.doesNotMatch(out, /<option value="[^"]+" selected>/);
});
