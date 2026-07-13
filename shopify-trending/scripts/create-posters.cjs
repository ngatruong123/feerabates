// Create missing poster products by duplicating an existing poster (keeps 71 variants/pricing/template),
// then setting SEO title/desc/tags/SKU and uploading optimized images (design + mockups) from Google Drive.
const { gql } = require('./shopify.js');
const { execSync } = require('child_process');
const fs = require('fs');
const https = require('https');

const KOI = 'gid://shopify/Product/10494791549247';
const TOKEN = () => fs.readFileSync('/tmp/gd-token.txt', 'utf8').trim();
const media = require('/tmp/missing-media.json');
const sleep = ms => new Promise(r => setTimeout(r, ms));

const META = {
  'poster-1': {
    title: 'Sunset Surfer Wave Retro Wall Art Decor',
    handle: 'sunset-surfer-wave-retro-art-poster',
    sku: 'poster-1', themeTag: 'ptheme-travel',
    tags: ['Poster', 'ptheme-travel', 'surf wall art', 'ocean poster', 'sunset wave art', 'coastal decor', 'retro screen print'],
    desc: 'Catch the perfect wave with this retro screen-print style poster of a lone surfer dropping into a glowing sunset swell. Bold indigo waves and a burning orange sun bring warm coastal energy to any space — perfect for beach houses, surf shacks, or a bright gallery wall. Printed on premium archival paper, with framed and canvas options available.'
  },
  'poster-2': {
    title: 'Mediterranean Coast Floral Archway Wall Art Decor',
    handle: 'mediterranean-coast-floral-archway-art-poster',
    sku: 'poster-2', themeTag: 'ptheme-travel',
    tags: ['Poster', 'ptheme-travel', 'mediterranean wall art', 'coastal poster', 'italian riviera art', 'amalfi coast', 'floral archway'],
    desc: 'A dreamy view of the Mediterranean coastline framed by a blossoming stone archway, painted in rich oil-style brushwork. Terracotta rooftops, turquoise water, and cascading pink flowers capture the romance of the Italian Riviera — a warm, escapist piece for living rooms, hallways, or a travel-inspired gallery wall. Premium archival print with framed and canvas options.'
  },
  'poster-3': {
    title: 'Summer Aperitivo Still Life Wall Art Decor',
    handle: 'summer-aperitivo-still-life-art-poster',
    sku: 'poster-3', themeTag: 'ptheme-coffee-kitchen',
    tags: ['Poster', 'ptheme-coffee-kitchen', 'kitchen wall art', 'food still life', 'aperitivo art', 'aperol spritz poster', 'mediterranean summer'],
    desc: 'A sun-drenched aperitivo spread — creamy burrata, ripe cherries, a chilled Aperol spritz, and fresh olives — rendered as a vibrant summer still life. Warm light and painterly color make it a mouth-watering centerpiece for kitchens, dining rooms, and cozy cafés. Premium archival print, available framed or on canvas.'
  },
  'poster-48': {
    title: 'Duck with Toilet Paper Funny Bathroom Wall Art Decor',
    handle: 'duck-toilet-paper-funny-bathroom-art-poster',
    sku: 'poster-48', themeTag: 'ptheme-animals',
    tags: ['Poster', 'ptheme-animals', 'funny bathroom art', 'duck wall art', 'toilet humor', 'quirky poster', 'bathroom decor'],
    desc: 'A cheeky white duck balancing a roll of toilet paper on its head — painterly, absurd, and guaranteed to get a laugh. This quirky portrait is the perfect tongue-in-cheek accent for bathrooms, powder rooms, or anywhere that could use a smile. Premium archival print with framed and canvas options.'
  }
};

function driveDownload(id, out) {
  return new Promise((res, rej) => {
    function go(url) {
      https.get(url, { headers: { Authorization: 'Bearer ' + TOKEN() } }, r => {
        if (r.statusCode >= 300 && r.headers.location) return go(r.headers.location);
        if (r.statusCode !== 200) return rej(new Error('drive dl ' + r.statusCode));
        const w = fs.createWriteStream(out); r.pipe(w); w.on('finish', () => { w.close(); res(); });
      }).on('error', rej);
    }
    go('https://www.googleapis.com/drive/v3/files/' + id + '?alt=media&supportsAllDrives=true');
  });
}

async function stageAndCreate(productId, filePath, filename, alt) {
  const su = await gql(`mutation($i:[StagedUploadInput!]!){stagedUploadsCreate(input:$i){stagedTargets{url resourceUrl parameters{name value}} userErrors{message}}}`,
    { i: [{ resource: 'IMAGE', filename, mimeType: 'image/jpeg', httpMethod: 'POST' }] });
  if (su.stagedUploadsCreate.userErrors.length) throw new Error(JSON.stringify(su.stagedUploadsCreate.userErrors));
  const t = su.stagedUploadsCreate.stagedTargets[0];
  const fParams = t.parameters.map(p => `-F ${JSON.stringify(p.name + '=' + p.value)}`).join(' ');
  execSync(`curl -s -X POST ${JSON.stringify(t.url)} ${fParams} -F "file=@${filePath}"`, { stdio: 'ignore' });
  const cm = await gql(`mutation($id:ID!,$m:[CreateMediaInput!]!){productCreateMedia(productId:$id,media:$m){media{id} mediaUserErrors{message}}}`,
    { id: productId, m: [{ originalSource: t.resourceUrl, alt, mediaContentType: 'IMAGE' }] });
  const ue = cm.productCreateMedia.mediaUserErrors;
  if (ue && ue.length) throw new Error('createMedia: ' + JSON.stringify(ue));
}

async function run(key) {
  const m = META[key], md = media[key];
  console.log('\n=== ' + key + ' -> ' + m.title + ' ===');
  // 1. duplicate koi (no images, draft)
  const dup = await gql(`mutation($id:ID!,$t:String!){productDuplicate(productId:$id,newTitle:$t,newStatus:DRAFT,includeImages:false){newProduct{id} userErrors{message}}}`,
    { id: KOI, t: m.title });
  if (dup.productDuplicate.userErrors.length) throw new Error(JSON.stringify(dup.productDuplicate.userErrors));
  const pid = dup.productDuplicate.newProduct.id;
  console.log('  duplicated ->', pid);
  await sleep(2000);
  // 2. update handle, desc, tags, seo, category, product type
  const up = await gql(`mutation($p:ProductInput!){productUpdate(input:$p){product{id} userErrors{message}}}`,
    { p: { id: pid, handle: m.handle, productType: 'Wall Art Decor', category: 'gid://shopify/TaxonomyCategory/hg-3-4-2-1', descriptionHtml: '<p>' + m.desc + '</p>', tags: [...m.tags, 'Wall Art Decor'], seo: { title: m.title, description: m.desc.slice(0, 155) } } });
  if (up.productUpdate.userErrors.length) console.log('  update warn', JSON.stringify(up.productUpdate.userErrors));
  // 2b. Google Shopping metafields
  const ns = 'mm-google-shopping', S = 'single_line_text_field';
  const mf = [
    { ownerId: pid, namespace: ns, key: 'condition', value: 'new', type: S },
    { ownerId: pid, namespace: ns, key: 'age_group', value: 'adult', type: S },
    { ownerId: pid, namespace: ns, key: 'gender', value: 'unisex', type: S },
    { ownerId: pid, namespace: ns, key: 'custom_product', value: 'true', type: 'boolean' },
    { ownerId: pid, namespace: ns, key: 'google_product_category', value: '500044', type: S },
    { ownerId: pid, namespace: 'mc-facebook', key: 'google_product_category', value: '500044', type: S },
  ];
  const mr = await gql(`mutation($m:[MetafieldsSetInput!]!){metafieldsSet(metafields:$m){userErrors{message}}}`, { m: mf });
  if (mr.metafieldsSet.userErrors.length) console.log('  metafield warn', JSON.stringify(mr.metafieldsSet.userErrors.slice(0, 2)));
  // 3. SKU on all variants
  const vq = await gql(`query($id:ID!){product(id:$id){variants(first:100){edges{node{id}}}}}`, { id: pid });
  const vids = vq.product.variants.edges.map(e => e.node.id);
  const vin = vids.map(id => ({ id, inventoryItem: { sku: m.sku } }));
  const sk = await gql(`mutation($pid:ID!,$v:[ProductVariantsBulkInput!]!){productVariantsBulkUpdate(productId:$pid,variants:$v){userErrors{message}}}`, { pid, v: vin });
  if (sk.productVariantsBulkUpdate.userErrors.length) console.log('  sku warn', JSON.stringify(sk.productVariantsBulkUpdate.userErrors.slice(0,2)));
  console.log('  updated meta + SKU on', vids.length, 'variants');
  // 4. images: design first, then mockups
  const imgs = [md.design].concat(md.mockups);
  for (let i = 0; i < imgs.length; i++) {
    const n = i + 1;
    const raw = '/tmp/pimg-raw';
    const opt = `/tmp/pimg-${n}.jpg`;
    await driveDownload(imgs[i].id, raw);
    // optimize: max 1600px long side, jpeg q82
    execSync(`sips -Z 1600 -s format jpeg -s formatOptions 82 ${raw} --out ${opt}`, { stdio: 'ignore' });
    const kb = Math.round(fs.statSync(opt).size / 1024);
    const filename = `${m.handle}-${n}.jpg`;
    const alt = n === 1 ? m.title : `${m.title} – preview ${n}`;
    await stageAndCreate(pid, opt, filename, alt);
    process.stdout.write(`  img ${n}/${imgs.length} (${kb}KB) `);
    await sleep(400);
  }
  console.log('\n  DONE ' + key + ' -> product ' + pid.split('/').pop() + ' (DRAFT)');
  return pid;
}

(async () => {
  const keys = process.argv.slice(2);
  for (const k of keys) { try { await run(k); } catch (e) { console.error('FAILED', k, e.message); } }
})();
