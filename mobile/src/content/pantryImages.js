import { Platform } from "react-native";

export const pantryImages = Platform.OS === "web" ? {
  ghee: require("../../assets/pantry-ghee.webp"),
  tel: require("../../assets/pantry-tel.webp"),
  masala: require("../../assets/pantry-masala.webp"),
  honey: require("../../assets/pantry-honey.webp"),
} : {};
