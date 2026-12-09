import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDayTime, formatDuration, formatHours, formatTime } from "../dist/format.js";

test("formatDuration writes hours and minutes like the app", () => {
  assert.equal(formatDuration(30), "0h30");
  assert.equal(formatDuration(127), "2h07");
  assert.equal(formatDuration(600), "10h00");
});

test("formatHours uses the decimal mark of the language", () => {
  assert.equal(formatHours(2.5, "pt"), "2,5 h");
  assert.equal(formatHours(2.5, "en"), "2.5 h");
  assert.equal(formatHours(3, "pt"), "3 h");
});

test("formatTime follows a 24-hour setting", () => {
  assert.equal(
    formatTime(new Date(2026, 11, 9, 11, 42), { language: "pt", time_format: "24" }),
    "11:42",
  );
});

test("formatDayTime gives the day and then the time", () => {
  const text = formatDayTime(new Date(2026, 11, 9, 11, 42), { language: "pt", time_format: "24" });
  assert.match(text, /9/);
  assert.match(text, / · 11:42$/);
});
