"use strict";
/* Node logic/syntax tests for the single-file Tapstack rebuild. Run: node test.js */
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let n = 0; const ok = (cond, msg) => { assert(cond, msg); n++; console.log("ok -", msg); };

// Single-file / no external deps
ok(!/<script[^>]+src=/i.test(html), "no external script");
const markup = html.split("<script>")[0];
ok(!/<link[^>]+href="(?!data:)/i.test(markup), "builder page: no external stylesheet/font link (data-URI favicon allowed)");
ok(!/https:\/\/(cdn|fonts|unpkg|jsdelivr)/i.test(html), "no CDN references");
ok(html.includes("HK$149"), "pricing HK$149 present");
ok(html.includes("中文") && html.includes("WhatsApp enquiry"), "bilingual zh/en present");
ok(!html.includes("85200000000") && !html.includes("wa.me/8520000"), "no placeholder WhatsApp number shipped");
ok(!/cordium/i.test(html), "no third-party publish flow");

// Extract + syntax-check + run core (no DOM in sandbox)
const m = html.match(/<script>([\s\S]*?)<\/script>/);
ok(!!m, "inline script found");
new vm.Script(m[1]); ok(true, "script syntax valid");
const sandbox = {}; vm.createContext(sandbox); vm.runInContext(m[1], sandbox);
const C = sandbox.__tapstackCore;
ok(C && typeof C.buildStandalone === "function", "core exported for tests");

// WhatsApp validation
ok(C.normaliseWhatsApp("9123 4567") === "91234567", "HK 8-digit accepted");
ok(C.normaliseWhatsApp("+852 9123 4567") === "91234567", "852 prefix accepted");
ok(C.normaliseWhatsApp("00000000") === null, "placeholder zeros rejected");
ok(C.normaliseWhatsApp("12345678") === null, "12345678 rejected");
ok(C.normaliseWhatsApp("912345") === null, "short number rejected");
ok(C.normaliseWhatsApp("") === null, "empty number rejected");
ok(C.waLink("91234567", "你好") === "https://wa.me/85291234567?text=" + encodeURIComponent("你好"), "wa.me link built + encoded");
ok(C.waLink("00000000") === null, "no wa link for placeholder");

// Instagram + escaping
ok(C.igLink("@shop.hk") === "https://instagram.com/shop.hk", "IG handle cleaned");
ok(C.igLink("bad handle!") === null, "bad IG handle rejected");
ok(C.esc('<script>alert("x")</script>') === "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;", "HTML escaped");

// Validation + services cap
ok(JSON.stringify(C.validate({ name: "", whatsapp: "91234567" })) === '["name"]', "missing name flagged");
ok(JSON.stringify(C.validate({ name: "A", whatsapp: "00000000" })) === '["whatsapp"]', "bad whatsapp flagged");
ok(C.validate({ name: "A", whatsapp: "91234567", instagram: "a.b" }).length === 0, "valid state passes");
ok(C.cleanServices([{name:"a",price:"1"},{name:""},{name:"b"},{name:"c"},{name:"d"}]).length === 3, "services capped at 3, blanks dropped");

// Standalone page generation
const page = C.buildStandalone({
  name: '<b>阿晴</b> Makeup', tagline: "新娘妝", whatsapp: "91234567",
  instagram: "ching.makeup.hk", location: "荔枝角", colour: "rose",
  services: [{ name: "新娘化妝", price: "HK$3,800 起" }],
  faqQ: "要幾早預約？", faqA: "提前 3 個月"
}, "zh");
ok(page.startsWith("<!DOCTYPE html>"), "standalone is a full HTML doc");
ok(!page.includes("<b>阿晴</b>") && page.includes("&lt;b&gt;"), "shop name escaped in standalone");
ok(page.includes("https://wa.me/85291234567"), "standalone has WhatsApp CTA");
ok(page.includes("HK$3,800") && page.includes("要幾早預約"), "standalone has price + FAQ");
ok(page.includes("HK$149") && page.includes("冇月費"), "standalone states one-time pricing");
ok(!/<script/i.test(page), "standalone needs no JavaScript");
const pageEn = C.buildStandalone({ name: "Alan", whatsapp: "98765432", colour: "nope", services: [] }, "en");
ok(pageEn.includes("WhatsApp enquiry") && pageEn.includes("no monthly fee"), "English standalone + colour fallback");

const pageGal=C.buildStandalone({name:"A",whatsapp:"91234567",colour:"teal",services:[],photos:["data:image/jpeg;base64,AAAA","javascript:alert(1)"]},"zh");
ok(pageGal.includes('class="gallery"')&&pageGal.includes("data:image/jpeg"),"gallery photos in standalone");
ok(!pageGal.includes("javascript:"),"non-image photo rejected");

// --- Hosted-URL-ready export: slug, meta, canonical placeholder ---
ok(C.slugify("Ching Makeup HK!") === "ching-makeup-hk", "slugify ascii name");
ok(C.slugify("Café Lumière") === "cafe-lumiere", "slugify strips accents");
ok(C.validSlug("ching-makeup") && !C.validSlug("-bad-") && !C.validSlug("ab") && !C.validSlug("admin"), "slug validation + reserved words");
ok(C.effectiveSlug({ slug: "My Shop!", name: "X" }) === "my-shop", "explicit slug wins");
ok(C.effectiveSlug({ name: "阿晴", instagram: "ching.makeup.hk" }) === "ching-makeup-hk", "slug falls back to IG handle for Chinese name");
ok(C.effectiveSlug({ name: "阿晴" }) === "my-shop", "slug honest fallback");
ok(C.canonicalUrl({ slug: "ching-makeup" }) === "https://tapstack.example/ching-makeup/", "canonical placeholder host + slug");
ok(C.canonicalUrl({ slug: "ching-makeup" }, "https://tapstack.hk/") === "https://tapstack.hk/ching-makeup/", "canonical host replaceable when hosting decided");
const hosted = C.buildStandalone({ name: "阿晴 Makeup", tagline: "新娘妝", whatsapp: "91234567", slug: "ching-makeup",
  location: "荔枝角", services: [{ name: "新娘化妝", price: "HK$3,800 起" }] }, "zh");
ok(hosted.includes('<link rel="canonical" href="https://tapstack.example/ching-makeup/">'), "standalone canonical placeholder");
ok(hosted.includes('property="og:title"') && hosted.includes('property="og:description"') && hosted.includes('property="og:url"'), "standalone Open Graph meta");
ok(hosted.includes('name="description"') && hosted.includes("新娘化妝 HK$3,800"), "standalone meta description from real services");
ok(!/<script/i.test(hosted), "hosted standalone still zero-JS");

// --- WhatsApp enquiry deep link with service + date ---
const shop = { name: "阿晴 Makeup", whatsapp: "91234567" };
const enq = C.enquiryLink(shop, { type: "查檔期", service: "新娘化妝", date: "2027-01-09" }, "zh");
ok(enq.startsWith("https://wa.me/85291234567?text="), "enquiry is a real wa.me deep link");
const enqText = decodeURIComponent(enq.split("?text=")[1]);
ok(enqText.includes("阿晴 Makeup") && enqText.includes("服務：新娘化妝") && enqText.includes("日期：2027-01-09") && enqText.includes("查檔期"), "enquiry message carries shop/type/service/date");
ok(!C.enquiryMessage(shop, { date: "2027-02-30" }, "zh").includes("2027-02-30"), "impossible date dropped from enquiry");
ok(C.enquiryLink({ name: "X", whatsapp: "00000000" }, {}, "zh") === null, "no enquiry link for placeholder number");

// --- Real directory data model ---
ok(C.cleanListing({ name: "假店", whatsapp: "" }) === null, "listing without real WhatsApp rejected");
ok(C.cleanListing({ name: "", whatsapp: "91234567" }) === null, "nameless listing rejected");
let dir = C.upsertListing([], { name: "阿晴 Makeup", whatsapp: "9123 4567", category: "化妝師", location: "荔枝角",
  instagram: "ching.makeup.hk", services: [{ name: "新娘化妝", price: "HK$3,800 起" }], photos: ["data:image/jpeg;base64,AAAA", "javascript:x"] });
ok(dir.length === 1 && dir[0].slug === "ching-makeup-hk" && dir[0].whatsapp === "91234567" && dir[0].area === "荔枝角" && dir[0].photos.length === 1, "listing cleaned + normalised");
dir = C.upsertListing(dir, { name: "阿晴 Makeup", whatsapp: "91234567", category: "化妝師", instagram: "ching.makeup.hk", tagline: "更新咗", services: [{ name: "新娘化妝", price: "HK$3,800 起" }] });
ok(dir.length === 1 && dir[0].tagline === "更新咗", "upsert dedupes by slug");
dir = C.upsertListing(dir, { name: "Alan Photo", whatsapp: "98765432", category: "攝影師", location: "觀塘", slug: "alan-photo",
  services: [{ name: "人像拍攝", price: "HK$980" }] });
ok(dir.length === 2, "second real listing added");
ok(C.searchListings(dir, { q: "新娘" }).length === 1, "search matches service");
ok(C.searchListings(dir, { q: "觀塘" })[0].slug === "alan-photo", "search matches area");
ok(C.searchListings(dir, { category: "化妝師" }).length === 1, "category filter over real listings");
ok(C.searchListings(dir, { q: "唔存在" }).length === 0, "search no-match is empty, not fictional filler");
ok(C.searchListings([], { q: "" }).length === 0, "empty directory stays empty");
ok(C.parseListings("{corrupt").length === 0 && C.parseListings('[{"name":"x"}]').length === 0, "corrupt/invalid persisted listings dropped");
ok(C.parseListings(JSON.stringify(dir)).length === 2, "persisted listings round-trip");
ok(C.removeListing(dir, "alan-photo").length === 1, "listing removable");

// --- No fictional directory / fake enquiry left in the page ---
for (const fake of ["Mia Makeup", "Ken Photo", "花見小店", "Corner Cafe", "Yuki Beauty", "Studio Lumen",
                    "示範提交查詢", "示範商戶", "1,284", "tapstack.hk/mia-makeup"])
  ok(!html.includes(fake), "fictional content removed: " + fake);
ok(html.includes("目錄暫時未有真實商戶加入"), "honest empty-directory state present");
ok(html.includes("tapstack-directory-v1"), "directory persists locally");
ok(html.includes("用 WhatsApp 查詢") && html.includes("leadService") && html.includes("leadDate"), "enquiry UI = WhatsApp deep link with service/date");

// --- Merchant onboarding: one action -> listing + directory + export/hosted page ---
const merchant = { name: "阿晴 Makeup", tagline: "新娘妝", whatsapp: "9123 4567", category: "化妝師",
  location: "荔枝角", instagram: "ching.makeup.hk", colour: "rose",
  services: [{ name: "新娘化妝", price: "HK$3,800 起" }],
  faqs: [{ id: "booking", q: "要幾早預約？", a: "提前 3 個月", on: true }],
  photos: ["data:image/jpeg;base64,AAAA"] };
const check = C.onboardingChecklist(merchant);
ok(check.filter(c => c.required).every(c => c.done), "checklist: required steps done for valid merchant");
ok(check.find(c => c.id === "slug").slug === "ching-makeup-hk", "checklist shows effective slug");
ok(C.onboardingChecklist({ name: "", whatsapp: "00000000" }).filter(c => c.required && c.done).length === 0,
   "checklist: placeholder merchant not ready");
const created = C.createListing([], merchant, "zh", { now: "2026-12-23T14:35:00.000Z" });
ok(created.ok && !created.isUpdate, "onboarding creates new listing");
ok(created.listings.length === 1 && created.listing.whatsapp === "91234567" &&
   created.listing.area === "荔枝角" && created.listing.updatedAt === "2026-12-23T14:35:00.000Z",
   "created listing normalised + timestamped");
ok(created.directory.anchor === "shop-ching-makeup-hk" && created.directory.source === "local",
   "directory entry anchor + honest local source");
ok(created.exportPage.filename === "ching-makeup-hk.html" && created.exportPage.placeholderHost === true &&
   created.exportPage.canonicalUrl === "https://tapstack.example/ching-makeup-hk/",
   "export filename + placeholder host flagged honestly");
ok(created.exportPage.html.includes("阿晴 Makeup") && created.exportPage.html.includes("HK$3,800") &&
   created.exportPage.html.includes("要幾早預約") && created.exportPage.html.includes("https://wa.me/85291234567"),
   "export/hosted page carries name, price, FAQ, WhatsApp CTA");
ok(created.whatsappLink.startsWith("https://wa.me/85291234567?text="), "onboarding returns WhatsApp enquiry link");
ok(C.searchListings(created.listings, { q: "荔枝角" }).length === 1, "created listing is searchable in directory");
ok(C.parseListings(JSON.stringify(created.listings))[0].faqs.length === 1,
   "listing FAQs survive local persistence round-trip");
const rebuilt = C.buildStandalone(C.listingToState(created.listing), "zh");
ok(rebuilt.includes("荔枝角") && rebuilt.includes("要幾早預約"), "hosted page rebuilt from persisted listing is complete");
const updated = C.createListing(created.listings, { ...merchant, tagline: "更新咗" }, "zh", {});
ok(updated.ok && updated.isUpdate && updated.listings.length === 1 && updated.listing.tagline === "更新咗",
   "re-onboarding same shop updates, no duplicate");
const conflict = C.createListing(created.listings,
  { name: "另一間店", whatsapp: "98765432", slug: "ching-makeup-hk" }, "zh", {});
ok(!conflict.ok && conflict.errors[0] === "slug-conflict", "slug collision with different WhatsApp refused, not overwritten");
ok(created.listings[0].name === "阿晴 Makeup", "conflict attempt leaves original listing untouched");
const invalid = C.createListing([], { name: "假店", whatsapp: "00000000" }, "zh", {});
ok(!invalid.ok && invalid.errors.includes("whatsapp") && !invalid.listing, "placeholder WhatsApp cannot onboard");
const realHost = C.createListing([], merchant, "en", { host: "https://tapstack.hk" });
ok(realHost.exportPage.placeholderHost === false &&
   realHost.exportPage.canonicalUrl === "https://tapstack.hk/ching-makeup-hk/",
   "real host swaps in cleanly when hosting is decided");
for (const ui of ["createListing", "onboardCheck", "onboardDone", "viewPage", "gotoDir",
                  "完成開店：建立 listing＋目錄＋專頁", "tapstack-onboarding-v1",
                  "只存喺呢部機", "data-view"])
  ok(html.includes(ui), "onboarding UI present: " + ui);
ok(!html.includes("addToDir"), "fragmented add-to-directory button replaced by onboarding flow");

console.log(`\nPASS ${n} checks`);
