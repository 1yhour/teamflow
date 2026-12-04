export interface LoginErrors {
  email?: string;
  password?: string;
}

export interface RegisterErrors extends LoginErrors {
  fullName?: string;
  confirmPassword?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | undefined {
  const value = email.trim();

  if (!value) {
    return "Email is required.";
  }

  if (!EMAIL_PATTERN.test(value)) {
    return "Enter a valid email address.";
  }

  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (!password) {
    return "Password is required.";
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }

  return undefined;
}

export function validateFullName(fullName: string): string | undefined {
  const value = fullName.trim();

  if (!value) {
    return "Full name is required.";
  }

  if (value.length < 2) {
    return "Full name must be at least 2 characters.";
  }

  if (value.length > 80) {
    return "Full name must be 80 characters or fewer.";
  }

  return undefined;
}

export function validateLogin(values: {
  email: string;
  password: string;
}): LoginErrors {
  return {
    email: validateEmail(values.email),
    password: validatePassword(values.password),
  };
}

export function validateRegistration(values: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): RegisterErrors {
  return {
    fullName: validateFullName(values.fullName),
    email: validateEmail(values.email),
    password: validatePassword(values.password),
    confirmPassword:
      values.password !== values.confirmPassword
        ? "Passwords do not match."
        : undefined,
  };
}

export function hasErrors(errors: object): boolean {
  return Object.values(errors).some(Boolean);
}
