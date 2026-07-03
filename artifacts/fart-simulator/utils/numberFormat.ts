const SUFFIXES = [
  "",
  "K",
  "M",
  "B",
  "T",
  "Qa",
  "Qi",
  "Sx",
  "Sp",
  "Oc",
  "No",
  "Dc",
  "UDc",
  "DDc",
  "TDc",
  "QaDc",
  "QiDc",
  "SxDc",
  "SpDc",
  "OcDc",
  "NoDc",
  "Vg",
  "UVg",
  "DVg",
  "TVg",
  "QaVg",
  "QiVg",
  "SxVg",
  "SpVg",
  "OcVg",
];

// 1 Octovigintillion = 1e87 (index 29 in the short scale list above)
export const MAX_FARTS = 1e87;

export function formatFarts(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0";
  if (value < 1000) {
    return Math.floor(value).toString();
  }

  const tier = Math.min(Math.floor(Math.log10(value) / 3), SUFFIXES.length - 1);
  const scaled = value / Math.pow(10, tier * 3);
  const formatted =
    scaled >= 100 ? scaled.toFixed(0) : scaled >= 10 ? scaled.toFixed(1) : scaled.toFixed(2);

  return `${formatted}${SUFFIXES[tier]}`;
}

export function formatCompactRate(value: number): string {
  if (value <= 0) return "0";
  return formatFarts(value);
}
