import React, { useEffect, useRef } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";
import { ACCOUNT_LINKS, webHref } from "../../navigation/webPaths";
import { StoreLink } from "./StoreLink";

injectWebCssOnce("zv-section-head", `
.zv-section {
  --ink:#193a2b;--quiet:#625e51;--line:#e6e4da;--soft:#ecf1e8;
  color:var(--ink);width:100%;min-width:0;max-width:100%;flex:none;
  padding:clamp(4px,1vw,14px) 0 clamp(12px,1.6vw,23px);
  font:500 16px/1.5 ${WEB_FONT_STACK_BODY};
}
.zv-section[data-dark=true] {--ink:#f6f2e9;--quiet:#c3cbc3;--line:#44534b;--soft:#314739}
.zv-acct-nav {display:flex;align-items:center;gap:6px;overflow-x:auto;scrollbar-width:thin;
  padding:3px 3px 12px;border-bottom:1px solid var(--line);margin-bottom:clamp(18px,2.4vw,32px)}
.zv-acct-nav a,.zv-section .zv-return {
  display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:0 14px;
  min-height:42px;white-space:nowrap;font-size:15px;font-weight:600;color:inherit;text-decoration:none;
  border-radius:24px;flex:none;border:none;background:none;cursor:pointer;font-family:inherit;
}
.zv-acct-nav a:hover {background:var(--soft)}
.zv-acct-nav a[aria-current] {background:#244b37;color:white}
.zv-section[data-dark=true] .zv-acct-nav a[aria-current] {background:#ede2c1;color:#17392b}
.zv-section .zv-return {padding:0 3px;min-height:36px;margin-bottom:8px}
.zv-section .zv-return:hover {text-decoration:underline}
.zv-section-row {display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px}
.zv-section-title {flex:1 1 240px;min-width:0}
.zv-section-title small {font-size:11px;letter-spacing:.16em;text-transform:uppercase;font-weight:700;color:var(--quiet)}
.zv-section-title h1 {margin:0;letter-spacing:-.035em;font:600 clamp(30px,3vw,46px)/1.14 ${WEB_FONT_STACK_DISPLAY};color:inherit}
.zv-section-title small+h1 {margin-top:6px}
.zv-section-title p {max-width:62ch;font-size:clamp(15px,1.4vw,17px);margin:8px 0 0;color:var(--quiet)}
.zv-section-side {max-width:100%;min-width:0;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
@media(max-width:600px){.zv-acct-nav a{font-size:14px;padding:0 12px}}
`);

export default function WebPageHeader({ title, eyebrow, subtitle, navigation: suppliedNavigation, showBack = true, onBack, right }) {
  const { name } = useRoute();
  const stack = useNavigation();
  const navigation = suppliedNavigation || stack;
  const { isDark } = useTheme();
  const active = name === "EditProfile" ? "Profile" : name;
  const account = ACCOUNT_LINKS.some(([key]) => key === active);
  const nav = useRef(null);
  useEffect(() => {
    const el = nav.current?.querySelector("[aria-current]");
    if (!el) return;
    nav.current.scrollLeft = Math.max(0, el.offsetLeft - nav.current.clientWidth / 2 + el.offsetWidth / 2);
  }, [active]);
  return (
    <header className="zv-section" data-dark={isDark}>
      {account && (
        <nav className="zv-acct-nav" ref={nav} aria-label="My account">
          {ACCOUNT_LINKS.map(([key, label, icon]) => (
            <StoreLink key={key} href={webHref(key)} aria-current={active === key ? "page" : undefined}
              onNavigate={() => navigation.navigate(key)}>
              <Ionicons name={icon} size={17} color="currentColor" />{label}
            </StoreLink>
          ))}
        </nav>
      )}
      {showBack && (onBack || (!account && navigation?.canGoBack?.())) && (
        <button className="zv-return" type="button" onClick={onBack || (() => navigation.goBack())}>
          <Ionicons name="arrow-back" size={17} color="currentColor" /> Back
        </button>
      )}
      <div className="zv-section-row">
        <div className="zv-section-title">
          {eyebrow && !account && eyebrow !== title ? <small>{eyebrow}</small> : null}
          <h1>{title}</h1>
          {subtitle && subtitle !== title ? <p>{subtitle}</p> : null}
        </div>
        {right ? <div className="zv-section-side">{right}</div> : null}
      </div>
    </header>
  );
}
