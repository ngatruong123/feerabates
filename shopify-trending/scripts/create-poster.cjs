/*
 * Create ONE draft Poster product from a Google Drive image.
 * Usage: node scripts/create-poster.cjs '<json>'
 * json = { id, title, handle, descHtml, seoTitle, seoDesc, tags:[], price:"19.99" }
 *   - id: Google Drive file id (image is fetched by Shopify from the public download URL)
 * Prints a single JSON line: { ok, handle, productId, collections, error }
 */
const s = require("./shopify.js");
const fn = s.gql || s.adminGraphQL || s.query || s.default;

(async () => {
  let a;
  try { a = JSON.parse(process.argv[2]); }
  catch (e) { console.log(JSON.stringify({ ok: false, error: "bad json arg: " + e.message })); return; }

  const imgUrl = `https://drive.google.com/uc?export=download&id=${a.id}`;
  const tags = Array.from(new Set([...(a.tags || []), "Poster"]));
  const input = {
    title: a.title,
    handle: a.handle,
    descriptionHtml: a.descHtml,
    productType: "Poster",
    vendor: "Trending Coloring",
    status: "DRAFT",
    tags,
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

  // price on default variant
  const vd = await fn(`{ product(id:"${p.id}"){ variants(first:1){edges{node{id}}} } }`);
  const vid = vd.product.variants.edges[0].node.id;
  await fn(
    `mutation($pid:ID!,$v:[ProductVariantsBulkInput!]!){ productVariantsBulkUpdate(productId:$pid, variants:$v){ userErrors{message} } }`,
    { pid: p.id, v: [{ id: vid, price: String(a.price || "24.99") }] }
  );

  console.log(JSON.stringify({ ok: true, handle: p.handle, productId: p.id, status: p.status }));
})().catch((e) => console.log(JSON.stringify({ ok: false, error: e.message })));
