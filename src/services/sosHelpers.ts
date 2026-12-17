export function isValidBangladeshPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s-]/g, '');
  return /^(\+8801|8801|01)[3-9]\d{8}$/.test(cleaned);
}

export function buildSosMessage(
  userName: string,
  coords: { latitude: number; longitude: number } | null
): string {
  const mapsUrl = coords
    ? `https://maps.google.com/?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`
    : 'Location unavailable';
  return `EMERGENCY SOS from ${userName} via NARI! Please help immediately. Live location: ${mapsUrl}`;
}
