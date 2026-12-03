const WEEKS_PER_MONTH = 52 / 12;

/**
 * Parses a nullable numeric value that may arrive as a number or a string
 * (for example Prisma Decimal serialized to JSON).
 *
 * @param value raw value from the engagements API.
 * @returns finite number, or undefined when missing or not numeric.
 */
function toFiniteNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * Resolves an assignment duration in weeks from an engagements API payload.
 * Prefers `durationWeeks`; falls back to legacy `durationMonths` converted as
 * round(months * 52 / 12, 2) so finance works before and after the
 * engagements-api weeks rollout.
 *
 * @param source assignment payload carrying `durationWeeks` and/or `durationMonths`.
 * @returns duration in weeks (up to 2 decimals), or undefined when unavailable.
 */
export function resolveAssignmentDurationWeeks(source?: {
  durationWeeks?: number | string | null;
  durationMonths?: number | string | null;
}): number | undefined {
  const weeks = toFiniteNumber(source?.durationWeeks);
  if (weeks !== undefined) {
    return weeks;
  }
  const months = toFiniteNumber(source?.durationMonths);
  if (months === undefined) {
    return undefined;
  }
  return Math.round(months * WEEKS_PER_MONTH * 100) / 100;
}
