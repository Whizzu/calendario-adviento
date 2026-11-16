import test from "node:test";
import assert from "node:assert/strict";
import * as Logic from "../js/advent-logic.js";

function localDate(year, month, day, hours = 0, minutes = 0, seconds = 0) {
  return new Date(year, month - 1, day, hours, minutes, seconds, 0);
}

test("antes de diciembre todo está bloqueado y la cuenta atrás apunta al día 1", () => {
  const now = localDate(2026, 11, 15, 12, 0);

  assert.equal(Logic.availableDay(now), 0);
  assert.equal(Logic.phase(now), "before");
  assert.equal(Logic.isUnlocked(now, 1), false);
  assert.equal(Logic.seasonProgress(now), 0);
  assert.equal(Logic.daysUntilStart(now), 16);

  const next = Logic.nextGift(now);
  assert.equal(next.day, 1);
  assert.equal(next.year, 2026);
  assert.equal(next.nextSeason, false);
  assert.equal(next.date.getTime(), localDate(2026, 12, 1).getTime());
});

test("el día 1 se desbloquea exactamente a medianoche", () => {
  const before = localDate(2026, 11, 30, 23, 59, 59);
  const midnight = localDate(2026, 12, 1, 0, 0, 0);

  assert.equal(Logic.isUnlocked(before, 1), false);
  assert.equal(Logic.isUnlocked(midnight, 1), true);
  assert.equal(Logic.availableDay(midnight), 1);

  const next = Logic.nextGift(midnight);
  assert.equal(next.day, 2);
  assert.equal(next.nextSeason, false);
});

test("los días pasados siguen abiertos y el futuro permanece cerrado", () => {
  const now = localDate(2026, 12, 5, 18, 30);

  assert.equal(Logic.availableDay(now), 5);
  assert.equal(Logic.isUnlocked(now, 4), true);
  assert.equal(Logic.isUnlocked(now, 5), true);
  assert.equal(Logic.isUnlocked(now, 6), false);
  assert.equal(Logic.nextGift(now).day, 6);
  assert.equal(Logic.phase(now), "active");
});

test("el 24 se abre y la siguiente cuenta atrás es para la nueva temporada", () => {
  const now = localDate(2026, 12, 24, 9, 0);

  assert.equal(Logic.availableDay(now), 24);
  assert.equal(Logic.isUnlocked(now, 24), true);
  assert.equal(Logic.seasonProgress(now), 100);
  assert.equal(Logic.phase(now), "active");

  const next = Logic.nextGift(now);
  assert.equal(next.day, 1);
  assert.equal(next.year, 2027);
  assert.equal(next.nextSeason, true);
  assert.equal(next.date.getTime(), localDate(2027, 12, 1).getTime());
});

test("después de Navidad la temporada está completa y se espera al año siguiente", () => {
  const now = localDate(2026, 12, 27, 10, 0);

  assert.equal(Logic.phase(now), "complete");
  assert.equal(Logic.availableDay(now), 24);
  assert.equal(Logic.isUnlocked(now, 24), true);

  const next = Logic.nextGift(now);
  assert.equal(next.nextSeason, true);
  assert.equal(next.year, 2027);
});

test("en enero el calendario vuelve a estar bloqueado y apunta a diciembre", () => {
  const now = localDate(2027, 1, 10, 8, 0);

  assert.equal(Logic.availableDay(now), 0);
  assert.equal(Logic.phase(now), "before");
  assert.equal(Logic.isUnlocked(now, 1), false);

  const next = Logic.nextGift(now);
  assert.equal(next.day, 1);
  assert.equal(next.year, 2027);
  assert.equal(next.date.getTime(), localDate(2027, 12, 1).getTime());
});

test("timeUntil descompone el tiempo restante sin valores negativos", () => {
  const now = localDate(2026, 11, 15, 0, 0);
  const target = new Date(
    now.getTime() + ((2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000),
  );
  const remaining = Logic.timeUntil(target, now);

  assert.deepEqual(
    {
      days: remaining.days,
      hours: remaining.hours,
      minutes: remaining.minutes,
      seconds: remaining.seconds,
    },
    { days: 2, hours: 3, minutes: 4, seconds: 5 },
  );

  assert.equal(Logic.timeUntil(now, target).totalSeconds, 0);
});

test("isUnlocked rechaza días fuera del calendario", () => {
  const now = localDate(2026, 12, 10, 12, 0);

  assert.equal(Logic.isUnlocked(now, 0), false);
  assert.equal(Logic.isUnlocked(now, 25), false);
  assert.equal(Logic.isUnlocked(now, 1.5), false);
});
