// Teste pentru public/nostr.js — semnături Schnorr, evenimente, validare. Rulare: npm test
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('../public/nostr.js');
const N = globalThis.TronulNostr;

test('semnătură Schnorr BIP-340: semnează și verifică', async () => {
  const sk = N.unhex('0000000000000000000000000000000000000000000000000000000000000003');
  const msg = N.unhex('0000000000000000000000000000000000000000000000000000000000000000');
  const { sig, pubkey } = await N.schnorrSign(msg, sk, N.unhex('00'.repeat(32)));
  assert.equal(pubkey, 'f9308a019258c31049344f85f89d5229b531c845836f99b08601f113bce036f9');
  assert.ok(await N.schnorrVerify(sig, msg, pubkey));
  assert.ok(!(await N.schnorrVerify(sig, N.unhex('01' + '00'.repeat(31)), pubkey)));
});

test('eveniment de raport: dovadă de lucru, expirare, citire', async () => {
  const ev = await N.makeEvent({ k: 'ok', i: 'n123456' });
  assert.equal(ev.kind, N.KIND);
  assert.ok(ev.tags.some(t => t[0] === 't' && t[1] === N.TAG));
  assert.ok(ev.tags.some(t => t[0] === 'expiration'));
  assert.ok(ev.id.startsWith('000'));
  const r = await N.readEvent(ev);
  assert.equal(r.type, 'ok'); assert.equal(r.toilet, 'n123456');
});

test('toaletă nouă: id derivat din poziție, nume curățat, doar în SEE și Elveția', async () => {
  const ev = await N.makeEvent({ k: 'new', la: 44.43612, lo: 26.10273, f: 1, n: 'WC <b>Parc</b>' });
  const r = await N.readEvent(ev);
  assert.equal(r.type, 'new'); assert.equal(r.toilet, N.newId(44.43612, 26.10273));
  assert.equal(r.fee, 1); assert.equal(r.name, 'WC bParc/b');
  const far = await N.makeEvent({ k: 'new', la: 40.71, lo: -74.0 });
  assert.equal(await N.readEvent(far), null);
});

test('evenimente invalide sunt respinse', async () => {
  const ev = await N.makeEvent({ k: 'ok', i: 'n1' });
  assert.equal(await N.readEvent({ ...ev, content: JSON.stringify({ k: 'ok', i: 'n2' }) }), null); // id nu mai corespunde
  assert.equal(await N.readEvent({ ...ev, sig: 'ab'.repeat(64) }), null);
  assert.equal(await N.readEvent(ev, Math.floor(Date.now() / 1000) + 2 * N.TTL), null); // expirat
  const bad = await N.makeEvent({ k: 'explode', i: 'n1' });
  assert.equal(await N.readEvent(bad), null);
});

test('rapoartele pentru toaletele din surse oficiale sunt acceptate', async () => {
  await import('../public/nostr.js');
  const N = globalThis.TronulNostr;
  for (const i of ['sc_pmb_universitate', 'ss1_toalete-6']) assert.equal((await N.readEvent(await N.makeEvent({ k: 'ok', i })))?.toilet, i);
});
