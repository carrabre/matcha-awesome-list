import { addToCategory } from "../db/helpers.js";

// New Japanese brands
const japaneseBrands = [
  { slug: "nakai-tea-farm", label: "Nakai Tea Farm", url: "https://nakaiteafarm.com/", description: "Wazuka organic pioneer since 1680s" },
  { slug: "ogj-matcha", label: "OGJ Matcha", url: "https://ogjmatcha.com/", description: "Direct-source Uji and Kagoshima matcha" },
];

// New Western brands
const westernBrands = [
  { slug: "anatae", label: "Anatae", url: "https://anatae.fr/", description: "French organic matcha from Nishio, Kagoshima, Shizuoka" },
  { slug: "kumiko-matcha", label: "Kumiko Matcha", url: "https://kumikomatcha.com/", description: "French organic matcha from Uji and Kyushu" },
  { slug: "matcha-matcha-uk", label: "Matcha Matcha UK", url: "https://matchamatchauk.com/", description: "UK matcha specialist" },
  { slug: "river-stone-tea", label: "River Stone Tea", url: "https://riverstonetea.com/", description: "Premium tea with Japanese matcha" },
  { slug: "tea-master-little-tokyo", label: "Tea Master Little Tokyo", url: "https://teamasterlittletokyo.com/", description: "LA Japanese tea shop with authentic matcha" },
  { slug: "wellness-matcha", label: "Wellness Matcha", url: "https://wellnessmatcha.com/", description: "Health-focused organic matcha" },
  { slug: "gui-group", label: "Gui Group", url: "https://guigroup.com/", description: "Premium tea importers" },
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
