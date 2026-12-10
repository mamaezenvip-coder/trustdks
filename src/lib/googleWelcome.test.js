import { test, expect } from 'bun:test';
import { canSendGoogleWelcome, googleWelcomeKey } from '../../supabase/functions/_shared/google-welcome-policy';

test('welcome is available to a verified Google account', () => {
  expect(canSendGoogleWelcome({ email: 'test@example.com', email_confirmed_at: '2026-12-10', identities: [{ provider: 'google' }] })).toBe(true);
});
test('email-only accounts and unverified accounts cannot trigger the Google welcome', () => {
  expect(canSendGoogleWelcome({ email: 'test@example.com', email_confirmed_at: '2026-12-10', identities: [{ provider: 'email' }] })).toBe(false);
  expect(canSendGoogleWelcome({ email: 'test@example.com', identities: [{ provider: 'google' }] })).toBe(false);
  expect(canSendGoogleWelcome(null)).toBe(false);
});
test('repeat logins use the same email key; different accounts do not', () => {
  expect(googleWelcomeKey('account-a')).toBe(googleWelcomeKey('account-a'));
  expect(googleWelcomeKey('account-a')).not.toBe(googleWelcomeKey('account-b'));
});