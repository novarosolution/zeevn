import React, { useEffect, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { searchTools } from "../../utils/adminToolSearch";
import { useAdminChrome } from "../../theme/adminLayout";
import { WEB_FONT_STACK_BODY } from "../../theme/webTypography";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";

injectWebCssOnce("zv-tools", `
.zv-tools {
  border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:20px;
  padding:0;width:min(620px,94vw);max-width:94vw;overflow:hidden;
  box-shadow:0 18px 75px #0f2c2260;font:500 15px/1.45 ${WEB_FONT_STACK_BODY};
}
.zv-tools::backdrop {background:#132d2490;backdrop-filter:blur(3px)}
.zv-tools-search,.zv-tools-option,.zv-tools-status {display:flex;align-items:center;gap:13px}
.zv-tools-search {padding:10px 12px 10px 20px;border-bottom:1px solid var(--line)}
.zv-tools-search input {flex:1;min-width:0;height:40px;outline:none;font:inherit;font-size:17px;color:inherit;background:none;border:none}
.zv-tools-search button {display:grid;place-items:center;cursor:pointer;border:none;background:none;color:inherit;border-radius:12px;height:42px;width:42px}
.zv-tools-search button:hover,.zv-tools-option[aria-selected=true] {background:var(--on);color:var(--highlight)}
.zv-tools-status {padding:10px 20px 6px;justify-content:space-between;color:var(--quiet);font-size:13px}
.zv-tools-list {max-height:min(55dvh,490px);overflow-y:auto;padding:0 8px 8px;overscroll-behavior:contain;scroll-padding:8px}
.zv-tools-option {padding:11px 12px;cursor:pointer;border-radius:12px;scroll-margin:4px}
.zv-tools-option strong {display:block;font-size:15px}
.zv-tools-option small {display:block;font-size:13px;opacity:.82}
.zv-tools-option .zv-tool-group {margin-left:auto;font-size:12px;font-weight:600}
.zv-tools-empty {padding:20px;text-align:center}
@media (max-width:560px) {.zv-tools .zv-tool-group,.zv-tools-keys{display:none}.zv-tools-status{padding-left:16px}.zv-tools-option{padding:10px 8px}}
`);

export default function AdminCommandPalette({ visible, entries, onPick, onClose }) {
  const c = useAdminChrome();
  const dialog = useRef(null);
  const search = useRef(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const rows = useMemo(() => searchTools(entries, query), [entries, query]);
  useEffect(() => {
    if (!visible) return undefined;
    const node = dialog.current;
    setQuery("");
    setActive(0);
    node.showModal();
    search.current?.focus();
    return () => node.close();
  }, [visible]);

  if (!visible) return null;
  const pick = (entry) => {
    if (!entry) return;
    onClose();
    onPick(entry);
  };
  function keyDown(e) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter") {
      e.preventDefault();
      pick(rows[active]);
      return;
    }
    if (!rows.length || !["ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    const index = (active + (e.key === "ArrowUp" ? -1 : 1) + rows.length) % rows.length;
    setActive(index);
    dialog.current.querySelectorAll('[role="option"]')[index]?.scrollIntoView({ block: "nearest" });
  }

  return (
    <dialog ref={dialog} className="zv-tools" aria-label="Admin tools"
      style={{ "--ink": c.ink, "--paper": c.card, "--quiet": c.inkSoft, "--line": c.line,
        "--on": c.linkOnBg, "--highlight": c.linkOnText }}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="zv-tools-search">
        <Ionicons name="search-outline" size={21} color={c.inkSoft} />
        <input ref={search} type="text" role="combobox" aria-label="Search tools" aria-expanded="true"
          aria-controls="zv-tools-list" aria-autocomplete="list" autoComplete="off"
          aria-activedescendant={rows.length ? "zv-tool-" + active : undefined}
          value={query} placeholder="Search orders, stock, customers…"
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            dialog.current?.querySelector('[role="listbox"]')?.scrollTo(0, 0);
          }} onKeyDown={keyDown} />
        <button type="button" aria-label="Close search" onClick={onClose}>
          <Ionicons name="close" size={22} color={c.ink} />
        </button>
      </div>
      <div className="zv-tools-status">
        <span role="status">{rows.length} {rows.length === 1 ? "result" : "results"}</span>
        <span className="zv-tools-keys">↑ ↓ to move · Enter to open · Esc to close</span>
      </div>
      <div className="zv-tools-list" role="listbox" id="zv-tools-list" aria-label="Matching tools">
        {rows.map((entry, index) => (
          <div key={entry.key} id={"zv-tool-" + index} role="option" aria-selected={active === index}
            className="zv-tools-option" onPointerMove={() => setActive(index)} onClick={() => pick(entry)}>
            <Ionicons name={entry.icon || "grid-outline"} size={20} color={active === index ? c.linkOnText : c.inkSoft} />
            <div><strong>{entry.label}</strong><small>{entry.hint}</small></div>
            <span className="zv-tool-group">{entry.group}</span>
          </div>
        ))}
      </div>
      {!rows.length && <div className="zv-tools-empty">No matching tool. Try “orders” or “stock”.</div>}
    </dialog>
  );
}
