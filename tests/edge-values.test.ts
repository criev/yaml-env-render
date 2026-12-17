import assert from 'node:assert/strict';
import test from 'node:test';
import { renderTemplate } from '../src/render.ts';

test('an empty environment value is treated as set', () => {
  const result = renderTemplate('zone: ${DNS_ZONE}', { DNS_ZONE: '' });
  assert.equal(result.output, 'zone: ');
  assert.deepEqual(result.missing, []);
});

test('a fallback is used only when the variable is undefined', () => {
  const result = renderTemplate('ttl: ${DNS_TTL:-600}', { DNS_TTL: '120' });
  assert.equal(result.output, 'ttl: 120');
});
