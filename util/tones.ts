// a tint and text color per city chip, so each place stands apart, the same as on the web
const TONES = [
  { backgroundColor: '#3a2a24', color: '#e8a37c' },
  { backgroundColor: '#24303a', color: '#9dc0e8' },
  { backgroundColor: '#26322a', color: '#9fcfa8' },
  { backgroundColor: '#33263a', color: '#c9a3e0' },
  { backgroundColor: '#37321f', color: '#e3c66f' },
  { backgroundColor: '#3a2430', color: '#e89ab8' },
  { backgroundColor: '#1f3433', color: '#84d1c8' },
];

// the same city has the same color everywhere
export function toneOf({ country, city }: { country: string; city: string }) {
  let hash = 0;
  for (const char of `${country}-${city}`) {
    hash = (hash * 31 + char.charCodeAt(0)) | 0;
  }
  return TONES[Math.abs(hash) % TONES.length];
}
