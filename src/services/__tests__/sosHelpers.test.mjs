import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSosMessage, isValidBangladeshPhone } from '../sosHelpers.ts';

test('isValidBangladeshPhone accepts valid BD numbers', () => {
  assert.equal(isValidBangladeshPhone('+8801711000001'), true);
  assert.equal(isValidBangladeshPhone('01811-000002'), true);
  assert.equal(isValidBangladeshPhone('8801911000003'), true);
});

test('isValidBangladeshPhone rejects invalid numbers', () => {
  assert.equal(isValidBangladeshPhone('12345'), false);
  assert.equal(isValidBangladeshPhone('+8801211000001'), false);
  assert.equal(isValidBangladeshPhone('+14155551234'), false);
});

test('buildSosMessage formats GPS coordinates and fallback', () => {
  const withCoords = buildSosMessage('Tasnim', { latitude: 23.7806, longitude: 90.407 });
  assert.match(withCoords, /Tasnim/);
  assert.match(withCoords, /https:\/\/maps\.google\.com\/\?q=23\.780600,90\.407000/);

  const withoutCoords = buildSosMessage('Tasnim', null);
  assert.match(withoutCoords, /Location unavailable/);
});
