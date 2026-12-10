export function canSendGoogleWelcome(user: { email?: string; email_confirmed_at?: string; identities?: { provider?: string }[] } | null): boolean {
  return Boolean(user?.email && user.email_confirmed_at && user.identities?.some(identity => identity.provider === 'google'));
}

export function googleWelcomeKey(userId: string): string {
  return `google-welcome-${userId}`;
}