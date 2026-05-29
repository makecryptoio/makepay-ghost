import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { verifyMakePayWebhook } from '../server/makepay.js';
import { buildPayload, loadProducts } from '../server/relay.js';

test('theme partial contains MakePay product attributes', () => {
  const partial = readFileSync('theme/partials/makepay-button.hbs', 'utf8');
  assert.match(partial, /data-makepay-product/);
  assert.match(partial, /data-ghost-post-id/);
});

test('embed script posts checkout requests', () => {
  const embed = readFileSync('public/embed.js', 'utf8');
  assert.match(embed, /\/checkout/);
  assert.match(embed, /data-makepay-relay/);
});

test('loads product catalog from env JSON', () => {
  const products = loadProducts({ MAKEPAY_PRODUCTS_JSON: '{"member":{"title":"Member","amount":"9.00","currency":"USD"}}' });
  assert.equal(products.member.amount, '9.00');
});

test('builds payload with Ghost metadata', () => {
  const payload = buildPayload({ title: 'Member', amount: '9.00', currency: 'USD' }, 'member', { postId: 'abc' });
  assert.equal(payload.metadata.source, 'ghost');
  assert.equal(payload.metadata.productId, 'member');
  assert.equal(payload.metadata.postId, 'abc');
});

test('verifies MakePay webhook signatures', () => {
  const rawBody = '{"type":"payment.succeeded"}';
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac('sha256', 'webhook_secret').update(`${timestamp}.${rawBody}`).digest('hex');
  assert.equal(verifyMakePayWebhook(rawBody, `t=${timestamp},v1=${signature}`, 'webhook_secret', timestamp), true);
  assert.equal(verifyMakePayWebhook(rawBody, `t=${timestamp},v1=${signature}`, 'wrong_secret', timestamp), false);
});

