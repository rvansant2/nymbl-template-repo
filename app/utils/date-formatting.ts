/**
 * Date formatting utilities that handle date-only strings without timezone conversion
 *
 * PostgreSQL DATE fields are stored as strings in YYYY-MM-DD format.
 * When converted to JavaScript Date objects, they can shift by a day due to timezone conversion.
 * These utilities keep dates as strings and format them properly.
 */

/**
 * Format a date-only string (YYYY-MM-DD) to a localized date string
 * without timezone conversion issues
 *
 * @param dateString - Date string in YYYY-MM-DD format or null/undefined
 * @returns Formatted date string or "N/A" if invalid
 */
export function formatDateOnly(dateString: string | null | undefined): string {
  if (!dateString) return "N/A";

  try {
    // Parse the date string manually to avoid timezone conversion
    const parts = dateString.split("-");
    if (parts.length !== 3) return "N/A";

    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed in Date
    const day = parseInt(parts[2], 10);

    // Create date using local timezone (not UTC)
    const date = new Date(year, month, day);

    // Verify the date is valid
    if (isNaN(date.getTime())) return "N/A";

    return date.toLocaleDateString();
  } catch (e) {
    return "N/A";
  }
}

/**
 * Format a date-only string to a specific format
 *
 * @param dateString - Date string in YYYY-MM-DD format or null/undefined
 * @param options - Intl.DateTimeFormatOptions for formatting
 * @returns Formatted date string or "N/A" if invalid
 */
export function formatDateWithOptions(
  dateString: string | null | undefined,
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
  }
): string {
  if (!dateString) return "N/A";

  try {
    const parts = dateString.split("-");
    if (parts.length !== 3) return "N/A";

    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);

    const date = new Date(year, month, day);

    if (isNaN(date.getTime())) return "N/A";

    return date.toLocaleDateString(undefined, options);
  } catch (e) {
    return "N/A";
  }
}

/**
 * Convert a Date object to a date-only string (YYYY-MM-DD) using local timezone
 * This is useful for form inputs that need to send date strings to the backend
 *
 * @param date - Date object
 * @returns Date string in YYYY-MM-DD format
 */
export function toDateOnlyString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Convert a date-only string (YYYY-MM-DD) to a Date object without timezone conversion
 * This is useful for form inputs that need Date objects from date strings
 *
 * @param dateString - Date string in YYYY-MM-DD format
 * @returns Date object or undefined if invalid
 */
export function parseDateString(
  dateString: string | null | undefined
): Date | undefined {
  if (!dateString) return undefined;

  try {
    const parts = dateString.split("-");
    if (parts.length !== 3) return undefined;

    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed in Date
    const day = parseInt(parts[2], 10);

    const date = new Date(year, month, day);

    // Verify the date is valid
    if (isNaN(date.getTime())) return undefined;

    return date;
  } catch (e) {
    return undefined;
  }
}
