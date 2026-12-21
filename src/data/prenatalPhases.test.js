import { test, expect } from 'bun:test';
import { prenatalPhases, prenatalPhaseForWeek } from './prenatalPhases';

test('main phases run from ovulation through fetal maturation', () => {
  expect(prenatalPhases.map(p => p.id)).toEqual(['ovulation', 'fertilization', 'implantation', 'embryo', 'fetus-early', 'fetus-late']);
});
test('artwork uses broad gestational groups, never a newborn at early weeks', () => {
  for (const [week, phase] of [[4, 'implantation'], [5, 'embryo'], [10, 'embryo'], [11, 'fetus-early'], [26, 'fetus-early'], [27, 'fetus-late'], [40, 'fetus-late']]) {
    expect(prenatalPhaseForWeek(week)).toBe(phase);
  }
});