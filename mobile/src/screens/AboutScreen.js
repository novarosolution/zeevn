import React, { useEffect, useState } from "react";
import { Platform } from "react-native";
import CustomerScreenShell from "../components/CustomerScreenShell";
import { getWebHeaderHeight } from "../theme/web";
import BottomNavBar from "../components/BottomNavBar";
import KankregScrollPage from "../components/kankreg/KankregScrollPage";
import { StoreAbout } from "../components/store/entry";
import { DEFAULT_HOME_VIEW_CONFIG, getHomeViewConfig } from "../services/productService";
import { resolveAboutPageDisplay } from "../utils/homeViewMedia";
import { useKankregLayout } from "../theme/kankregBreakpoints";

export default function AboutScreen({ navigation }) {
  const { width, showMobileWebTabBar } = useKankregLayout();
  const [aboutSection, setAboutSection] = useState(DEFAULT_HOME_VIEW_CONFIG.aboutSection);

  useEffect(() => {
    let cancelled = false;
    getHomeViewConfig()
      .then((config) => {
        if (!cancelled && config?.aboutSection) {
          setAboutSection(config.aboutSection);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const about = resolveAboutPageDisplay(aboutSection);

  // The app has its own About page (parallax photo hero, stats, gallery, values, the craft timeline and a closing call to action).
  if (Platform.OS !== "web") {
    return (
      <StoreAbout
        navigation={navigation}
        about={about}
        onShop={() => navigation.navigate("Shop")}
        onContact={() => navigation.navigate("Support")}
      />
    );
  }

  const WebStoryPage = require("../components/about/WebStoryPage.web").default;
  return (
    <CustomerScreenShell>
      <KankregScrollPage scrollVariant="page"
        contentContainerStyle={{ paddingTop: getWebHeaderHeight(width) + 1, paddingHorizontal: 0, gap: 0 }}>
        <WebStoryPage about={about} navigation={navigation} />
      </KankregScrollPage>
      {showMobileWebTabBar && <BottomNavBar />}
    </CustomerScreenShell>
  );
}
