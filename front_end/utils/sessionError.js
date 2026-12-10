
const MISSING_CODES = new Set([
  "GAME_NOT_FOUND",
  "SESSION_NOT_FOUND",
  "NO_SESSION",
  "NO_ACTIVE_GAME",
  "GAME_EXPIRED",
  "NOT_FOUND",
]);

const MISSING_MESSAGE =
  /(not[\s_-]?found|no (active )?(game|session|match)|expired|does not exist|doesn't exist)/i;

export function isMissingSession(error) {
  if (!error) return false;
  if (error.status === 404 || error.status === 410) return true;
  if (error.code && MISSING_CODES.has(String(error.code).toUpperCase())) return true;
  return MISSING_MESSAGE.test(String(error.message ?? ""));
}
