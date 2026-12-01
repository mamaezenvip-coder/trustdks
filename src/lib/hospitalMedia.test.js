import { test, expect } from 'bun:test';
import { wikipediaReference, hospitalMapsUrl, hospitalSatelliteUrl } from './hospitalMedia';

test('photo lookup uses a valid language and exact facility reference only', () => {
  expect(wikipediaReference('pt:Hospital das Clínicas')).toEqual({ language: 'pt', title: 'Hospital das Clínicas' });
  expect(wikipediaReference('https://example.com')).toBeNull();
  expect(wikipediaReference(undefined)).toBeNull();
});
test('hospital links preserve exact search text and satellite coordinates', () => {
  expect(new URL(hospitalMapsUrl('Hospital & UPA', 'Rua A')).searchParams.get('query')).toBe('Hospital & UPA Rua A');
  const satellite = new URL(hospitalSatelliteUrl(-23.5, -46.6));
  expect(satellite.searchParams.get('center')).toBe('-23.5,-46.6');
  expect(satellite.searchParams.get('basemap')).toBe('satellite');
});