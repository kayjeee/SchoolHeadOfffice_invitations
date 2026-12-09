// Normalizes the school theme saved in MongoDB into a usable colour.
// The backend stores a Ruby-style hash string, e.g.
//   '{"mode"=>"white", "value"=>"#b8ebdbff"}'
// The create form sends an object, e.g. { mode: 'white', value: '#b8ebdbff' }.

export const DEFAULT_SCHOOL_THEME = {
  mode: 'white',
  value: '#059669',
};

export interface SchoolTheme {
  mode: string;
  value: string;
}

// #RGB, #RRGGBB and #RRGGBBAA
const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

function parseThemeInput(input: unknown): { mode?: unknown; value?: unknown } | null {
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return null;
    if (!trimmed.startsWith('{')) return { value: trimmed };
    try {
      // Legacy Ruby hash: convert "=>" to ":" and parse as JSON. Never eval.
      const parsed = JSON.parse(trimmed.replace(/=>/g, ':'));
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  }
  if (input && typeof input === 'object') {
    return input as Record<string, unknown>;
  }
  return null;
}

export function normalizeSchoolTheme(input: unknown): SchoolTheme {
  const parsed = parseThemeInput(input);
  const rawValue = typeof parsed?.value === 'string' ? parsed.value.trim() : '';
  const rawMode = typeof parsed?.mode === 'string' ? parsed.mode.trim() : '';

  return {
    mode: rawMode || DEFAULT_SCHOOL_THEME.mode,
    value: HEX_COLOR.test(rawValue) ? rawValue : DEFAULT_SCHOOL_THEME.value,
  };
}

function hexChannels(hex: string): [number, number, number] | null {
  const match = HEX_COLOR.exec(hex);
  if (!match) return null;
  let body = match[1];
  if (body.length === 3) {
    body = body
      .split('')
      .map((char) => char + char)
      .join('');
  }
  // Ignore the alpha channel for contrast: it is 8-digit safe.
  return [
    parseInt(body.slice(0, 2), 16),
    parseInt(body.slice(2, 4), 16),
    parseInt(body.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const channels = hexChannels(hex);
  if (!channels) return 0;
  const [r, g, b] = channels.map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Text/icon colour to use on top of the primary colour.
// Dark text on a light primary, white text on a dark primary.
export function getSchoolOnPrimary(input: unknown): string {
  const { value } = normalizeSchoolTheme(input);
  return relativeLuminance(value) > 0.45 ? '#0f172a' : '#ffffff';
}
