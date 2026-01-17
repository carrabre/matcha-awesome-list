import { addToCategory } from "../db/helpers.js";

// New Japanese brands from sitemap
const japaneseBrands = [
  { slug: "ikkyu-tea", label: "IKKYU Tea", url: "https://ikkyutea.com/", description: "Uji matcha specialist" },
  { slug: "naoki-matcha", label: "Naoki Matcha", url: "https://naokimatcha.com/", description: "Premium Kagoshima matcha" },
  { slug: "aiya-europe", label: "Aiya Europe", url: "https://www.aiya-europe.com/", description: "European arm of Aiya matcha" },
  { slug: "zen-wonders", label: "Zen Wonders Matcha", url: "https://zenwonders.com/", description: "Japanese tea and matcha" },
  { slug: "matcha-moon", label: "Matcha Moon", url: "https://matchamoon.com/", description: "Organic Uji matcha" },
  { slug: "hattori-tea-farm", label: "Hattori Tea Farm", url: "https://hattoriteafarm.com/", description: "Shizuoka family tea farm" },
  { slug: "kyoto-obubu", label: "Kyoto Obubu Tea Farms", url: "https://obubutea.com/", description: "Wazuka tea farm experience" },
  { slug: "nakamura-tokichi-honten", label: "Nakamura Tokichi Honten", url: "https://www.tokichi.jp/en", description: "Historic Uji tea house since 1854" },
  { slug: "kitao-matcha", label: "Kitao Matcha", url: "https://kitaomatcha.com/", description: "Kyoto traditional matcha" },
  { slug: "kobayashi-tea-farm", label: "Kobayashi Tea Farm", url: "https://kobayashiteafarm.com/", description: "Shizuoka organic tea farm" },
  { slug: "kimikura-tea", label: "KIMIKURA Tea", url: "https://kimikura.co.jp/", description: "Shizuoka matcha since 1883" },
  { slug: "sugimoto-tea", label: "Sugimoto Tea Company", url: "https://sugimototeacompany.com/", description: "Shizuoka tea since 1946" },
  { slug: "premium-health-japan", label: "Premium Health Japan", url: "https://premiumhealthjapan.com/", description: "Japanese organic matcha" },
  { slug: "sazen-tea", label: "Sazen Tea", url: "https://www.sazentea.com/", description: "Kyoto matcha and teaware" },
];

// New Western brands from sitemap
const westernBrands = [
  { slug: "t2-tea", label: "T2 Tea", url: "https://www.t2tea.com/", description: "Australian tea retailer with matcha" },
  { slug: "sencha-naturals", label: "Sencha Naturals", url: "https://senchanaturals.com/", description: "Matcha and green tea mints" },
  { slug: "gotcha-matcha", label: "Gotcha Matcha", url: "https://gotchamatcha.com/", description: "US matcha brand" },
  { slug: "matcha-lab", label: "Matcha Lab", url: "https://matchalab.com/", description: "Premium matcha products" },
  { slug: "tea-pristine", label: "Tea Pristine", url: "https://teapristine.com/", description: "Chinese matcha producer" },
  { slug: "the-tea-makers", label: "The Tea Makers", url: "https://theteamakers.co.uk/", description: "UK tea company" },
  { slug: "ssanggye-tea", label: "Ssanggye Tea", url: "https://ssanggyetea.com/", description: "Korean organic tea" },
  { slug: "aprika-life", label: "Aprika Life", url: "https://aprikalife.com/", description: "Health-focused matcha" },
  { slug: "kettl", label: "Kettl", url: "https://kettl.co/", description: "Brooklyn Japanese tea specialist" },
  { slug: "icha-tea", label: "ICHA TEA", url: "https://ichatea.com/", description: "Premium matcha brand" },
  { slug: "pure-matcha", label: "Pure Matcha", url: "https://purematcha.com/", description: "Organic ceremonial matcha" },
  { slug: "zen-green-tea", label: "Zen Green Tea", url: "https://zengreentea.com.au/", description: "Australian matcha brand" },
  { slug: "aki-matcha", label: "AKI Matcha", url: "https://akimatcha.com/", description: "Direct-source Japanese matcha" },
  { slug: "organic-burst", label: "Organic Burst", url: "https://www.organicburst.com/", description: "UK superfoods with matcha" },
  { slug: "matcha-zen", label: "Matcha Zen", url: "https://matchazen.com/", description: "Premium organic matcha" },
  { slug: "paru-tea", label: "PARU Tea", url: "https://paru.co/", description: "Premium matcha and tea" },
  { slug: "matcha-factory", label: "Matcha Factory", url: "https://matchafactory.com/", description: "Direct-import matcha" },
  { slug: "mighty-leaf", label: "Mighty Leaf", url: "https://www.mightyleaf.com/", description: "US tea company with matcha" },
  { slug: "milia-matcha", label: "Milia Matcha", url: "https://miliamatcha.com/", description: "Boutique matcha brand" },
  { slug: "perfect-ted", label: "PerfectTed", url: "https://perfectted.com/", description: "UK matcha energy drinks" },
  { slug: "matcha-dna", label: "Matcha DNA", url: "https://matchadna.com/", description: "Ceremonial matcha brand" },
  { slug: "matcha-ninja", label: "Matcha Ninja", url: "https://matchaninja.com/", description: "Australian organic matcha" },
  { slug: "man-eating-tiger", label: "Man Eating Tiger", url: "https://maneatingtiger.com/", description: "Brooklyn matcha café" },
  { slug: "hello-matcha", label: "Hello Matcha", url: "https://hellomatcha.com/", description: "Premium matcha products" },
  { slug: "matchaful", label: "Matchaful", url: "https://matchaful.com/", description: "NYC matcha café and brand" },
  { slug: "nami-matcha", label: "Nami Matcha", url: "https://namimatcha.com/", description: "Direct-trade Uji matcha" },
  { slug: "osulloc", label: "O'sulloc", url: "https://www.osulloc.com/", description: "Korean premium green tea" },
  { slug: "cha-cha-matcha", label: "Cha Cha Matcha", url: "https://chachamatcha.com/", description: "NYC matcha café chain" },
  { slug: "matcha-com", label: "Matcha.com", url: "https://matcha.com/", description: "Online matcha retailer" },
  { slug: "clevr-blends", label: "Clevr Blends", url: "https://clevrblends.com/", description: "Oat milk matcha lattes" },
  { slug: "green-caffeine", label: "Green Caffeine", url: "https://greencaffeine.com/", description: "Matcha-based energy" },
  { slug: "aiya-america", label: "Aiya America", url: "https://www.aiya-america.com/", description: "US arm of Aiya matcha" },
  { slug: "bird-blend-tea", label: "Bird & Blend Tea Co.", url: "https://birdandblendtea.com/", description: "UK creative tea blends" },
  { slug: "clearspring", label: "Clearspring", url: "https://www.clearspring.co.uk/", description: "UK organic Japanese foods" },
  { slug: "harney-sons", label: "Harney & Sons", url: "https://www.harney.com/", description: "NY fine tea company" },
  { slug: "littlefoot-matcha", label: "Littlefoot Matcha", url: "https://littlefootmatcha.com/", description: "Premium matcha brand" },
  { slug: "sunday-natural", label: "Sunday Natural/Yoshi En", url: "https://www.sunday.de/", description: "German natural products" },
  { slug: "rockys-matcha", label: "Rocky's Matcha", url: "https://rockysmatcha.com/", description: "Organic ceremonial matcha" },
  { slug: "preferred-matcha", label: "Preferred Matcha Tea", url: "https://preferredmatchatea.com/", description: "Premium matcha company" },
];

console.log("Adding Japanese brands...");
for (const brand of japaneseBrands) {
  addToCategory("japanese", brand.slug, brand.label, brand.url, brand.description);
}

console.log("\nAdding Western brands...");
for (const brand of westernBrands) {
  addToCategory("western", brand.slug, brand.label, brand.url, brand.description);
}

console.log("\nDone!");
