/*
 * Create ONE draft Wall Art Decor product from a Google Drive image.
 * Sets: category, Google Shopping metafields, SEO, 36 variants (Style x Frame x Size).
 * Usage: node scripts/create-poster.cjs '<json>'
 * json = { id, title, handle, descHtml, seoTitle, seoDesc, tags:[] }
 *   - id: Google Drive file id (image is fetched by Shopify from the public download URL)
 * Prints a single JSON line: { ok, handle, productId, status, error }
 */
const s = require("./shopify.js");
const fn = s.gql || s.adminGraphQL || s.query || s.default;

const CATEGORY = 'gid://shopify/TaxonomyCategory/hg-3-4-2-1'; // Posters

const VARIANTS = [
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
  { style: "Art Print", frame: "Framed", size: '11″ x 14″', price: "84.99", compare: "144.99" },
  { style: "Art Print", frame: "Framed", size: '12″ x 16″', price: "89.99", compare: "154.99" },
  { style: "Art Print", frame: "Framed", size: '16″ x 16″', price: "99.99", compare: "169.99" },
  { style: "Art Print", frame: "Framed", size: '16″ x 20″', price: "109.99", compare: "189.99" },
  { style: "Art Print", frame: "Framed", size: '20″ x 30″', price: "159.99", compare: "274.99" },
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

function buildProductSetVariants() {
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

const SIZE_VALUES = [...new Set(VARIANTS.map(v => v.size))];
const productOptions = [
  { name: "Style", values: [{ name: "Art Print" }, { name: "Canvas Print" }] },
  { name: "Frame", values: [{ name: "No Frame" }, { name: "Framed" }] },
  { name: "Size", values: SIZE_VALUES.map(n => ({ name: n })) },
];

(async () => {
  let a;
  try { a = JSON.parse(process.argv[2]); }
  catch (e) { console.log(JSON.stringify({ ok: false, error: "bad json arg: " + e.message })); return; }

  const imgUrl = `https://drive.google.com/uc?export=download&id=${a.id}`;
  const tags = Array.from(new Set([...(a.tags || []), "Poster", "Wall Art Decor"]));

  // 1. Create product
  const input = {
    title: a.title,
    handle: a.handle,
    descriptionHtml: a.descHtml,
    productType: "Wall Art Decor",
    vendor: "Trending Coloring",
    status: "DRAFT",
    tags,
    category: CATEGORY,
    seo: { title: a.seoTitle || a.title, description: a.seoDesc || "" },
  };
  const media = [{ originalSource: imgUrl, mediaContentType: "IMAGE", alt: a.seoTitle || a.title }];

  const create = `mutation C($input: ProductInput!, $media: [CreateMediaInput!]) {
    productCreate(input: $input, media: $media) {
      product { id handle status } userErrors { field message }
    }
  }`;
  const r = await fn(create, { input, media });
  const ue = r.productCreate.userErrors;
  if (ue.length) { console.log(JSON.stringify({ ok: false, handle: a.handle, error: JSON.stringify(ue) })); return; }
  const p = r.productCreate.product;

  // 2. Set 36 variants via productSet
  const setR = await fn(`mutation P($input: ProductSetInput!) {
    productSet(input: $input, synchronous: true) {
      product { id variantsCount { count } options { id name } }
      userErrors { field message }
    }
  }`, { input: { id: p.id, productOptions, variants: buildProductSetVariants() } });
  const setUe = setR.productSet.userErrors;
  if (setUe.length) console.error('variants warn:', JSON.stringify(setUe.slice(0, 2)));
  const varCount = setR.productSet.product?.variantsCount?.count || 0;

  // Enforce option order: Style, Frame, Size
  const prod = setR.productSet.product;
  if (prod?.options) {
    const byName = {}; prod.options.forEach(o => (byName[o.name] = o.id));
    const order = ["Style", "Frame", "Size"].map(n => byName[n]).filter(Boolean).map(id => ({ id }));
    if (order.length === 3) {
      await fn(`mutation($productId:ID!,$options:[OptionReorderInput!]!){ productOptionsReorder(productId:$productId, options:$options){ userErrors{ message } } }`, { productId: prod.id, options: order });
    }
  }

  // 3. Google Shopping metafields
  const ns = 'mm-google-shopping';
  const S = 'single_line_text_field';
  const metafields = [
    { ownerId: p.id, namespace: ns, key: 'condition', value: 'new', type: S },
    { ownerId: p.id, namespace: ns, key: 'age_group', value: 'adult', type: S },
    { ownerId: p.id, namespace: ns, key: 'gender', value: 'unisex', type: S },
    { ownerId: p.id, namespace: ns, key: 'custom_product', value: 'true', type: 'boolean' },
    { ownerId: p.id, namespace: ns, key: 'google_product_category', value: '500044', type: S },
    { ownerId: p.id, namespace: 'mc-facebook', key: 'google_product_category', value: '500044', type: S },
  ];
  const mR = await fn(`mutation($m:[MetafieldsSetInput!]!){metafieldsSet(metafields:$m){userErrors{message}}}`, { m: metafields });
  const mUe = mR.metafieldsSet.userErrors;
  if (mUe.length) console.error('metafield warn:', JSON.stringify(mUe.slice(0, 2)));

  console.log(JSON.stringify({ ok: true, handle: p.handle, productId: p.id, status: p.status, variants: varCount }));
})().catch((e) => console.log(JSON.stringify({ ok: false, error: e.message })));
