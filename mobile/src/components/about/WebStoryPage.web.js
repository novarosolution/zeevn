import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { buildAboutPageExtrasDefaults } from "../../content/aboutPageContent";
import { isStorySample } from "../../content/storySamples";
import { films, scenePhoto } from "../../content/storeMedia";
import { ZEEVAN_PRODUCT_LINES } from "../../content/zeevanCatalogContent";
import { useTheme } from "../../context/ThemeContext";
import { webHref } from "../../navigation/webPaths";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../../theme/webTypography";
import { resolveImageUri } from "../../utils/image";
import { injectWebCssOnce } from "../../utils/injectWebCssOnce";
import { FilmButton } from "../home/StoreFilms.web";
import { StoreLink } from "../kankreg/StoreLink";

const defaults = buildAboutPageExtrasDefaults();

function StoryCover({ photo }) {
  const [failed, setFailed] = useState("");
  const src = photo?.url && failed !== photo.url ? resolveImageUri(photo.url) : "";
  if (src) {
    return <img src={src} alt={photo.caption || ""} fetchPriority="high" onError={() => setFailed(photo.url)} />;
  }
  return (
    <img src="/atelier/story-1840.webp" srcSet="/atelier/story-900.webp 900w, /atelier/story-1840.webp 1840w"
      sizes="(max-width: 700px) 125vw, 100vw" fetchPriority="high" alt="A herder and two cows on a village path at sunrise" />
  );
}

function GalleryPhoto({ photo }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <figure>
      <img src={resolveImageUri(photo.url)} alt={photo.caption || ""} loading="lazy" onError={() => setFailed(true)} />
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>
  );
}

function ShopLink({ navigation, pill, children, className }) {
  const params = pill ? { pill } : {};
  return (
    <StoreLink className={className} href={webHref("Shop", params)} onNavigate={() => navigation.navigate("Shop", params)}>
      {children}<Ionicons name="arrow-forward" size={18} color="currentColor" />
    </StoreLink>
  );
}

function StoryExtras({ about }) {
  const { mission } = about;
  const sections = [
    ["sidebarStats", "At a glance"], ["highlights", "Highlights"],
    ["values", "What guides us"], ["pillars", "Our commitments"],
  ].map(([key, heading]) => {
    const items = about[key].filter((item) => item.enabled !== false && !isStorySample(key, item, defaults));
    return { heading, items };
  }).filter((group) => group.items.length);
  const paragraphs = mission.paragraphs.filter((text) => !isStorySample("mission", text, defaults));
  if (!paragraphs.length && !sections.length) return null;
  return (
    <section className="zstory-width zstory-extras">
      {paragraphs.length > 0 && <>
        <div className="zstory-label">{mission.eyebrow}</div>
        <h2>{mission.title}</h2>
        {paragraphs.map((text, i) => <p key={i}>{text}</p>)}
      </>}
      {sections.map(({ heading, items }) => (
        <details key={heading}>
          <summary>{heading}</summary>
          {items.map((item, i) => (
            <div key={i}>
              <h3>{item.title || item.value}</h3>
              {item.label && <strong>{item.label}</strong>}
              <p>{item.body || item.description}</p>
            </div>
          ))}
        </details>
      ))}
    </section>
  );
}

export default function WebStoryPage({ about, navigation }) {
  const { isDark } = useTheme();
  if (!about) return (
    <div className="zstory" data-dark={isDark}>
      <div className="zstory-width zstory-empty">
        <h1>Our story is unavailable</h1>
        <ShopLink navigation={navigation} className="zstory-btn">Explore the shop</ShopLink>
      </div>
    </div>
  );
  const { heroPhoto, galleryPhotos, origin, heritage, bilona, craft, ctaBand } = about;
  const photos = galleryPhotos.filter((photo) => photo.url);
  const openingFilm = about.videoUrl ? {
    ...films.farm, src: resolveImageUri(about.videoUrl), title: about.videoCaption || about.title,
    description: about.videoCaption || about.title, poster: heroPhoto?.url ? resolveImageUri(heroPhoto.url) : "/atelier/story-900.webp",
  } : films.farm;

  return (
    <article className="zstory" data-dark={isDark}>
      <header className="zstory-cover">
        <StoryCover photo={heroPhoto} />
        <div className="zstory-width">
          <div className="zstory-label">{about.eyebrow || "Our story"}</div>
          <h1>{about.title || "Zeevan"}</h1>
          {about.pageLead && <p>{about.pageLead}</p>}
          <div className="zstory-actions">
            <ShopLink className="zstory-btn" navigation={navigation}>Shop Zeevan</ShopLink>
            <FilmButton film={openingFilm} variant="link" />
          </div>
        </div>
      </header>

      <section className="zstory-width zstory-roots">
        <img src={scenePhoto("rotli")} alt="Golden ghee on warm rotli" loading="lazy" />
        <div>
          <div className="zstory-label">{origin.eyebrow || "Our roots"}</div>
          <h2>{origin.title || "Zeevan in Gujarat"}</h2>
          {origin.body && <p>{origin.body}</p>}
          {about.body && about.body !== origin.body && <p>{about.body}</p>}
          {about.bodyContinued && <p>{about.bodyContinued}</p>}
          {[
            { ...heritage, fallback: "Kankrej cattle come from western India. Their milk is the starting point for our Bilona ghee." },
            { ...bilona, fallback: "First we set the milk into curd. A wooden churn draws out the butter, which we heat gently until the milk solids turn golden and the ghee smells nutty." },
          ].map(({ title, body, eyebrow, fallback }, i) => (
            <details key={i}>
              <summary>{title || eyebrow}</summary>
              <p>{body || fallback}</p>
            </details>
          ))}
        </div>
      </section>

      {photos.length > 0 && <div className="zstory-width zstory-gallery">
        {photos.map((photo, i) => <GalleryPhoto key={photo.url + i} photo={photo} />)}
      </div>}

      <section className="zstory-craft">
        <div className="zstory-width">
          <div className="zstory-label">{craft.eyebrow}</div>
          <h2>{craft.title}</h2>
          <div className="zstory-process">
            <ol>
              {craft.steps.map((step, index) => (
                <li key={step.id + index}>
                  <span>{step.label}</span>
                  <div><h3>{step.title}</h3><p>{step.body}</p></div>
                </li>
              ))}
            </ol>
            <div>
              <FilmButton film={films.bilona} />
              {about.pullQuote && <blockquote>{about.pullQuote.split(/\s*\n\s*/).join(" ")}</blockquote>}
            </div>
          </div>
        </div>
      </section>

      <StoryExtras about={about} />
      <section className="zstory-width zstory-range">
        <div className="zstory-label">The Zeevan pantry</div>
        <h2>{ctaBand.title}</h2>
        {ctaBand.body && <p>{ctaBand.body}</p>}
        <div className="zstory-lines">
          {ZEEVAN_PRODUCT_LINES.map((line) => (
            <ShopLink key={line.key} navigation={navigation} pill={line.shopPill}>
              <div><img alt="" src={scenePhoto(line.key, true)} loading="lazy" /></div>
              <span>{line.label}</span>
            </ShopLink>
          ))}
        </div>
        <div className="zstory-actions">
          <ShopLink className="zstory-btn" navigation={navigation}>{ctaBand.ctaLabel || "Shop all"}</ShopLink>
          <StoreLink href={webHref("Support")} onNavigate={() => navigation.navigate("Support")}>
            {ctaBand.ctaSecondaryLabel || "Contact support"}
          </StoreLink>
        </div>
      </section>
    </article>
  );
}

injectWebCssOnce("zeevan-our-story", `
.zstory {
  --ink:#163a28; --copy:#455344; --paper:#fcfaf4; --gold:#875219; --line:#dbdbcc; --section:clamp(48px,6vw,92px);
  color:var(--ink); background:var(--paper); width:100%; min-width:0; font:400 17px/1.6 ${WEB_FONT_STACK_BODY};
  overflow-wrap:anywhere;
}
.zstory[data-dark=true] { --ink:#fff8e6; --copy:#d5dccf; --paper:#14241b; --gold:#f1c586; --line:#45564a; }
.zstory-width { width:88%; max-width:1170px; margin-inline:auto; }
.zstory h1,.zstory h2,.zstory h3,.zstory blockquote { margin:0; font:400 24px/1.13 ${WEB_FONT_STACK_DISPLAY}; letter-spacing:-.035em; text-wrap:balance; }
.zstory h1 { font-size:clamp(56px,6.3vw,98px); letter-spacing:-.052em; line-height:1.02; max-width:12.4ch; }
.zstory h2 { font-size:clamp(33px,3.65vw,55px); letter-spacing:-.045em; margin-bottom:21px; }
.zstory p { color:var(--copy); margin:0 0 18px; text-wrap:pretty; white-space:pre-line; }
.zstory a { color:inherit; font-weight:600; text-underline-offset:5px; }
.zstory :is(a,summary,button):focus-visible { outline:3px solid #dc9e41; outline-offset:4px; }
.zstory-label { display:flex; align-items:center; gap:13px; font:700 12px/1.45 ${WEB_FONT_STACK_BODY}; color:var(--gold);
  letter-spacing:.21em; text-transform:uppercase; margin-bottom:17px; }
.zstory-label::before { content:""; width:38px; height:1px; background:currentColor; }
.zstory-cover,.zstory-craft { --gold:#f6d28e; --copy:#e3ebdf; --ink:#fffaf0; color:var(--ink); background:#153926; }
.zstory-cover { position:relative; isolation:isolate; overflow:hidden; display:flex; align-items:center; min-height:clamp(455px,40vw,720px); }
.zstory-cover > img,.zstory-cover::after { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:65% 51%; z-index:-2; }
.zstory-cover::after { content:""; z-index:-1; background:linear-gradient(92deg,#091e11d9,#0f2111a3 30%,#10231133 54%,#10231105 75%); }
.zstory-cover .zstory-width { padding-block:58px; }
.zstory-cover p { max-width:min(460px,46%); color:#fffdf2; font-size:clamp(18px,1.5vw,22px); line-height:1.45; margin:21px 0 0; }
.zstory-actions { display:flex; gap:30px; flex-wrap:wrap; margin-top:30px; align-items:center; font-size:16px; }
.zstory a.zstory-btn { display:inline-flex; min-height:50px; align-items:center; justify-content:center; gap:15px; padding:0 24px;
  font-weight:700; border-radius:28px; text-decoration:none; background:var(--ink); color:var(--paper); transition:background .22s,color .22s; }
.zstory-cover a.zstory-btn { color:#143621; }
.zstory a.zstory-btn:hover { background:#f0ce89; color:#183724; }
.zstory-cover .zfilm-link .zfilm-play { background:transparent; color:inherit; border:1px solid #fff9; height:37px; width:37px; }
.zstory-cover .zfilm-link:hover .zfilm-play { background:var(--ink); color:#163928; }
.zstory-roots,.zstory-process { display:grid; grid-template-columns:1fr 1fr; gap:clamp(32px,6vw,100px); align-items:center; }
.zstory-roots,.zstory-craft,.zstory-range,.zstory-empty { padding-block:var(--section); }
.zstory-roots > img { width:100%; aspect-ratio:1.14; object-fit:cover; border-radius:26px; }
.zstory details { border-bottom:1px solid var(--line); }
.zstory details:first-of-type { border-top:1px solid var(--line); margin-top:28px; }
.zstory summary { display:flex; align-items:center; justify-content:space-between; gap:15px; list-style:none;
  cursor:pointer; font-weight:700; min-height:54px; line-height:1.3; padding-block:3px; }
.zstory summary::-webkit-details-marker { display:none; }
.zstory summary::after { content:"+"; font-size:25px; color:var(--gold); font-weight:400; }
.zstory details[open] summary::after { content:"−"; }
.zstory-gallery { display:grid; gap:18px; grid-template-columns:repeat(auto-fit,minmax(min(265px,100%),1fr)); padding-bottom:var(--section); }
.zstory-gallery figure { margin:0; }
.zstory-gallery img { width:100%; max-height:460px; object-fit:cover; aspect-ratio:1.25; border-radius:18px; }
.zstory-gallery figcaption { color:var(--copy); font-size:15px; }
.zstory-process { margin-top:40px; }
.zstory-process ol { padding:0; list-style:none; margin:0; }
.zstory-process li { display:flex; align-items:baseline; gap:22px; }
.zstory-process li > span { flex:none; max-width:24%; font:400 21px ${WEB_FONT_STACK_DISPLAY}; color:var(--gold); }
.zstory-process li + li { margin-top:19px; padding-top:19px; border-top:1px solid #fff3; }
.zstory-process li p { font-size:16px; margin:5px 0 0; }
.zstory-process blockquote { margin-top:27px; color:var(--gold); font-size:clamp(23px,2.3vw,35px); line-height:1.28; }
.zstory-extras { padding-top:var(--section); }
.zstory-range > p,.zstory-extras p { max-width:65ch; }
.zstory-lines { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:22px; margin-top:33px; }
.zstory-lines a { display:grid; grid-template-columns:1fr auto; align-items:center; gap:12px 5px; font:400 clamp(19px,1.8vw,26px)/1.2 ${WEB_FONT_STACK_DISPLAY}; letter-spacing:-.035em; text-decoration:none; }
.zstory-lines a > div:first-child { overflow:hidden; grid-column:1/-1; aspect-ratio:1; border-radius:18px; }
.zstory-lines img { width:100%; height:100%; object-fit:cover; transition:transform .5s ease; }
.zstory-lines a:hover img { transform:scale(1.04); }
@media(max-width:980px) {
  .zstory-width { width:90%; }
  .zstory { font-size:16px; }
  .zstory-roots,.zstory-process { gap:30px; }
  .zstory-roots > img { aspect-ratio:.85; }
  .zstory-lines { gap:14px; }
  .zstory-process .zfilm-title { font-size:18px; }
}
@media(max-width:730px) {
  .zstory-cover { align-items:flex-end; min-height:clamp(510px,110vw,590px); }
  .zstory-cover > img { height:75%; object-position:76% center; }
  .zstory-cover::after { background:linear-gradient(0deg,#102e1f 0%,#112918 25%,#0c2318b8 44%,#0c231800 73%); }
  .zstory-cover .zstory-width { padding-block:210px 32px; }
  .zstory-label { font-size:11px; margin-bottom:11px; }
  .zstory h1 { font-size:clamp(42px,10.7vw,58px); }
  .zstory h2 { margin-bottom:15px; }
  .zstory-cover p { font-size:17px; margin-top:13px; max-width:400px; }
  .zstory-actions { gap:12px 22px; font-size:15px; margin-top:22px; }
  .zstory a.zstory-btn { min-height:46px; padding:0 18px; gap:9px; }
  .zstory-roots,.zstory-process { grid-template-columns:minmax(0,1fr); gap:28px; }
  .zstory-roots > img { order:2; aspect-ratio:1.38; border-radius:18px; }
  .zstory-process { margin-top:28px; }
  .zstory-process li { gap:16px; }
  .zstory-process h3 { font-size:21px; }
  .zstory-lines { grid-template-columns:1fr 1fr; gap:23px 14px; }
  .zstory-lines a { font-size:18px; gap:9px 4px; }
  .zstory-lines a > div:first-child { border-radius:13px; }
}
@media(max-width:365px) {
  .zstory-actions { gap:12px; font-size:14px; }
  .zstory a.zstory-btn { padding:0 13px; }
  .zstory-cover .zfilm-link .zfilm-play { width:30px; height:30px; }
}
@media(prefers-reduced-motion:no-preference) {
  .zstory-cover > img { animation:zstory-photo 1.2s ease-out both; }
  .zstory-cover .zstory-width { animation:zstory-rise .65s ease-out both; }
  @keyframes zstory-photo { from { transform:scale(1.025); } }
  @keyframes zstory-rise { from { opacity:0; transform:translateY(11px); } }
}
@media(prefers-reduced-motion:reduce) { .zstory-lines img,.zstory a { transition:none; } }
`);
