export const TEAM_NAME_MIN_LENGTH = 2;
export const TEAM_NAME_MAX_LENGTH = 80;
export const TEAM_DESCRIPTION_MAX_LENGTH = 200;

export function normalizeTeamName(value: string): string {
  return value.trim();
}

export function validateTeamName(value: string): string | undefined {
  const name = normalizeTeamName(value);

  if (!name) {
    return "Team name is required.";
  }

  if (name.length < TEAM_NAME_MIN_LENGTH) {
    return `Team name must be at least ${TEAM_NAME_MIN_LENGTH} characters.`;
  }

  if (name.length > TEAM_NAME_MAX_LENGTH) {
    return `Team name must be ${TEAM_NAME_MAX_LENGTH} characters or fewer.`;
  }

  return undefined;
}

/** Empty descriptions are stored as null, never as an empty string. */
export function normalizeTeamDescription(value: string): string | null {
  const description = value.trim();

  return description.length > 0 ? description : null;
}

export function validateTeamDescription(
  value: string | null,
): string | undefined {
  if (value && value.length > TEAM_DESCRIPTION_MAX_LENGTH) {
    return `Description must be ${TEAM_DESCRIPTION_MAX_LENGTH} characters or fewer.`;
  }

  return undefined;
}
