import React from "react";
import { LEGAL_PAGES } from "../content/appContent";
import { StoreLegal } from "../components/store/entry";

export default function LegalDocumentScreen({ navigation, route }) {
  const terms = route.name === "Terms";
  return <StoreLegal navigation={navigation} doc={terms ? LEGAL_PAGES.terms : LEGAL_PAGES.privacy}
    icon={terms ? "document-text-outline" : "shield-checkmark-outline"} />;
}
