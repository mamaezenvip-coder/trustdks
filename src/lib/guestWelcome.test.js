import { test, expect } from 'bun:test';
import { shouldShowGuestWelcome } from './guestWelcome';
import { guestRemainingMs, GUEST_TRIAL_MINUTES } from './guestTrial';

test('guest trial remains exactly 30 minutes without extending eligibility', () => {
  expect(GUEST_TRIAL_MINUTES).toBe(30);
  expect(guestRemainingMs(1000, 1000 + 30 * 60_000)).toBe(0);
  expect(guestRemainingMs(1000, 1000 + 29 * 60_000)).toBe(60_000);
});
test('welcome is not reopened after dismissal for the same trial', () => {
  expect(shouldShowGuestWelcome(1000, 60_000, '1000')).toBe(false);
  expect(shouldShowGuestWelcome(1000, 60_000, null)).toBe(true);
});
test('welcome does not appear before starting or after expiry', () => {
  expect(shouldShowGuestWelcome(null, 0, null)).toBe(false);
  expect(shouldShowGuestWelcome(1000, 0, null)).toBe(false);
});