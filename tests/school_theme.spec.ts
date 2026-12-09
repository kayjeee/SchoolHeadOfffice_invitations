import { test, expect } from '@playwright/test';
import {
  DEFAULT_SCHOOL_THEME,
  normalizeSchoolTheme,
  getSchoolOnPrimary,
} from '../lib/utils/school-theme';

// Pure helper tests for the school theme normalizer. No browser needed.
test.describe('normalizeSchoolTheme', () => {
  test('accepts an object from the create form', () => {
    expect(normalizeSchoolTheme({ mode: 'white', value: '#b8ebdbff' })).toEqual({
      mode: 'white',
      value: '#b8ebdbff',
    });
  });

  test('accepts a valid JSON string', () => {
    expect(normalizeSchoolTheme('{"mode":"blue","value":"#3B82F6"}')).toEqual({
      mode: 'blue',
      value: '#3B82F6',
    });
  });

  test('accepts the legacy Ruby hash string', () => {
    expect(normalizeSchoolTheme('{"mode"=>"white", "value"=>"#b8ebdbff"}')).toEqual({
      mode: 'white',
      value: '#b8ebdbff',
    });
  });

  test('accepts short hex colours', () => {
    expect(normalizeSchoolTheme({ value: '#0af' }).value).toBe('#0af');
  });

  test('falls back to the default on invalid input', () => {
    expect(normalizeSchoolTheme(undefined)).toEqual(DEFAULT_SCHOOL_THEME);
    expect(normalizeSchoolTheme('')).toEqual(DEFAULT_SCHOOL_THEME);
    expect(normalizeSchoolTheme(null)).toEqual(DEFAULT_SCHOOL_THEME);
    expect(normalizeSchoolTheme({ mode: 'white', value: 'not-a-colour' })).toEqual(
      DEFAULT_SCHOOL_THEME
    );
    expect(normalizeSchoolTheme('{"mode"=>"white", "value"=>}')).toEqual(DEFAULT_SCHOOL_THEME);
    expect(normalizeSchoolTheme('url(javascript:alert(1))')).toEqual(DEFAULT_SCHOOL_THEME);
  });
});

test.describe('getSchoolOnPrimary', () => {
  test('uses dark text on a pale primary colour', () => {
    expect(getSchoolOnPrimary('#b8ebdbff')).toBe('#0f172a');
  });

  test('uses white text on a dark primary colour', () => {
    expect(getSchoolOnPrimary({ mode: 'green', value: '#059669' })).toBe('#ffffff');
  });
});
