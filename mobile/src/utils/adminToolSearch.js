// Related terms are shared by the sidebar and the keyboard picker.
const toolTerms = {
  AdminOrders: "order tracking buyer ઓર્ડર ऑर्डर",
  AdminCustomers: "clients buyers ગ્રાહક ग्राहक",
  AdminProducts: "items catalog sku માલ પ્રોડક્ટ उत्पाद",
  AdminAddProduct: "create item new product",
  AdminPrices: "price rate mrp ભાવ કિંમત दाम भाव",
  AdminInventory: "warehouse available stock sku inventory સ્ટોક માલ स्टॉक",
  AdminStockIn: "receive inventory goods inward",
  AdminStockOut: "issue inventory goods outward",
  AdminCounter: "pos checkout invoice walk in bill બિલ बिल",
  AdminStoreSelling: "sales offline",
  AdminDispatch: "ship delivery parcel",
  AdminRiders: "courier delivery drivers",
  AdminCash: "cod payment collection",
  AdminAnalytics: "sales performance reports",
  AdminReturns: "refunds exchanges",
  AdminCoupons: "discount promo offer",
  AdminSupport: "tickets help queries",
  AdminHomeView: "website landing page hero banners",
  AdminHomeSections: "homepage collections featured sections",
  AdminUsers: "members permissions admins",
};

function words(text) {
  return String(text || "").toLowerCase().replace(/[-_–—/]+/g, " ").replace(/\s+/g, " ").trim();
}

export function toolScore(entry, query) {
  const q = words(query);
  if (!q) return 1;
  const label = words(entry.label);
  if (label === q) return 100;
  if (label.startsWith(q)) return 85;
  if (label.includes(q)) return 65;
  const haystack = [label, entry.group, entry.hint, toolTerms[entry.key]].map(words).join(" ");
  const terms = q.split(" ");
  if (!terms.every((word) => haystack.includes(word))) return 0;
  return terms.every((word) => label.includes(word)) ? 55 : 25;
}

export function searchTools(entries, query) {
  return entries.map((entry) => ({ entry, score: toolScore(entry, query) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ entry }) => entry);
}
