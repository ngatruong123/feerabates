/*
 * Add Style x Frame x Size (36) variants to Poster products via productSet.
 * Same pricing matrix as Wall Art Decor products.
 * Usage:
 *   node scripts/poster-variants.cjs <productGID>   -> just that product (test)
 *   node scripts/poster-variants.cjs ALL            -> every product_type:Poster
 */
const s = require("./shopify.js");
const fn = s.gql;

const VARIANTS = [
  // Art Print | No Frame (11 sizes)
  { style: "Art Print", frame: "No Frame", size: '8″ x 12″', price: "24.99", compare: "44.99" },
  { style: "Art Print", frame: "No Frame", size: '12″ x 16″', price: "27.99", compare: "49.99" },
  { style: "Art Print", frame: "No Frame", size: '12″ x 18″', price: "29.99", compare: "54.99" },
  { style: "Art Print", frame: "No Frame", size: '16″ x 24″', price: "34.99", compare: "59.99" },
  { style: "Art Print", frame: "No Frame", size: '18″ x 24″', price: "37.99", compare: "64.99" },
  { style: "Art Print", frame: "No Frame", size: '20″ x 30″', price: "44.99", compare: "79.99" },
  { style: "Art Print", frame: "No Frame", size: '24″ x 32″', price: "54.99", compare: "94.99" },
  { style: "Art Print", frame: "No Frame", size: '24″ x 36″', price: "59.99", compare: "104.99" },
  { style: "Art Print", frame: "No Frame", size: '30″ x 40″', price: "74.99", compare: "129.99" },
  { style: "Art Print", frame: "No Frame", size: '36″ x 48″', price: "84.99", compare: "144.99" },
  { style: "Art Print", frame: "No Frame", size: '36″ x 54″', price: "89.99", compare: "154.99" },
  // Art Print | Framed (5 sizes)
  { style: "Art Print", frame: "Framed", size: '11″ x 14″', price: "84.99", compare: "144.99" },
  { style: "Art Print", frame: "Framed", size: '12″ x 16″', price: "89.99", compare: "154.99" },
  { style: "Art Print", frame: "Framed", size: '16″ x 16″', price: "99.99", compare: "169.99" },
  { style: "Art Print", frame: "Framed", size: '16″ x 20″', price: "109.99", compare: "189.99" },
  { style: "Art Print", frame: "Framed", size: '20″ x 30″', price: "159.99", compare: "274.99" },
  // Canvas Print | No Frame (10 sizes)
  { style: "Canvas Print", frame: "No Frame", size: '8″ x 10″', price: "40.99", compare: "69.99" },
  { style: "Canvas Print", frame: "No Frame", size: '11″ x 14″', price: "49.99", compare: "84.99" },
  { style: "Canvas Print", frame: "No Frame", size: '12″ x 16″', price: "55.99", compare: "99.99" },
  { style: "Canvas Print", frame: "No Frame", size: '12″ x 18″', price: "60.99", compare: "104.99" },
  { style: "Canvas Print", frame: "No Frame", size: '16″ x 20″', price: "67.99", compare: "119.99" },
  { style: "Canvas Print", frame: "No Frame", size: '16″ x 24″', price: "78.99", compare: "134.99" },
  { style: "Canvas Print", frame: "No Frame", size: '18″ x 24″', price: "79.99", compare: "139.99" },
  { style: "Canvas Print", frame: "No Frame", size: '20″ x 30″', price: "89.99", compare: "154.99" },
  { style: "Canvas Print", frame: "No Frame", size: '24″ x 36″', price: "114.99", compare: "199.99" },
  { style: "Canvas Print", frame: "No Frame", size: '30″ x 40″', price: "174.99", compare: "299.99" },
  // Canvas Print | Framed (10 sizes)
  { style: "Canvas Print", frame: "Framed", size: '8″ x 10″', price: "63.99", compare: "109.99" },
  { style: "Canvas Print", frame: "Framed", size: '11″ x 14″', price: "77.99", compare: "134.99" },
  { style: "Canvas Print", frame: "Framed", size: '12″ x 16″', price: "84.99", compare: "144.99" },
  { style: "Canvas Print", frame: "Framed", size: '12″ x 18″', price: "94.99", compare: "164.99" },
  { style: "Canvas Print", frame: "Framed", size: '16″ x 20″', price: "104.99", compare: "179.99" },
  { style: "Canvas Print", frame: "Framed", size: '16″ x 24″', price: "114.99", compare: "199.99" },
  { style: "Canvas Print", frame: "Framed", size: '18″ x 24″', price: "119.99", compare: "204.99" },
  { style: "Canvas Print", frame: "Framed", size: '20″ x 30″', price: "134.99", compare: "229.99" },
  { style: "Canvas Print", frame: "Framed", size: '24″ x 36″', price: "169.99", compare: "289.99" },
  { style: "Canvas Print", frame: "Framed", size: '30″ x 40″', price: "219.99", compare: "374.99" },
];

function buildVariants() {
  return VARIANTS.map(v => ({
    optionValues: [
      { optionName: "Style", name: v.style },
      { optionName: "Frame", name: v.frame },
      { optionName: "Size", name: v.size },
    ],
    price: v.price,
    compareAtPrice: v.compare,
    inventoryItem: { tracked: false, requiresShipping: true },
  }));
}

const unique = (key) => [...new Map(VARIANTS.map(v => [v[key], v[key]])).keys()];
const SIZE_VALUES = [...new Set(VARIANTS.map(v => v.size))];

const productOptions = [
  { name: "Style", values: unique("style").map(n => ({ name: n })) },
  { name: "Frame", values: unique("frame").map(n => ({ name: n })) },
  { name: "Size", values: SIZE_VALUES.map(n => ({ name: n })) },
];

async function setOne(id) {
  const m = `mutation P($input: ProductSetInput!) {
    productSet(input: $input, synchronous: true) {
      product { handle variantsCount { count } }
      userErrors { field message }
    }
  }`;
  const input = { id, productOptions, variants: buildVariants() };
  const r = await fn(m, { input });
  const ue = r.productSet.userErrors;
  if (ue.length) return { id, ok: false, err: JSON.stringify(ue) };
  return { id, ok: true, handle: r.productSet.product.handle, variants: r.productSet.product.variantsCount.count };
}

(async () => {
  const arg = process.argv[2];
  if (!arg) { console.log("pass a product GID or ALL"); return; }

  let ids;
  if (arg === "ALL") {
    ids = [];
    let after = null;
    for (let i = 0; i < 5; i++) {
      const d = await fn(`{ products(first:100, query:"product_type:Poster"${after ? `, after:"${after}"` : ""}){ pageInfo{hasNextPage endCursor} edges{node{id}} } }`);
      d.products.edges.forEach(e => ids.push(e.node.id));
      if (!d.products.pageInfo.hasNextPage) break; after = d.products.pageInfo.endCursor;
    }
  } else ids = [arg];

  console.log("variants per product:", buildVariants().length);
  console.log("processing", ids.length, "product(s)");
  let ok = 0, fail = 0;
  for (const id of ids) {
    const r = await setOne(id);
    if (r.ok) { ok++; console.log("OK", r.handle, "variants:", r.variants); }
    else { fail++; console.log("FAIL", id, r.err); }
  }
  console.log(`DONE ok=${ok} fail=${fail}`);
})().catch(e => console.log("ERR", e.message));
