export const AUTH_REQUEST_TIMEOUT_MS = 20000;

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const passwordChecks = [
  {
    label: "At least 8 characters",
    test: (password: string) => password.length >= 8,
  },
  {
    label: "One uppercase letter",
    test: (password: string) => /[A-Z]/.test(password),
  },
  {
    label: "One lowercase letter",
    test: (password: string) => /[a-z]/.test(password),
  },
  {
    label: "One number",
    test: (password: string) => /\d/.test(password),
  },
];

export function withTimeout<T>(
  promise: Promise<T>,
  label: string,
  timeoutMs = AUTH_REQUEST_TIMEOUT_MS,
) {
  return Promise.race<T>([
    promise,
    new Promise<T>((_, reject) => {
      window.setTimeout(() => {
        reject(new Error(`${label} timed out after ${timeoutMs}ms`));
      }, timeoutMs);
    }),
  ]);
}

export function validateSignupInput({
  fullName,
  email,
  password,
  confirmPassword,
}: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}) {
  if (fullName.trim().length < 2) {
    return "Enter your full name.";
  }

  if (!emailPattern.test(email.trim())) {
    return "Enter a valid email address.";
  }

  const failedRule = passwordChecks.find((rule) => !rule.test(password));
  if (failedRule) {
    return failedRule.label;
  }

  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }

  return null;
}

export const signupRedirectUrl = `${window.location.origin}/login`;
export const resetPasswordRedirectUrl = `${window.location.origin}/reset-password`;
