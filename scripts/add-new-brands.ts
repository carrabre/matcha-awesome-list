import { addToCategory } from "../db/helpers.js";

// New Japanese brands
const japaneseBrands = [
  { slug: "dmatcha-kyoto", label: "d:matcha Kyoto", url: "https://dmatcha.com/", description: "Wazuka farm direct-trade since 2014" },
];

// New Western brands
const westernBrands = [
  { slug: "blue-bottle-coffee", label: "Blue Bottle Coffee", url: "https://bluebottlecoffee.com/", description: "Oakland specialty coffee with Uji matcha" },
  { slug: "twinings", label: "Twinings", url: "https://www.twinings.co.uk/", description: "Britain's oldest tea company since 1706" },
  { slug: "matcha-and-co", label: "Matcha & CO", url: "https://matchaandco.com/", description: "Spanish brand with Uji ceremonial matcha" },
  { slug: "iro-matcha", label: "Iro Matcha", url: "https://iromatcha.com/", description: "Belgian brand with Kagoshima matcha" },
  { slug: "matcha-yu-tea", label: "Matcha Yu Tea", url: "https://matchayutea.com.au/", description: "Australian brand with Kyushu matcha" },
  { slug: "moon-juice", label: "Moon Juice", url: "https://moonjuice.com/", description: "Venice wellness brand with adaptogen matcha" },
  { slug: "vivid-matcha", label: "Vivid Matcha", url: "https://vividmatcha.com/", description: "UK ready-to-drink organic matcha" },
  { slug: "art-of-tea", label: "Art of Tea", url: "https://www.artoftea.com/", description: "LA specialty tea with organic matcha" },
  { slug: "wild-foods", label: "Wild Foods", url: "https://wildfoods.co/", description: "Austin superfood brand with ceremonial matcha" },
  { slug: "steeped-tea", label: "Steeped Tea", url: "https://www.mysteepedtea.com/", description: "Canadian tea company with matcha blends" },
  { slug: "avantcha", label: "AVANTCHA", url: "https://www.avantcha.com/", description: "Swiss luxury tea brand with Japanese matcha" },
  { slug: "daily-matcha-nz", label: "Daily Matcha NZ", url: "https://dailymatcha.co.nz/", description: "New Zealand matcha specialist" },
  { slug: "thea-matcha", label: "Thea Matcha", url: "https://theamatcha.com/", description: "Premium organic ceremonial matcha" },
  { slug: "matcha-kari", label: "Matcha Kari", url: "https://matchakari.com/", description: "Direct-trade organic Japanese matcha" },
  { slug: "noritual-lab", label: "Noritual Lab", url: "https://norituallab.com/", description: "Organic matcha and wellness products" },
  { slug: "totalitea", label: "TotaliTea", url: "https://totalitea.co.uk/", description: "UK specialty tea with Japanese matcha" },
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
