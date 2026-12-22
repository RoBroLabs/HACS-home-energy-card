import test from "node:test";
import assert from "node:assert/strict";

import { buildEnergyModel, editorDataFromConfig, editorDataToConfig } from "../hacs-home-energy-card.js";

const IMPORT = "sensor.cost_import";
const EXPORT = "sensor.cost_export";
const BOTH = { today_entity: IMPORT, export_today_entity: EXPORT, daily_budget: 5 };

// A state of undefined leaves the entity out of hass altogether.
function costCard(costs, imported, exported) {
  const states = {};
  if (imported !== undefined) states[IMPORT] = { state: imported };
  if (exported !== undefined) states[EXPORT] = { state: exported };
  const config = { tariffs: { currency: "£" }, costs, bottom_bar: [{ type: "cost_today" }] };
  return buildEnergyModel(config, { states }).bottomCards[0];
}

function assertCard(card, value, progress) {
  assert.equal(card.value, value);
  assert.equal(card.progress, progress);
}

test("import only shows the import cost", () => {
  const costs = { today_entity: IMPORT, daily_budget: 5 };
  assertCard(costCard(costs, "2.85", "9"), "£2.85", 57);
});

test("export only shows the credit as a negative cost", () => {
  const card = costCard({ export_today_entity: EXPORT, daily_budget: 5 }, undefined, "1.20");
  assertCard(card, "-£1.20", 0);
  assert.equal(card.entityId, EXPORT);
});

test("export credit is taken off the import cost", () => {
  assertCard(costCard(BOTH, "2.85", "0.35"), "£2.50", 50);
  assertCard(costCard(BOTH, "1,002.50", "2.50"), "£1000.00", 100);
});

test("export greater than import goes below zero with an empty bar", () => {
  assertCard(costCard(BOTH, "1.00", "3.25"), "-£2.25", 0);
});

test("zero and equal amounts show £0.00 without a minus sign", () => {
  assertCard(costCard(BOTH, "0", "0"), "£0.00", 0);
  assertCard(costCard(BOTH, "2.85", "2.85"), "£0.00", 0);
  assertCard(costCard(BOTH, "0.3", "0.3004"), "£0.00", 0);
});

test("negative sensor states are subtracted as given", () => {
  // A negative import cost happens on tariffs that pay you to use power.
  assertCard(costCard(BOTH, "-0.50", "1.00"), "-£1.50", 0);
  assertCard(costCard(BOTH, "2.00", "-1.00"), "£3.00", 60);
});

test("a configured sensor with no number leaves the total unknown", () => {
  for (const bad of [undefined, "unavailable", "unknown", "", "none", "offline"]) {
    assertCard(costCard(BOTH, bad, "1.00"), "-", null);
    assertCard(costCard(BOTH, "2.85", bad), "-", null);
    assertCard(costCard({ today_entity: IMPORT, daily_budget: 5 }, bad), "-", null);
    assertCard(costCard({ export_today_entity: EXPORT, daily_budget: 5 }, undefined, bad), "-", null);
  }
});

test("the budget bar changes colour at 50, 75 and 90 percent", () => {
  const costs = { today_entity: IMPORT, daily_budget: 100 };
  const expected = [
    ["0", "#4caf50"],
    ["49", "#4caf50"],
    ["50", "#ffeb3b"],
    ["74", "#ffeb3b"],
    ["75", "#ff9800"],
    ["89", "#ff9800"],
    ["90", "#f44336"],
    ["250", "#f44336"],
  ];
  for (const [spent, colour] of expected) assert.equal(costCard(costs, spent).progressColor, colour, spent);
});

test("no budget, or a zero budget, means no bar and no colour", () => {
  for (const daily_budget of [undefined, 0, -1, "lots"]) {
    const card = costCard({ ...BOTH, daily_budget }, "2.85", "0.35");
    assertCard(card, "£2.50", null);
    assert.equal(card.progressColor, null);
  }
});

test("the editor reads, writes and clears the export credit sensor", () => {
  const data = editorDataFromConfig({ costs: BOTH });
  assert.equal(data.cost_export_today_entity, EXPORT);
  assert.equal(editorDataToConfig({ costs: BOTH }, data).costs.export_today_entity, EXPORT);
  const cleared = editorDataToConfig({ costs: BOTH }, { ...data, cost_export_today_entity: "" });
  assert.equal("export_today_entity" in cleared.costs, false);
});
