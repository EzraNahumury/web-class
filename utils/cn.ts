/**
 * Join conditional class names. Tiny, dependency-free `clsx` substitute.
 */
export function cn(
  ...parts: Array<string | false | null | undefined>
): string {
  return parts.filter(Boolean).join(" ");
}
