import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { SHOP_SCREEN_UI } from "../../content/shopPageContent";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";

// Small line drawings keep the five categories distinct even without colour.
const marks = {
  All: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  Ghee: "M6 3h12v3H6z M7 6v2l-2 2v9q0 2 2 2h10q2 0 2-2v-9l-2-2V6 M5 12h14M5 17h14",
  Oil: "M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12z M8.5 14a3.5 3.5 0 0 0 3.5 3.5",
  Masala: "M3 12h18q-1 6-6 7v2H9v-2q-5-1-6-7z M5 12l4-4q2-2 5 0l5 4 M13 7l5-5q3-1 3 2l-5 6",
  Honey: "M3 21l9-9 M10 10l4 4q1 1 3-1l4-5q1-2-1-4t-4-1l-5 4q-2 2-1 3z M12 6l6 6 M15 4l5 5 M19 16q-3 4 0 5 3-1 0-5z",
};

export default function WebShopToolbar({
  count, inputRef, search, onSearch, pill, onChoose, onSort, sort, expanded, demo,
  onToggle, filters, onRemove, onClear, loading, children,
}) {
  return (
    <div className="zshop">
      <header className="zshop-cover">
        <img alt="" src="/atelier/pantry-1840.webp" srcSet="/atelier/pantry-900.webp 900w, /atelier/pantry-1840.webp 1840w"
          sizes="100vw" fetchPriority="high" />
        <div className="zshop-width">
          <div className="zshop-kicker">The Zeevan pantry</div>
          <h1>Our store</h1>
          <label>
            <Ionicons name="search-outline" size={19} color="currentColor" />
            <input ref={inputRef} type="search" value={search} placeholder="Search the store…"
              aria-label="Search products" maxLength={120} onChange={(event) => onSearch(event.target.value)} />
          </label>
        </div>
      </header>
      <div className="zshop-width">
        <div className="zshop-bar">
          <div className="zshop-lines" role="group" aria-label="Product categories">
            {SHOP_SCREEN_UI.collectionPills.map((name) => (
              <button type="button" key={name} aria-pressed={name === pill} onClick={() => onChoose(name)}>
                {marks[name] && <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none"
                  stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={marks[name]} /></svg>}
                {name}
              </button>
            ))}
          </div>
          <div className="zshop-actions">
            <span className="zshop-count" aria-live="polite">{loading ? "Loading…" : count + (count === 1 ? " product" : " products")}
              {demo && <small>Demo prices</small>}
            </span>
            <button type="button" aria-label="Filters" onClick={onToggle} aria-expanded={expanded} aria-controls="zeevan-filter-panel">
              <Ionicons name="options-outline" size={18} color="currentColor" />Filters{filters.length ? " (" + filters.length + ")" : ""}
            </button>
            <label>
              <select value={sort} aria-label="Sort products" onChange={(event) => onSort(event.target.value)}>
                {SHOP_SCREEN_UI.sortOptions.map(({key,label}) => <option value={key} key={key}>{label}</option>)}
              </select>
              <Ionicons name="chevron-down" size={15} color="currentColor" />
            </label>
          </div>
        </div>
        {filters.length > 0 && <div className="zshop-active">
          {filters.map(({key,label}) => <button type="button" key={key} onClick={() => onRemove(key)}>{label} ×</button>)}
          <button type="button" onClick={onClear}>Clear all</button>
        </div>}
        <div id="zeevan-filter-panel" hidden={!expanded}>{children}</div>
      </div>
    </div>
  );
}

injectWebCssOnce("zeevan-shop-tools", `
.zmarket {
  --ink:#183e2b; --muted:#576257; --line:#dfdfd3; --on:#fffdf7; --paper:#fcfaf5; --card:#fffefa; --gold:#8c571c;
  background:var(--paper); color:var(--ink); font:400 16px/1.4 ${WEB_FONT_STACK_BODY};
  padding-bottom:clamp(34px,5vw,80px); min-width:0; width:100%;
}
.zmarket[data-dark=true] { --ink:#fffaed; --muted:#d6d8c8; --line:#44584a; --on:#163d29; --paper:#14241b; --card:#1d3025; --gold:#f3ce8e; }
.zshop { scroll-margin-top:76px; }
.zmarket .zshop-width { width:90%; max-width:1260px; margin-inline:auto; }
.zshop-cover { isolation:isolate; position:relative; background:#f4e4ce; color:#173b29; overflow:hidden; }
.zshop-cover > img,.zshop-cover::after { position:absolute; inset:0; height:100%; width:100%; object-fit:cover; object-position:center 49%; z-index:-2; }
.zshop-cover::after { content:""; background:linear-gradient(92deg,#fff5e4a3 4%,#fff4df54 32%,transparent 56%); z-index:-1; }
.zshop-cover .zshop-width { padding-block:clamp(22px,2vw,35px); }
.zshop-kicker { display:flex; align-items:center; gap:12px; color:#704919; text-transform:uppercase; font-size:11px; letter-spacing:.19em; font-weight:700; }
.zshop-kicker::before { content:""; width:30px; height:1px; background:currentColor; }
.zshop h1 { font:400 clamp(46px,4.9vw,76px)/1.07 ${WEB_FONT_STACK_DISPLAY}; letter-spacing:-.052em; margin:5px 0 17px; }
.zshop-cover label { display:flex; align-items:center; gap:10px; padding-inline:17px; width:min(366px,48%);
  border-radius:32px; background:#fffef9f5; box-shadow:0 4px 16px #69432110; border:1px solid #9a794947; box-sizing:border-box; }
.zshop-cover input { min-width:0; flex:1; font:400 16px ${WEB_FONT_STACK_BODY}; background:none; border:0; color:inherit; min-height:44px; outline:none; }
.zshop-cover input::placeholder { color:#636556; }
.zshop :is(.zshop-bar,.zshop-actions,.zshop-lines,.zshop-active) { display:flex; align-items:center; gap:9px; flex-wrap:wrap; }
.zshop .zshop-bar { justify-content:space-between; padding-block:clamp(17px,1.85vw,30px); gap:14px; }
.zshop-bar button, .zshop-bar select, .zshop-active button, .zshop-filter button {
  display:inline-flex; justify-content:center; gap:8px; align-items:center; border:1px solid var(--line);
  font:600 15px ${WEB_FONT_STACK_BODY}; border-radius:30px; min-height:44px; color:inherit;
  padding-inline:17px; cursor:pointer; background:var(--card); transition:background .18s,border-color .18s;
}
.zshop-actions label { position:relative; display:flex; align-items:center; }
.zshop-actions label > :last-child { position:absolute; right:13px; pointer-events:none; }
.zshop-bar select { appearance:none; padding-right:34px; }
.zshop-count { color:var(--muted); font-size:14px; line-height:1.25; margin-right:10px; }
.zshop-count small { display:block; font-size:12px; color:var(--gold); }
.zshop-cover label:focus-within, .zmarket :is(button,select,a):focus-visible { outline:2px solid #b58230; outline-offset:3px; }
.zshop-bar :is(button,select):hover,.zshop-active button:hover { border-color:var(--ink); }
.zshop-bar :is([aria-pressed=true],[aria-expanded=true]), .zshop-filter button[aria-pressed=true], .zshop-filter .zshop-done { color:var(--on); background:var(--ink); border-color:var(--ink); }
.zshop .zshop-active, .zshop #zeevan-filter-panel:not([hidden]) { padding-bottom:18px; }
.zshop-active button { min-height:36px; font-size:14px; padding-inline:14px; }
.zshop-filter { background:var(--card); padding:18px; border:1px solid var(--line); border-radius:18px;
  display:flex; flex-wrap:wrap; align-items:end; gap:20px; }
.zshop-filter fieldset { border:none; padding:0; margin:0; min-width:0; flex:1 1 auto; display:flex; flex-wrap:wrap; gap:6px; }
.zshop-filter legend { padding:0; margin-bottom:9px; font-size:14px; font-weight:700; }
.zshop-filter fieldset button { padding-inline:12px; min-height:40px; font-size:14px; }
.zshop-filter button:hover { border-color:var(--ink); }
@media(max-width:740px) { .zshop-filter { padding:13px; gap:15px; } .zshop-filter .zshop-done { width:100%; } }
@media(max-width:1050px){
  .zmarket .zshop-width { width:94%; }
  .zshop-bar button,.zshop-bar select { padding-inline:12px; gap:6px; font-size:14px; }
  .zshop-bar select { padding-right:32px; }
}
@media(max-width:900px){
  .zshop-lines svg { display:none; }
  .zshop .zshop-lines,.zshop .zshop-actions { gap:6px; }
}
@media(max-width:740px){
  .zmarket .zshop-width { width:calc(100% - 32px); }
  .zshop .zshop-lines,.zshop .zshop-actions { width:100%; }
  .zshop-lines button { flex:1; padding-inline:4px; }
  .zshop-count { flex:1; margin:0; font-size:13px; }
  .zshop .zshop-bar { gap:10px; padding-block:14px; }
  .zshop-bar button,.zshop-bar select { min-height:40px; }
}
@media(max-width:600px){
  .zshop-cover .zshop-width { padding-block:23px 17px; }
  .zshop-cover > img { object-position:45% center; }
  .zshop-cover::after { background:linear-gradient(90deg,#fff1dcee,#fff1dcc9 40%,transparent 68%); }
  .zshop h1 { font-size:clamp(35px,9.5vw,48px); margin:6px 0 22px; }
  .zshop-kicker { font-size:9px; gap:7px; letter-spacing:.15em; }
  .zshop-kicker::before { width:18px; }
  .zshop-cover label { width:100%; }
}
@media(max-width:360px) {
  .zshop h1 { font-size:32px; }
  .zshop-lines button { font-size:13px; padding-inline:2px; }
  .zshop-actions button,.zshop-actions select { font-size:13px; padding-left:9px; }
  .zshop-actions button { padding-right:9px; }
  .zshop .zshop-count small { font-size:11px; }
}
@media(min-width:981px) and (max-height:780px) {
  .zshop-cover .zshop-width { padding-block:14px; }
  .zshop h1 { font-size:49px; margin:3px 0 11px; }
  .zshop-cover input { min-height:40px; }
  .zshop .zshop-bar { padding-block:15px; }
}
`);
