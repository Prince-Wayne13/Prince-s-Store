// Every problem a person can see goes through here, so nobody is shown computer language.
export class Oops extends Error {}
const OFFLINE = "We could not connect. Check your internet and try again."
const GENERIC = "Something went wrong. Please try again in a moment."
const SLOW = "Too many tries. Wait a few minutes, then try again."
const AGAIN = "You were signed out. Please log in again."
const BY_CODE: Record<string, string> = {
  invalid_credentials: "That email or password is not right. Try again, or tap Forgot password. If you joined with Google, tap Continue with Google.",
  user_already_exists: "That email already has an account. Log in instead.",
  email_exists: "That email already has an account. Log in instead.",
  email_not_confirmed: "First open the link we emailed you, then log in.",
  email_address_invalid: "That email address does not look right. Check the spelling.",
  weak_password: "That password is too easy to guess. Try a longer one.",
  same_password: "That is your old password. Choose a new one.",
  signup_disabled: "We are not taking new accounts right now. You can continue as guest.",
  user_banned: "This account is blocked. Message us on WhatsApp.",
  otp_expired: "That email link has expired. Ask for a new one.",
  access_denied: "Sign-in was stopped before it finished. Try again when you are ready.",
  over_request_rate_limit: SLOW, over_email_send_rate_limit: SLOW,
  session_not_found: AGAIN, session_expired: AGAIN, refresh_token_not_found: AGAIN, PGRST301: AGAIN, "42501": AGAIN,
  "23505": "That is already saved.",
}
export function say(e: unknown): string {
  if (e instanceof Oops) return e.message
  const x = (e ?? {}) as { code?: string; status?: number; message?: string; name?: string }
  // P0001 messages are written by the shop itself, in plain words.
  if (x.code === "P0001" && x.message) return x.message
  if (!navigator.onLine || x.name === "AuthRetryableFetchError" || /failed to fetch|network|load failed/i.test(x.message ?? "")) return OFFLINE
  if (x.name === "AuthSessionMissingError") return AGAIN
  return BY_CODE[x.code ?? ""] ?? (x.status === 429 ? SLOW : GENERIC)
}
