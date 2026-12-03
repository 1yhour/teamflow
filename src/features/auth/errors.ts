import type { AuthError } from "@supabase/supabase-js";

const GENERIC_ERROR =
  "We couldn't complete that request. Please try again.";

const NETWORK_ERROR =
  "We couldn't reach the authentication server. Check your internet connection and try again.";

/**
 * Supabase Auth returns stable `error.code` values, so prefer them over
 * matching English message text (see the Auth error codes reference).
 */
const ERROR_MESSAGES_BY_CODE: Record<string, string> = {
  invalid_credentials: "Incorrect email or password.",
  email_not_confirmed:
    "Please confirm your email address before signing in.",
  email_exists:
    "An account with this email already exists. Try signing in instead.",
  user_already_exists:
    "An account with this email already exists. Try signing in instead.",
  weak_password:
    "That password is too weak. Choose a stronger password (at least 8 characters, ideally a mix of letters, numbers, and symbols).",
  email_address_invalid:
    "That email address can't be used. Example and test domains (like example.com or test.com) aren't supported — use a real address you can access.",
  email_address_not_authorized:
    "Supabase can't send email to that address with the default email service. Add a custom SMTP provider in Supabase, or use an address allowed by your project.",
  email_provider_disabled:
    "Email and password sign-ups are disabled for this Supabase project.",
  signup_disabled:
    "New sign-ups are disabled for this Supabase project.",
  over_email_send_rate_limit:
    "Too many confirmation emails have been requested. Wait a few minutes (Supabase's built-in email service allows very few per hour), check your inbox for the previous email, or configure custom SMTP.",
  over_request_rate_limit:
    "Too many attempts. Wait a few minutes and try again.",
  request_timeout:
    "The authentication service took too long to respond. Please try again.",
  captcha_failed:
    "We couldn't verify the CAPTCHA. Please try again.",
  validation_failed:
    "Some of the details you entered aren't valid. Check your email address and password and try again.",
  bad_code_verifier:
    "Your sign-in session expired. Please try again.",
  flow_state_expired:
    "Your sign-in session expired. Please try again.",
  flow_state_not_found:
    "Your sign-in session expired. Please try again.",
};

const UNEXPECTED_FAILURE_MESSAGE =
  "The authentication service ran into a problem. If this keeps happening, check the Supabase Auth logs (Authentication → Logs) for the underlying error.";

export function getAuthErrorMessage(error: AuthError | null): string {
  if (!error) {
    return GENERIC_ERROR;
  }

  const code = error.code ?? "";
  const message = error.message?.toLowerCase() ?? "";

  const mappedByCode = ERROR_MESSAGES_BY_CODE[code];

  if (mappedByCode) {
    return mappedByCode;
  }

  if (error.name === "AuthRetryableFetchError" || error.status === 0) {
    return NETWORK_ERROR;
  }

  if (message.includes("error sending confirmation email")) {
    return "Supabase couldn't send the confirmation email. Check Authentication → Logs and your SMTP settings, or try again in a few minutes.";
  }

  if (message.includes("database error saving new user")) {
    return "Supabase couldn't save the new user because of a database error (often a broken trigger on auth.users). Check Authentication → Logs for details.";
  }

  if (error.status === 429) {
    return "Too many attempts. Wait a few minutes and try again.";
  }

  if (error.status === 500) {
    return UNEXPECTED_FAILURE_MESSAGE;
  }

  // Older/self-hosted Auth servers may not send a `code`, so keep a few
  // message-based fallbacks for the most common cases.
  if (message.includes("invalid login credentials")) {
    return ERROR_MESSAGES_BY_CODE.invalid_credentials;
  }

  if (message.includes("email not confirmed")) {
    return ERROR_MESSAGES_BY_CODE.email_not_confirmed;
  }

  if (
    message.includes("already registered") ||
    message.includes("already exists")
  ) {
    return ERROR_MESSAGES_BY_CODE.email_exists;
  }

  if (message.includes("password should be")) {
    return "Password must be at least 8 characters.";
  }

  if (message.includes("invalid email")) {
    return "Enter a valid email address.";
  }

  if (message.includes("rate limit") || message.includes("too many")) {
    return ERROR_MESSAGES_BY_CODE.over_request_rate_limit;
  }

  if (process.env.NODE_ENV !== "production") {
    console.error("[auth] Unhandled Supabase Auth error", {
      name: error.name,
      code: error.code,
      status: error.status,
      message: error.message,
    });

    // Surface the code in development so an opaque fallback is still
    // actionable while wiring up auth. Production keeps the friendly text.
    return code ? `${GENERIC_ERROR} (${code})` : GENERIC_ERROR;
  }

  return GENERIC_ERROR;
}
