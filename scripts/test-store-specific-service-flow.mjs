import assert from 'node:assert/strict';
import { readFile } from './lib/appSource.mjs';

const source = readFile('src/components/ServiceBusinessExperience.tsx');
const main = readFile('src/main.tsx');

assert.doesNotMatch(main, /ServiceBusinessExperience/,
  'the legacy laundry-only experience must never be mounted over the unified customer app');

assert.match(source, /await resolvePublicStore\(identifier\)/,
  'service storefront must use the shared store-specific public resolver');
assert.match(source, /template\.laundryPricing \|\| data\.laundryPricing \|\| data\.laundry_pricing/,
  'laundry storefront must consume the merchant-published laundry pricing configuration');
assert.match(source, /garmentUnitPrice\(selected, pricingConfig, name\)/,
  'laundry clothing cards must show the selected service price for each garment');
assert.match(source, /garment_lines: type === 'laundry'/,
  'laundry requests must save a garment-by-garment price snapshot');
assert.match(source, /service_metadata: request/,
  'service requests must persist structured service metadata for the merchant app');
assert.match(source, /identityMissing = !customerName\.trim\(\) \|\| !customerPhone\.trim\(\)/,
  'customer name and phone must be required before a public order is created');
assert.match(source, /getFulfillmentOptions\(template\)/,
  'pickup and delivery choices must come from the selected store configuration');
assert.match(source, /These clothing types and prices come directly from/,
  'customer-facing laundry copy must make store-specific pricing explicit');

// The live laundry storefront and the bottom navigation must share its
// garment cart, not the generic product drawer.
const app = readFile('src/App.tsx');
const store = readFile('src/screens/StoreScreen.tsx');
const laundry = readFile('src/components/LaundryStorefront.tsx');

assert.match(app, /screen === 'store' && laundryCartRef\.current\?\.openCart\(\)/,
  'Cart in the laundry store must route to its garment cart before the product fallback');
assert.match(app, /<button onClick=\{openNavigationCart\}[^>]*>[\s\S]*?>Cart<\/span>/,
  'the bottom Cart button must use the store-aware handler');
assert.match(app, /laundryCartRef=\{laundryCartRef\}/);
assert.match(store, /<LaundryStorefront\s+cartRef=\{props\.laundryCartRef\}/);
assert.match(laundry, /useImperativeHandle\(cartRef, \(\) => \(\{ openCart \}\)/);
assert.match(laundry, /onClick=\{openCart\}[^>]*>[\s\S]*?View Cart/,
  'the storefront shortcut must open that same garment cart');
assert.match(laundry, /setCheckoutStep\('checkout'\)\} disabled=\{!pieces\}/,
  'an empty laundry cart must not proceed to checkout');

console.log('Store-specific service storefront regression checks passed.');
