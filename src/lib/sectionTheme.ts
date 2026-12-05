export interface SectionColorPreset {
  id: string;
  label: string;
  hex: string;
  isDark: boolean;
}

export const SECTION_COLOR_PRESETS: SectionColorPreset[] = [
  { id: 'default', label: 'Por defecto', hex: '', isDark: false },
  { id: 'blanco', label: 'Blanco Puro', hex: '#FFFFFF', isDark: false },
  { id: 'hueso', label: 'Hueso', hex: '#F7F5F0', isDark: false },
  { id: 'arena', label: 'Arena Suave', hex: '#EFECE6', isDark: false },
  { id: 'perla', label: 'Gris Perla', hex: '#F4F4F4', isDark: false },
  { id: 'piedra', label: 'Gris Piedra', hex: '#E6E6E6', isDark: false },
  { id: 'humo', label: 'Gris Humo', hex: '#D4D2CD', isDark: false },
  { id: 'grafito', label: 'Grafito', hex: '#262626', isDark: true },
  { id: 'carbon', label: 'Carbón', hex: '#121212', isDark: true },
  { id: 'negro', label: 'Negro Mate', hex: '#050505', isDark: true },
];

export function isDarkHex(hex?: string): boolean {
  if (!hex || !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex.trim())) return false;
  let clean = hex.trim().slice(1);
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.52;
}

export function getSectionStyle(bgColor?: string): {
  style?: React.CSSProperties;
  isDark: boolean;
} {
  const color = bgColor?.trim();
  if (!color) return { style: undefined, isDark: false };
  const dark = isDarkHex(color);
  return {
    style: {
      backgroundColor: color,
      color: dark ? '#FFFFFF' : '#0A0A0A',
    },
    isDark: dark,
  };
}
