// The editorial photos represent these specific packs. Other products keep their catalog media.
const packs = {
  ghee: /^(?:zeevan )?a2 (?:desi )?cow ghee$/i,
  tel: /^(?:zeevan )?cold[ -]pressed (?:oil|tel)$/i,
  masala: /^(?:zeevan )?fresh[ -]ground masala$/i,
  honey: /^(?:zeevan )?haldar honey$/i,
};

export function packScene(product, variant = product?.unit) {
  const title = String(product?.name || "").split(" — ")[0].trim();
  const scene = Object.keys(packs).find((key) => packs[key].test(title));
  if (!scene || (product?.brand && !/^zeevan$/i.test(product.brand))) return "";
  const size = String(variant || "").toLowerCase().replace(/\s+/g, "");
  if (!size || size === "1pc") return scene;
  if (scene === "ghee" || scene === "tel") {
    if (size === "500ml" || size === "0.5l") return scene + "-500";
    return /^(1l|1litre|1liter|1000ml)$/.test(size) ? scene : "";
  }
  return size === (scene === "honey" ? "500g" : "200g") ? scene : "";
}

export function scenePhoto(key, small = false) {
  return key ? `/atelier/${key}-${small ? 480 : 1152}.webp` : "";
}

export const films = {
  farm: {
    id: "farm", title: "A morning on the farm", duration: "0:11",
    description: "A family walks through fields in the morning light. Cows feed in the shade, then graze in open pasture.",
  },
  bilona: {
    id: "bilona", title: "The making of bilona ghee", duration: "0:11",
    description: "A farmer milks a cow. A wooden churn spins in curd. Golden ghee drips slowly from a spoon.",
  },
};
