import { WEB_PATHS } from "./src/navigation/webPaths";
import React, { useEffect } from "react";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import {
  flushPendingNavigationActions,
  navigationRef,
} from "./src/navigation/navigationRef";
import * as ExpoLinking from "expo-linking";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as SplashScreen from "expo-splash-screen";
import { ToastProvider } from "./src/context/ToastContext";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import AppNavigator from "./src/navigation/AppNavigator";
import { applyWebPremiumChrome, injectWebDocumentMeta, webRootStyle } from "./src/theme/web";
import { initWebFonts } from "./src/theme/webFonts";
import { updateWebRouteSeo } from "./src/utils/webSeo";
import DeferredHeavyProviders from "./src/bootstrap/DeferredHeavyProviders";
import { deferAfterFirstPaint } from "./src/utils/deferAfterFirstPaint";

SplashScreen.preventAutoHideAsync().catch(() => {});

const safeAreaRootStyle = { flex: 1, width: "100%" };

const linking = {
  prefixes: [ExpoLinking.createURL("/")],
  config: {
    screens: WEB_PATHS,
  },
};

function WebBodySync() {
  const { colors, isDark } = useTheme();
  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const apply = () => {
      applyWebPremiumChrome(isDark, colors.background);
    };
    return deferAfterFirstPaint(apply, { timeoutMs: 1200 });
  }, [colors.background, isDark]);
  return null;
}

function ThemedStatusBar() {
  const { isDark } = useTheme();
  return <StatusBar style={isDark ? "light" : "dark"} />;
}

function WebRouteSeoSync({ navReady }) {
  useEffect(() => {
    if (!navReady || !navigationRef?.addListener) return undefined;

    const sync = () => {
      if (!navigationRef.isReady?.()) return;
      const route = navigationRef.getCurrentRoute();
      updateWebRouteSeo(route?.name || "Home", {
        productId: route?.params?.productId,
        productName: route?.params?.name,
      });
    };

    sync();
    const unsub = navigationRef.addListener("state", sync);
    return () => {
      if (typeof unsub === "function") unsub();
    };
  }, [navReady]);

  return null;
}

// The HTML splash paints before Metro starts. It never waits on catalog or auth requests.
function dismissWebStartup() {
  if (typeof document === "undefined") return;
  const splash = document.getElementById("zv-start");
  if (!splash || splash.hasAttribute("data-ready")) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    splash.remove();
    return;
  }
  // Allow the sprout to open on a cached reload without delaying interaction.
  const delay = Math.max(0, 520 - performance.now());
  splash.style.transitionDelay = `${delay}ms`;
  splash.inert = true;
  splash.setAttribute("data-ready", "");
  window.setTimeout(() => splash.remove(), delay + 320);
}

function AppNavigationShell() {
  const [navReady, setNavReady] = React.useState(false);

  return (
    <>
      <WebBodySync />
      <WebRouteSeoSync navReady={navReady} />
      <ThemedStatusBar />
      <NavigationContainer
        documentTitle={{ enabled: false }}
        ref={navigationRef}
        linking={linking}
        onReady={() => {
          dismissWebStartup();
          setNavReady(true);
          flushPendingNavigationActions();
        }}
      >
        <AppNavigator navigationRef={navigationRef} navReady={navReady} />
      </NavigationContainer>
    </>
  );
}

/** Web entry — no @expo-google-fonts in bundle; fonts load async with `display=swap`. */
export default function App() {
  useEffect(() => {
    injectWebDocumentMeta();
    SplashScreen.hideAsync().catch(() => {});
    initWebFonts();
  }, []);

  return (
    <SafeAreaProvider style={safeAreaRootStyle}>
      <View style={webRootStyle}>
        <ThemeProvider>
          <ToastProvider>
            <DeferredHeavyProviders>
              <AppNavigationShell />
            </DeferredHeavyProviders>
          </ToastProvider>
        </ThemeProvider>
      </View>
    </SafeAreaProvider>
  );
}
