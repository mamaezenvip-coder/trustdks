export const shouldShowGuestWelcome = (start: number | null, remaining: number, dismissedStart: string | null) =>
  start !== null && remaining > 0 && dismissedStart !== String(start);