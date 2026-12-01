export function wikipediaReference(value?: string): { language: string; title: string } | null {
  if (!value) return null;
  const match = /^([a-z]{2,3}(?:-[a-z]+)?):(.+)$/.exec(value);
  return match ? { language: match[1], title: match[2] } : null;
}

export function hospitalMapsUrl(name: string, address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address}`)}`;
}

export function hospitalSatelliteUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/@?api=1&map_action=map&center=${lat},${lng}&zoom=18&basemap=satellite`;
}