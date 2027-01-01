import { afterWebSignIn } from "./webPaths";
import { Platform } from "react-native";
import {
  isDeliveryLocationConfirmed,
  loadDeliveryConfirmedAt,
} from "../services/deliveryLocationCache";

/**
 * After sign-in / register on native: show Find Location when delivery spot
 * isn't confirmed yet. Web restores a permitted destination after sign-in.
 */
export async function resetNavigationAfterAuth(navigation, user, params) {
  if (Platform.OS === "web") {
    navigation.reset({ index: 0, routes: [afterWebSignIn(user, params)] });
    return;
  }

  const confirmedAt = await loadDeliveryConfirmedAt();
  const route = isDeliveryLocationConfirmed(confirmedAt) ? "Home" : "FindLocation";
  navigation.reset({ index: 0, routes: [{ name: route }] });
}
