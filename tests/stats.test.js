import { test } from "node:test";
import assert from "node:assert/strict";
import { washStatistics } from "../dist/stats.js";

const wash = (result, minutes, programName, temperature, appRecipe = false) => ({ result, minutes, programName, temperature, appRecipe, spinSpeed: null });

test("the washes are counted by how they ended, and timed by the finished ones", () => {
  const stats = washStatistics([
    wash("running", 20, "Delicados", 30),
    wash("finished", 50, "Delicados", 30),
    wash("stopped", 10, "Jeans", 40),
    wash("finished", 34, "Total Care", 0),
    wash("finished", 30, "Delicados", 60),
  ]);
  assert.equal(stats.finished, 3);
  assert.equal(stats.stopped, 1);
  assert.equal(stats.averageMinutes, 38);
  assert.equal(stats.totalMinutes, 124);
});

test("the most used programs and the temperatures count the finished washes; ties by name, app recipes last", () => {
  const stats = washStatistics([
    wash("finished", 50, "Delicados", 30),
    wash("finished", 30, "Delicados", 60),
    wash("finished", 34, "Total Care", 0),
    wash("finished", 40, null, 40, true),
    wash("finished", 40, null, null),
    wash("stopped", 10, "Jeans", 40),
    wash("finished", 45, "Algodão", 50),
  ]);
  assert.deepEqual(stats.programs, [
    { name: "Delicados", appRecipe: false, count: 2 },
    { name: "Algodão", appRecipe: false, count: 1 },
    { name: "Total Care", appRecipe: false, count: 1 },
    { name: null, appRecipe: true, count: 1 },
  ]);
  assert.deepEqual(stats.temperatures, { cold: 1, up_to_30: 1, up_to_50: 2, from_60: 1 });
});

test("at most five programs are listed", () => {
  const names = ["A", "B", "C", "D", "E", "F"];
  const stats = washStatistics(names.map((name) => wash("finished", 30, name, 30)));
  assert.equal(stats.programs.length, 5);
});

test("with no finished wash there is no average", () => {
  const stats = washStatistics([wash("stopped", 3, "Jeans", 40)]);
  assert.equal(stats.averageMinutes, null);
  assert.equal(stats.totalMinutes, 3);
  assert.deepEqual(stats.programs, []);
});
