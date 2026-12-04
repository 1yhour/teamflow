export const DISPLAY_NAME_MIN_LENGTH = 2;
export const DISPLAY_NAME_MAX_LENGTH = 80;

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export function normalizeDisplayName(value: string): string {
  return value.trim();
}

export function validateDisplayName(value: string): string | undefined {
  const name = normalizeDisplayName(value);

  if (!name) {
    return "Display name is required.";
  }

  if (name.length < DISPLAY_NAME_MIN_LENGTH) {
    return `Display name must be at least ${DISPLAY_NAME_MIN_LENGTH} characters.`;
  }

  if (name.length > DISPLAY_NAME_MAX_LENGTH) {
    return `Display name must be ${DISPLAY_NAME_MAX_LENGTH} characters or fewer.`;
  }

  return undefined;
}

export function validateAvatarFile(file: File): string | undefined {
  const isAcceptedType = AVATAR_ACCEPTED_TYPES.includes(
    file.type as (typeof AVATAR_ACCEPTED_TYPES)[number],
  );

  if (!isAcceptedType) {
    return "Choose a JPEG, PNG, or WebP image.";
  }

  if (file.size > AVATAR_MAX_BYTES) {
    return "The image must be 2 MB or smaller.";
  }

  return undefined;
}
