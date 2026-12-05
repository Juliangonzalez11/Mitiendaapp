// Mapa de colores limpios (sin grises, cafés ni amarillos por defecto)
const NAMED_COLORS: Record<string, string> = {
  negro: '#050507',
  black: '#050507',
  blanco: '#FFFFFF',
  white: '#FFFFFF',
  'azul rey': '#2563EB',
  azul: '#2563EB',
  blue: '#2563EB',
  'azul marino': '#0F1E4A',
  navy: '#0F1E4A',
  celeste: '#38BDF8',
  rojo: '#DC2626',
  red: '#DC2626',
  vinotinto: '#881337',
  verde: '#059669',
  'verde esmeralda': '#10B981',
  green: '#059669',
  morado: '#7C3AED',
  purpura: '#7C3AED',
  púrpura: '#7C3AED',
  rosa: '#EC4899',
  fucsia: '#DB2777',
  turquesa: '#0D9488',
};

export function resolveColorHex(color: string): string {
  const trimmed = color.trim();
  if (trimmed.startsWith('#')) return trimmed;
  const key = trimmed.toLowerCase();
  return NAMED_COLORS[key] || '#2563EB';
}
