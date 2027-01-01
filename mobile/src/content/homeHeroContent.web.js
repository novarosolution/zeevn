/**
 * Web hero assets — wide farm scenes and smaller product crops for the stacked phone layout.
 */
export {
  WEB_HERO_WIDE_RATIO,
  WEB_HERO_TEL_WIDE_RATIO,
  WEB_HERO_MASALA_WIDE_RATIO,
  WEB_HERO_TEL_PORTRAIT_RATIO,
  WEB_HERO_MASALA_PORTRAIT_RATIO,
  WEB_HERO_HONEY_WIDE_RATIO,
  WEB_HERO_HONEY_PORTRAIT_RATIO,
  WEB_HERO_PRODUCT_RATIO,
  WEB_HERO_PORTRAIT_RATIO,
  WEB_HERO_PHONE_MAX_HEIGHT,
  WEB_HERO_PHONE_MAX_VH,
  resolvePhoneHeroFrameHeight,
  HOME_HERO_PACKAGING,
  HOME_WEB_INTRO,
} from "./homeHeroContent.shared";

export const HOME_HERO_ASSETS = {
  get webWide() {
    return require("../../assets/farm-desktop-ghee.webp");
  },
  get webTelWide() {
    return require("../../assets/farm-desktop-tel.webp");
  },
  get webMasalaWide() {
    return require("../../assets/farm-desktop-masala.webp");
  },
  get webHoneyWide() {
    return require("../../assets/farm-desktop-honey.webp");
  },
  get packagingMobile() {
    return require("../../assets/farm-phone-ghee.webp");
  },
  get telMobile() {
    return require("../../assets/farm-phone-tel.webp");
  },
  get masalaMobile() {
    return require("../../assets/farm-phone-masala.webp");
  },
  get honeyMobile() {
    return require("../../assets/farm-phone-honey.webp");
  },
};
