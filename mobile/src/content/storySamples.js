// Original server seed copy. Compare the full entry so a shop edit to a body
// or caption is retained even when it still has the same heading.
const samples = {
  sidebarStats: [
    {value: "12.5k+", label: "Orders fulfilled"},
    {value: "4.9★", label: "Average rating"},
    {value: "100%", label: "Pure A2 ghee"},
    {value: "40+", label: "Cities served"},
  ],
  highlights: [
    {value: "A2 Protein", label: "Easier to digest", description: "Beta-casein A2 — not the A1 found in most commercial dairy."},
    {value: "Indigenous Desi", label: "Kankrej heritage", description: "One of India's oldest and hardiest cattle breeds."},
    {value: "Ayurvedic", label: "Time-honoured wellness", description: "Prized for cooking, rituals, and daily nourishment."},
  ],
  values: [
    {title: "Purity first", body: "Lab-tested batches, glass bottles, and zero adulteration — what you read on the label is what you pour."},
    {title: "Slow by design", body: "Wood-fired simmering and hand churning cannot be rushed. Patience is part of the recipe."},
    {title: "Fair to farmers", body: "We source directly from herds we know, ensuring pastoral families earn a fair share of every jar sold."},
    {title: "Transparent always", body: "Live order tracking, clear product pages, and support that answers like a neighbour would."},
  ],
  pillars: [
    {title: "Thoughtful sourcing", body: "Grass-fed A2 milk, cold-pressed oils, and pantry staples chosen for purity — not shelf appeal."},
    {title: "Slow craft", body: "Traditional methods, small batches, and patient churning for the golden clarity ghee is known for."},
    {title: "Fair pricing", body: "Premium quality without the premium markup. Rewards on every order keep loyal kitchens saving."},
    {title: "Delivered with care", body: "Live order tracking, secure checkout, and support that answers like a neighbour would."},
  ],
  mission: [
    "We work with small-batch partners who share our obsession with clarity, aroma, and honest labels. No shortcuts — just ingredients you would proudly serve at your own table.",
    "Every order earns rewards, every delivery is tracked in real time, and every product page tells you exactly what you are buying. Transparency is part of the craft.",
  ],
};

export function isStorySample(key, item, defaults) {
  if (key === "mission") {
    return defaults.mission.paragraphs.includes(item) || samples.mission.includes(item);
  }
  return [...defaults[key], ...samples[key]].some((preset) =>
    Object.keys(preset).every((field) => preset[field] === item[field])
  );
}
