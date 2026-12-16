/**
 * Accessibility helpers used by the M8 governance pass: WCAG contrast math,
 * heading-order checks and roving-tabindex navigation. Pure functions so the
 * same rules can be tested and reported in the before/after checklist.
 */

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function parseHexColor(value: string): RgbColor | null {
  const hex = value.trim().replace(/^#/, '');
  if (hex.length === 3) {
    const expanded = hex.split('').map((char) => `${char}${char}`).join('');
    return parseHexColor(expanded);
  }
  if (!/^[0-9a-f]{6}$/i.test(hex)) return null;
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  };
}

function channelToLinear(channel: number): number {
  const value = channel / 255;
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(color: string | RgbColor): number {
  const rgb = typeof color === 'string' ? parseHexColor(color) : color;
  if (!rgb) return 0;
  return (
    0.2126 * channelToLinear(rgb.r) +
    0.7152 * channelToLinear(rgb.g) +
    0.0722 * channelToLinear(rgb.b)
  );
}

/** WCAG 2.1 contrast ratio, rounded to two decimals. */
export function contrastRatio(foreground: string | RgbColor, background: string | RgbColor): number {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function meetsWCAG(
  ratio: number,
  level: 'AA' | 'AAA' = 'AA',
  largeText = false,
): boolean {
  if (level === 'AAA') return ratio >= (largeText ? 4.5 : 7);
  return ratio >= (largeText ? 3 : 4.5);
}

export function contrastGrade(ratio: number): 'AAA' | 'AA' | 'AA Large' | 'Fail' {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Fail';
}

/** heading tag/level -> numeric level (h1 = 1); null when not a heading. */
export function headingLevel(tagName: string): number | null {
  const match = /^h([1-6])$/i.exec(tagName.trim());
  return match ? Number(match[1]) : null;
}

export interface HeadingLike {
  level: number;
  text?: string;
}

/**
 * Minimal heading-order audit: the first heading should be h1, and levels must
 * not jump by more than one. Returned strings are human-readable checklist rows.
 */
export function findHeadingOrderIssues(headings: HeadingLike[]): string[] {
  const issues: string[] = [];
  if (headings.length === 0) return issues;
  if (headings[0].level !== 1) {
    issues.push(`First heading is h${headings[0].level}; expected h1.`);
  }
  for (let index = 1; index < headings.length; index += 1) {
    const previous = headings[index - 1].level;
    const current = headings[index].level;
    if (current > previous + 1) {
      issues.push(`Heading jumps from h${previous} to h${current}${headings[index].text ? ` (“${headings[index].text}”)` : ''}.`);
    }
  }
  return issues;
}

/**
 * Roving tabindex for chip/tab groups. Arrow keys wrap; Home/End jump.
 * Unknown keys keep the current index.
 */
export function nextRovingIndex(current: number, key: string, length: number): number {
  if (length <= 0) return 0;
  if (key === 'ArrowRight' || key === 'ArrowDown') return (current + 1) % length;
  if (key === 'ArrowLeft' || key === 'ArrowUp') return (current - 1 + length) % length;
  if (key === 'Home') return 0;
  if (key === 'End') return length - 1;
  return current;
}

/** Short label for design/report tables. */
export function describeContrast(foreground: string, background: string): string {
  const ratio = contrastRatio(foreground, background);
  return `${foreground} on ${background}: ${ratio.toFixed(2)}:1 (${contrastGrade(ratio)})`;
}
