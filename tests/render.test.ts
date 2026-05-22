import assert from 'node:assert/strict';
import test from 'node:test';
import { MissingEnvError, renderTemplate } from '../src/render.ts';

test('replaces a present environment variable', () => {
  const result = renderTemplate('zone: ${DNS_ZONE}', { DNS_ZONE: 'staging.internal' });
  assert.equal(result.output, 'zone: staging.internal');
  assert.deepEqual(result.missing, []);
});

test('uses a fallback when the variable is absent', () => {
  const result = renderTemplate('ttl: ${DNS_TTL:-600}', {});
  assert.equal(result.output, 'ttl: 600');
  assert.deepEqual(result.missing, []);
});

test('strict mode throws for a missing variable', () => {
  assert.throws(
    () => renderTemplate('ip: ${DNS_IP}', {}, { strict: true }),
    (error: unknown) => {
      assert.ok(error instanceof MissingEnvError);
      assert.deepEqual(error.missing, ['DNS_IP']);
      return true;
    },
  );
});
