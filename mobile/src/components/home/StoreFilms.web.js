import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useIsFocused } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { films } from "../../content/storeMedia";
import { StoreLink } from "../kankreg/StoreLink";

export function FilmButton({ film, variant = "card" }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const modal = useRef(null);
  const focused = useIsFocused();
  useEffect(() => {
    if (!open) return;
    if (!focused) setOpen(false);
    else modal.current?.showModal();
  }, [open, focused]);

  const poster = film.poster || "/atelier/" + film.id + ".webp";
  return (
    <>
      <button type="button" className={"zfilm zfilm-" + variant} aria-label={"Watch " + film.title}
        aria-haspopup="dialog" onClick={() => { setFailed(false); setOpen(true); }}>
        {variant !== "link" && <img alt="" src={poster} loading="lazy" />}
        <span className="zfilm-play"><Ionicons name="play" size={variant === "card" ? 19 : 13} color="currentColor" /></span>
        {variant === "card" && <><span className="zfilm-title">{film.title}</span><small>{film.duration}</small></>}
        {variant === "link" && "Watch film"}
      </button>
      {open && createPortal(
        <dialog className="zfilm-dialog" aria-label={film.title} ref={modal}
          onClose={() => setOpen(false)} onClick={e => { if (e.target === modal.current) modal.current.close(); }}>
          <header>
            <span>{film.title}</span>
            <button type="button" aria-label="Close video" onClick={() => modal.current.close()}>
              <Ionicons name="close-outline" size={25} color="currentColor" />
            </button>
          </header>
          {failed ? <div role="alert">Couldn’t load this film. <button type="button" onClick={() => setFailed(false)}>Try again</button></div>
            : <video controls playsInline autoPlay muted poster={poster} aria-label={film.description}
                src={film.src || "/atelier/" + film.id + ".mp4"} onError={() => setFailed(true)} />}
        </dialog>, document.body
      )}
    </>
  );
}

export function StoreFilms({ navigation, isDark }) {
  return (
    <section className="zfilms" data-dark={isDark} aria-label="Short films">
      <header>
        <h2>From farm to spoon</h2>
        <StoreLink href="/about" onNavigate={() => navigation.navigate("About")}>
          Our story <Ionicons name="arrow-forward" size={17} color="currentColor" />
        </StoreLink>
      </header>
      <div>{Object.values(films).map(film => <FilmButton key={film.id} film={film} />)}</div>
    </section>
  );
}

injectWebCssOnce("zeevan-films", `
.zfilms { color:#173d2a; width:100%; max-width:1360px; margin:auto; font:500 16px ${WEB_FONT_STACK_BODY}; }
.zfilms[data-dark=true] { color:#fff8ea; }
.zfilms header, .zfilm-dialog header { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.zfilms header { margin-bottom:18px; flex-wrap:wrap; }
.zfilms h2 { font:600 clamp(25px,3.3vw,46px)/1.1 ${WEB_FONT_STACK_DISPLAY}; letter-spacing:-.047em; margin:0; }
.zfilms a { display:flex; align-items:center; gap:7px; text-decoration:none; font-size:15px; color:inherit; font-weight:700; min-height:40px; }
.zfilms a:hover { text-decoration:underline; }
.zfilms > div { display:grid; grid-template-columns:1fr 1fr; gap:clamp(14px,2vw,28px); }
.zfilm, .zfilm-dialog button { display:inline-flex; align-items:center; cursor:pointer; border:none;
  background:none; padding:0; font:inherit; position:relative; color:inherit; }
.zfilm:focus-visible, .zfilm-dialog button:focus-visible { outline:3px solid #bf8734; outline-offset:3px; }
.zfilm img, .zfilm-card::before { position:absolute; inset:0; height:100%; width:100%; object-fit:cover; z-index:-2; }
.zfilm-card::before { content:""; z-index:-1; background:linear-gradient(transparent 24%,rgba(16,20,8,.77)); }
.zfilm-play { display:grid; place-items:center; color:#163d29; width:30px; height:30px; padding-left:2px;
  background:#fffdf6; border-radius:100%; box-sizing:border-box; flex:none; }
.zfilm-link { gap:9px; min-height:44px; font-size:16px; font-weight:700; }
.zfilm-link .zfilm-play { border:1px solid #163d2975; background:#fffdf670; }
.zfilm-link:hover .zfilm-play { background:#163d29; color:#fff; }
.zfilm-card { isolation:isolate; background:#2b3525; aspect-ratio:1.84; border-radius:21px;
  width:100%; justify-content:start; align-items:end; min-width:0; overflow:hidden;
  color:white; padding:clamp(16px,2vw,32px); gap:14px; box-sizing:border-box; text-align:left; }
.zfilm-card .zfilm-play { width:46px; height:46px; }
.zfilm-title { font:500 clamp(21px,1.95vw,32px)/1.12 ${WEB_FONT_STACK_DISPLAY}; letter-spacing:-.035em;
  align-self:flex-end; min-height:46px; display:flex; align-items:center; text-wrap:balance; }
.zfilm-card small { font-weight:600; align-self:flex-end; margin:0 0 12px auto; }
.zfilm-dialog { padding:0; border:0; background:#11291e; color:white; width:min(94vw,960px,144vh);
  border-radius:18px; font:600 17px/1.4 ${WEB_FONT_STACK_BODY}; }
.zfilm-dialog::backdrop { background:rgba(4,15,9,.81); backdrop-filter:blur(6px); }
.zfilm-dialog header { padding:5px 8px 5px 18px; }
.zfilm-dialog button { justify-content:center; min-width:44px; min-height:44px; text-decoration:underline; }
.zfilm-dialog video { width:100%; aspect-ratio:16/9; max-height:calc(90dvh - 58px); display:block; background:#111; }
.zfilm-dialog [role=alert] { text-align:center; padding:34px 24px; }
@media(max-width:720px){
  .zfilms { padding:18px 0 22px; }
  .zfilms > div { grid-template-columns:1fr; }
  .zfilms header { margin-bottom:10px; gap:5px; }
  .zfilms a, .zfilm-link { font-size:14px; gap:6px; }
  .zfilm-card { border-radius:16px; gap:11px; }
  .zfilm-card .zfilm-play { width:40px; height:40px; }
  .zfilm-title { min-height:40px; }
}
@media(max-width:370px){ .zfilm-link .zfilm-play { width:24px; height:24px; } .zfilms h2 { font-size:21px; } }
@media(prefers-reduced-motion:no-preference) {
  .zfilm-card img { transition:transform .65s ease; }
  .zfilm-card:hover img { transform:scale(1.04); }
  .zfilm-dialog[open] { animation:zfilm-enter .25s ease-out; }
  @keyframes zfilm-enter { from { opacity:0; transform:translateY(14px); } }
}
`);
