// Local, in-memory examples only. Do not seed these prices or quantities into the store.
export const LOCAL_DEMO_PRODUCTS = [
  {
    id: "demo-ghee", name: "A2 Desi Cow Ghee", category: "Ghee", unit: "1 L",
    price: 1150, variants: [{ label: "1 L", price: 1150 }, { label: "500 ml", price: 600 }],
    pageEyebrow: "Traditional bilona",
    description: "Curd is churned into butter and gently heated until golden. Spoon the grainy ghee over hot khichdi or brush it onto a fresh rotli.",
  },
  {
    id: "demo-oil", name: "Cold-Pressed Oil", category: "Oil", unit: "1 L",
    price: 310, variants: [{ label: "1 L", price: 310 }, { label: "500 ml", price: 160 }],
    description: "A fragrant cooking oil for everyday use. Heat a little with mustard seeds, cumin and curry leaves for a simple dal tadka.",
  },
  {
    id: "demo-masala", name: "Fresh Ground Masala", category: "Masala", unit: "200 g",
    price: 110,
    description: "Whole spices ground in small batches for a warm, aromatic finish. Add a pinch to sabzi, dal or a slow-cooked curry.",
  },
  {
    id: "demo-honey", name: "Haldar Honey", category: "Honey", unit: "500 g",
    price: 350,
    description: "Smooth golden honey with a touch of earthy turmeric. Stir it into warm milk, drizzle it over toast or swirl it through curd.",
  },
].map((product, homeOrder) => ({
  ...product, homeOrder, brand: "Zeevan", stockQty: 10, isLocalDemo: true, badgeText: "Demo",
}));
