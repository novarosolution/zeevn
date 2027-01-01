import React, { useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import CustomerScreenShell from "../components/CustomerScreenShell";
import BottomNavBar from "../components/BottomNavBar";
import KankregScrollPage from "../components/kankreg/KankregScrollPage";
import { KankregPageWrap } from "../components/kankreg/KankregPageChrome";
import KankregCustomerPageHeader from "../components/kankreg/KankregCustomerPageHeader";
import { StoreLink } from "../components/kankreg/StoreLink";
import { LEGAL_PAGES } from "../content/appContent";
import { useTheme } from "../context/ThemeContext";
import { useKankregLayout } from "../theme/kankregBreakpoints";
import { customerScrollFill } from "../theme/screenLayout";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../theme/webTypography";
import { injectWebCssOnce } from "../utils/injectWebCssOnce";
import { webHref } from "../navigation/webPaths";

injectWebCssOnce("zv-legal-styles", `
.zv-legal {--forest:#1d402f;--line:#e3dece;--card:#fffefa;--gold:#906023;
  font:500 16px/1.7 ${WEB_FONT_STACK_BODY};color:#43493f;
  width:100%;display:grid;grid-template-columns:minmax(220px, .8fr) minmax(0, 2.2fr);
  gap:clamp(24px,4vw,70px);align-items:start;padding-bottom:36px}
.zv-legal[data-dark=true]{--forest:#f6f4e9;--line:#3f5348;--card:#1d2a24;--gold:#eac594;color:#d4dbd1}
.zv-legal nav{position:sticky;top:106px;border:1px solid var(--line);background:var(--card);border-radius:18px;
  padding:18px;max-height:calc(100dvh - 135px);overflow:auto}
.zv-legal :is(summary,strong){font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);font-weight:700}
.zv-legal summary{cursor:pointer;padding:8px 0}
.zv-legal ol{list-style:none;padding:0;margin:12px 0 0;counter-reset:topic}
.zv-legal li{counter-increment:topic}
.zv-legal button::before{content:counter(topic,decimal-leading-zero);color:var(--gold);font-size:13px;font-variant-numeric:tabular-nums}
.zv-legal button{border:0;background:none;padding:10px 0;cursor:pointer;font:600 15px/1.5 ${WEB_FONT_STACK_BODY};
  text-align:left;color:var(--forest);width:100%;display:flex;gap:12px;align-items:baseline}
.zv-legal button:hover{text-decoration:underline;text-underline-offset:4px}
.zv-legal article{max-width:72ch}
.zv-legal p{margin:0;overflow-wrap:anywhere}
.zv-legal article>p{font-size:clamp(17px,1.5vw,20px);color:var(--forest)}
.zv-legal section{padding:22px 0;border-bottom:1px solid var(--line)}
.zv-legal h2{scroll-margin-top:110px;margin:0 0 8px;color:var(--forest);font:600 clamp(23px,2vw,29px)/1.23 ${WEB_FONT_STACK_DISPLAY}}
.zv-legal a{margin-top:16px;display:inline-flex;min-height:44px;align-items:center;gap:10px;font-weight:700;color:var(--forest);text-underline-offset:4px}
.zv-legal[data-compact=true]{grid-template-columns:100%;gap:20px}
.zv-legal[data-compact=true] nav{position:static;padding:9px 18px;max-height:none}
`);

export default function LegalDocumentScreen({ navigation, route }) {
  const { isDark } = useTheme();
  const { isMd, isLg, showMobileWebTabBar } = useKankregLayout();
  const compact = !isMd && !isLg;
  const terms = route.name === "Terms";
  const doc = terms ? LEGAL_PAGES.terms : LEGAL_PAGES.privacy;
  const other = terms ? "Privacy" : "Terms";
  const sections = useRef([]);
  const menu = useRef(null);

  function showSection(index) {
    const heading = sections.current[index];
    if (!heading) return;
    if (menu.current) menu.current.open = false;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
  }

  const contents = (
    <ol>
      {doc.sections.map(({ title }, index) => (
        <li key={title}><button type="button" onClick={() => showSection(index)}>{title}</button></li>
      ))}
    </ol>
  );

  return (
    <CustomerScreenShell>
      <KankregScrollPage scrollVariant="page" style={customerScrollFill}>
        <KankregPageWrap>
          <KankregCustomerPageHeader eyebrow={doc.eyebrow} title={doc.title} subtitle={doc.updated}
            navigation={navigation} showBack={compact} />
          <div className="zv-legal" data-dark={isDark} data-compact={compact}>
            <nav aria-label="On this page">
              {compact ? <details ref={menu}><summary>On this page</summary>{contents}</details>
                : <><strong>On this page</strong>{contents}</>}
            </nav>
            <article>
              <p>{doc.intro}</p>
              {doc.sections.map(({ title, body }, index) => (
                <section key={title}>
                  <h2 tabIndex={-1} ref={(el) => { sections.current[index] = el; }}>{title}</h2>
                  <p>{body}</p>
                </section>
              ))}
              <StoreLink href={webHref(other)} onNavigate={() => navigation.navigate(other)}>
                {terms ? LEGAL_PAGES.privacy.title : LEGAL_PAGES.terms.title}
                <Ionicons name="arrow-forward" color="currentColor" size={17} />
              </StoreLink>
            </article>
          </div>
        </KankregPageWrap>
      </KankregScrollPage>
      {showMobileWebTabBar && <BottomNavBar />}
    </CustomerScreenShell>
  );
}
