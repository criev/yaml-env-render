import assert from 'node:assert/strict';
import test from 'node:test';
import { findPlaceholders, MissingEnvError, renderTemplate } from '../src/render.ts';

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

test('keeps an empty fallback empty', () => {
  const result = renderTemplate('note: ${DNS_NOTE:-}', {});
  assert.equal(result.output, 'note: ');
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

test('non-strict mode removes missing variables and reports them', () => {
  const result = renderTemplate('a: ${DNS_A} b: ${DNS_B}', {});
  assert.equal(result.output, 'a:  b: ');
  assert.deepEqual(result.missing, ['DNS_A', 'DNS_B']);
});

test('strict mode reports every missing name once', () => {
  assert.throws(
    () => renderTemplate('${DNS_A} ${DNS_B} ${DNS_A}', {}, { strict: true }),
    (error: unknown) => {
      assert.ok(error instanceof MissingEnvError);
      assert.deepEqual(error.missing, ['DNS_A', 'DNS_B']);
      return true;
    },
  );
});

test('findPlaceholders lists names without duplicates', () => {
  assert.deepEqual(findPlaceholders('${DNS_A} ${DNS_B:-x} ${DNS_A}'), ['DNS_A', 'DNS_B']);
});

test('leaves text without placeholders unchanged', () => {
  const result = renderTemplate('records: []', {});
  assert.equal(result.output, 'records: []');
});
