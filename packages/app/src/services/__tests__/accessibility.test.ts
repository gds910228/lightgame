import { describe, expect, it } from 'vitest';
import {
  FOCUSABLE_SELECTOR,
  contrastGrade,
  contrastRatio,
  describeContrast,
  findHeadingOrderIssues,
  headingLevel,
  meetsWCAG,
  nextRovingIndex,
  parseHexColor,
  relativeLuminance,
} from '../accessibility';
import { isEditableTarget, isSearchHotkey } from '../domUtils';

describe('color parsing and luminance', () => {
  it('parses 3- and 6-digit hex colors', () => {
    expect(parseHexColor('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseHexColor('0a0e27')).toEqual({ r: 10, g: 14, b: 39 });
    expect(parseHexColor('#00f3ff')).toEqual({ r: 0, g: 243, b: 255 });
    expect(parseHexColor('not-a-color')).toBeNull();
  });

  it('computes relative luminance for black and white', () => {
    expect(relativeLuminance('#000000')).toBe(0);
    expect(relativeLuminance('#ffffff')).toBe(1);
  });
});

describe('WCAG contrast', () => {
  it('computes the canonical black/white ratio', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBe(21);
    expect(contrastRatio('#ffffff', '#000000')).toBe(21);
    expect(contrastRatio('#ffffff', '#ffffff')).toBe(1);
  });

  it('flags the old gray-500 on the dark page background', () => {
    const before = contrastRatio('#6b7280', '#0a0e27');
    expect(before).toBeCloseTo(3.93, 1);
    expect(meetsWCAG(before)).toBe(false);
    expect(contrastGrade(before)).toBe('AA Large');
  });

  it('passes the replacement gray-400 on both dark surfaces', () => {
    const onPage = contrastRatio('#9ca3af', '#0a0e27');
    const onCard = contrastRatio('#9ca3af', '#151934');
    expect(onPage).toBeGreaterThanOrEqual(4.5);
    expect(onCard).toBeGreaterThanOrEqual(4.5);
    expect(meetsWCAG(onPage)).toBe(true);
    expect(contrastGrade(onPage)).toBe('AAA');
  });

  it('supports large-text AA and AAA thresholds', () => {
    expect(meetsWCAG(3.1, 'AA', true)).toBe(true);
    expect(meetsWCAG(3.1, 'AA', false)).toBe(false);
    expect(meetsWCAG(7.1, 'AAA')).toBe(true);
    expect(meetsWCAG(6.9, 'AAA')).toBe(false);
    expect(contrastGrade(4.6)).toBe('AA');
    expect(contrastGrade(2.9)).toBe('Fail');
  });

  it('formats a human-readable contrast row', () => {
    expect(describeContrast('#9ca3af', '#0a0e27')).toContain('7.49:1');
    expect(describeContrast('#9ca3af', '#0a0e27')).toContain('AAA');
  });
});

describe('heading order audit', () => {
  it('maps heading tags to levels', () => {
    expect(headingLevel('h1')).toBe(1);
    expect(headingLevel('H3')).toBe(3);
    expect(headingLevel('p')).toBeNull();
  });

  it('accepts monotonic heading order', () => {
    expect(findHeadingOrderIssues([{ level: 1 }, { level: 2 }, { level: 3 }, { level: 2 }])).toEqual([]);
    expect(findHeadingOrderIssues([])).toEqual([]);
  });

  it('reports a missing h1 and skipped levels with context', () => {
    expect(findHeadingOrderIssues([{ level: 2 }])).toEqual(['First heading is h2; expected h1.']);
    const issues = findHeadingOrderIssues([{ level: 1 }, { level: 3, text: 'Jump' }]);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toContain('h1 to h3');
    expect(issues[0]).toContain('Jump');
  });
});

describe('keyboard helpers', () => {
  it('wraps roving tabindex navigation', () => {
    expect(nextRovingIndex(0, 'ArrowRight', 3)).toBe(1);
    expect(nextRovingIndex(2, 'ArrowRight', 3)).toBe(0);
    expect(nextRovingIndex(0, 'ArrowLeft', 3)).toBe(2);
    expect(nextRovingIndex(1, 'Home', 3)).toBe(0);
    expect(nextRovingIndex(1, 'End', 3)).toBe(2);
    expect(nextRovingIndex(1, 'Tab', 3)).toBe(1);
    expect(nextRovingIndex(0, 'ArrowRight', 0)).toBe(0);
  });

  it('exposes a focusable selector and keeps the "/" search hotkey safe (regression)', () => {
    expect(FOCUSABLE_SELECTOR).toContain('button:not([disabled])');
    expect(isEditableTarget({ tagName: 'INPUT' } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ tagName: 'DIV' } as unknown as EventTarget)).toBe(false);
    expect(isSearchHotkey({ key: '/', target: { tagName: 'BODY' } as unknown as EventTarget })).toBe(true);
    expect(isSearchHotkey({ key: '/', target: { tagName: 'INPUT' } as unknown as EventTarget })).toBe(false);
    expect(isSearchHotkey({ key: '/', ctrlKey: true, target: { tagName: 'BODY' } as unknown as EventTarget })).toBe(false);
  });
});
