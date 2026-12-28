export type AccountField = "username" | "email" | "password";
export type AccountErrors = Partial<Record<AccountField, string>>;
/** What an account form shows after it is sent: a message per field, or one for the whole form */
export type FormState = { errors?: AccountErrors; message?: string };

export const newPasswordRule = (value: string) =>
  value.length < 10 ? "Use at least 10 characters."
  // Supabase only accepts this much
  : new TextEncoder().encode(value).length > 72 ? "That's too long. Use 72 characters or fewer."
  : undefined;

export const usernameRule = (value: string) => (/^[a-zA-Z0-9_]{3,20}$/.test(value) ? undefined : "Use 3 to 20 letters, numbers or underscores.");
export const emailRule = (value: string) => (/^\S+@\S+\.\S+$/.test(value) ? undefined : "Enter a full email address.");

const messages: Record<string, string> = {
  invalid_credentials: "That email and password don't match. Check both and try again.",
  over_email_send_rate_limit: "Too many emails sent. Wait a while, then try again.",
  over_request_rate_limit: "Too many tries. Wait a few minutes, then try again.",
  email_address_invalid: "That email address can't be used. Try another one.",
  email_address_not_authorized: "FiguVault can't send email to that address yet.",
  signup_disabled: "New accounts are switched off.",
  weak_password: "That password is too easy to guess. Try a longer one.",
  same_password: "That's already your password. Choose a new one.",
};

export const authMessage = (code: string | undefined) => messages[code ?? ""] ?? "Something went wrong. Try again in a moment.";
