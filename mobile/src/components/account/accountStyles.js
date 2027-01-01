import { injectWebCssOnce } from "../../utils/injectWebCssOnce";

injectWebCssOnce("zeevan-account", `
.zac { --edge:clamp(20px,5.6vw,80px); --pad:clamp(22px,2.1vw,32px); --round:21px; --gap:22px }
.zac-wrap { max-width:calc(1190px + 2 * var(--edge)); margin:auto; padding:clamp(30px,4vw,64px) var(--edge) 76px }
.zac-layout { display:grid; grid-template-columns:clamp(222px,20vw,265px) minmax(0,1fr);
  grid-template-rows:auto 1fr; grid-template-areas:"menu content" "tools content"; column-gap:clamp(30px,4.4vw,72px); align-items:start }
.zac-demo,.zac-row,.zac-heading,.zac-save,.zac .zf-flash,.zac-success { display:flex; align-items:center; justify-content:space-between; gap:8px 12px; flex-wrap:wrap }
.zac .zac-demo { margin-top:clamp(-36px,-2.2vw,-14px); margin-bottom:20px; font-size:14px; color:var(--gold) }
.zac-demo span,.zac-info,.zac-home,.zac-identity,.zac-person,.zac-photo-edit { display:flex; align-items:center; gap:10px; min-width:0 }
.zac .zac-demo span { gap:6px }
.zac .zac-demo a { min-height:38px; color:var(--gold) }
.zac .zac-icon { display:inline-flex; align-items:center; justify-content:center; line-height:1; flex:none }
.zac .zac-icon>* { line-height:1.1 }
.zac .zac-menu { grid-area:menu }
.zac-menu,.zac-tools,.zac-content,.zac-card,.zac-row>* { min-width:0; overflow-wrap:anywhere }
.zac-menu nav,.zac-tools nav { display:grid; gap:4px }
.zac-menu nav a,.zac-tools nav a,.zac-tools>button,.zac-tools>a { gap:13px; justify-content:flex-start; font-size:16px;
  border-radius:12px; font-weight:500; color:var(--body); padding:12px 15px; min-height:48px; transition:background .2s }
.zac-menu nav a:hover,.zac-tools nav a:hover,.zac-tools>button:hover,.zac-tools>a:hover { background:var(--wash); text-decoration:none }
.zac-menu nav a[aria-current] { background:var(--btn); color:var(--onbtn); font-weight:600 }
.zac-menu nav a[aria-current]::after { content:""; width:6px; height:6px; border-radius:100%; background:currentColor; margin-left:auto }
.zac-person { padding:0 6px 24px; border-bottom:1px solid var(--line); margin-bottom:18px; gap:14px }
.zac-person>div { min-width:0 }
.zac .zac-person small { white-space:nowrap; text-overflow:ellipsis; overflow:hidden }
.zac-person strong,.zac-identity strong { display:block; font-size:18px; color:var(--ink); line-height:1.3 }
.zac small { display:block; color:var(--muted); font-size:14px; font-weight:400; line-height:1.45; margin-top:3px }
.zac-avatar { width:54px; height:54px; display:grid; place-items:center; border-radius:50%; background:#f7e7c6; color:#704716;
  overflow:hidden; flex:none; font:normal 20px/1 var(--serif); border:1px solid #89683225 }
.zac-avatar img,.zac-photo img { display:block; width:100%; height:100%; object-fit:cover }
.zac-tools { grid-area:tools; border-top:1px solid var(--line); padding-top:16px; margin-top:16px }
.zac-tools nav b { color:var(--onbtn); background:var(--btn); border-radius:24px; font-size:13px; padding:2px 8px; margin-left:auto }
.zac-tools>button { margin-top:12px; width:100% }
.zac-content { grid-area:content; display:grid; grid-template-columns:minmax(0,1fr); gap:var(--gap); animation:zac-in .36s ease-out }
.zac-content>div:empty { display:none }
@keyframes zac-in { from { opacity:.55; transform:translateY(6px) } to { opacity:1; transform:none } }
.zac h1 { font-size:clamp(34px,3.65vw,52px); margin-top:8px }
.zac h2 { font-size:clamp(22px,1.95vw,28px) }
.zac h3 { font-size:20px }
.zac .zf-label { gap:8px; font-size:11.5px }
.zac-heading { margin-bottom:4px; align-items:end }
.zac-heading .zf-label::after { content:""; width:30px; height:1px; background:currentColor; opacity:.6 }
.zac .zac-edit { color:var(--ink); font-size:15px; gap:5px; min-height:40px }
.zac .zac-edit:hover { color:var(--gold); text-decoration:underline }
.zac-card,.zac-welcome,.zac-destination { padding:var(--pad); border:1px solid var(--line); border-radius:var(--round); background:var(--field) }
.zac-card,.zac-welcome { box-shadow:0 4px 16px #263b2004 }
.zac .zac-welcome { padding:0; overflow:hidden }
.zac-welcome header,.zac-destination {
  background:#ffedce url("/atelier/orchard-1740.webp") center 54%/cover no-repeat; color:#4c412e;
  min-height:clamp(184px,16vw,226px); padding:clamp(25px,3vw,44px); display:flex; flex-direction:column; align-items:flex-start; justify-content:center;
}
.zac-welcome header h1,.zac-destination h2 { color:#183d2a; max-width:45%; line-height:1.1; margin:11px 0 12px }
.zac-welcome header .zf-label,.zac-destination .zf-label { color:#77501c }
.zac-welcome header>span { font-size:15px }
.zac-stats { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); padding:22px 0; align-items:center }
.zac-stats>a,.zac-stats>div { display:flex; min-width:0; gap:16px; justify-content:center; align-items:center; flex-wrap:wrap }
.zac-stats>*+* { border-left:1px solid var(--line) }
.zac-stats .zac-icon { width:45px; height:45px; border-radius:50%; background:var(--wash); color:var(--gold); transition:transform .25s }
.zac-stats a:hover { text-decoration:none }
.zac-stats a:hover .zac-icon { transform:translateY(-3px); background:var(--tint); color:var(--ink) }
.zac-stats strong { display:block; font:normal 26px/1.12 var(--serif); letter-spacing:-.03em; color:var(--ink) }
.zac-overview { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:var(--gap) }
.zac-overview .zac-card,.zac-recent { padding-top:calc(var(--pad) - 8px) }
.zac-overview .zac-row,.zac-recent>.zac-row { margin-bottom:14px }
.zac .zac-identity,.zac .zac-home { min-height:39px; margin-bottom:13px; color:var(--ink) }
.zac-identity .zac-avatar { width:37px; height:37px; font-size:15px }
.zac-identity strong { font-size:16px }
.zac .zac-info { margin-top:8px; color:var(--muted); font-size:15.5px }
.zac .zac-info .zac-icon { color:var(--gold) }
.zac .zac-home .zac-icon { width:37px; height:37px; background:var(--tint); border-radius:50% }
.zac address,.zac-overview p { font-style:normal; color:var(--muted); line-height:1.62 }
.zac .zac-latest { width:100%; justify-content:space-between; gap:20px; text-align:left; font-weight:400 }
.zac-latest:hover { text-decoration:none }
.zac-latest:hover strong { color:var(--gold) }
.zac-order-line { display:grid; grid-template-columns:auto minmax(0,1fr) auto; align-items:center; gap:16px; width:100%; min-width:0 }
.zac-order-info { min-width:0 }
.zac-order-info strong { font-size:17px; line-height:1.3; color:var(--ink) }
.zac-images { display:flex; align-items:center }
.zac-photo { display:grid; place-items:center; width:65px; height:65px; border-radius:13px; overflow:hidden; background:var(--wash) }
.zac-photo+.zac-photo { margin-left:-21px; outline:3px solid var(--field) }
.zac-status { display:inline-flex; align-items:center; gap:6px; background:var(--wash); border-radius:40px; padding:6px 11px;
  font-size:14px; color:var(--gold); line-height:1.3; font-weight:600; justify-self:start }
.zac-status[data-kind=done] { background:var(--tint); color:var(--ink) }
.zac-status[data-kind=cancelled] { color:var(--error); background:var(--alert) }
.zac .zac-destination { min-height:178px; padding:24px var(--pad); overflow-wrap:anywhere }
.zac-destination address { color:inherit; max-width:42%; font-size:15px; line-height:1.45 }
.zac address div { text-wrap:pretty }
.zac .zac-destination h2 { margin:8px 0 }
.zac .zac-success { font-size:15px; background:var(--tint); color:var(--ink); border-radius:12px; padding:12px 16px; justify-content:flex-start; gap:9px }
.zac .zac-success button { margin-left:auto }
.zac .zf-flash button { text-decoration:underline; font-size:15px }
.zac :is(.zac-editor,.zac-change) fieldset { display:grid; grid-template-columns:minmax(0,1fr); gap:21px }
.zac-fields { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px 22px }
.zac-fields .zf-field label small { display:inline; margin:0 }
.zac-fields .zf-field:last-child:nth-child(odd) { grid-column:1/-1 }
.zac-fields .zf-input:has(input[readonly]) { background:var(--wash) }
.zac-locate,.zac-types { display:flex; align-items:center; gap:0 18px; flex-wrap:wrap }
.zac-locate button,.zac-photo-edit button { font-size:15px; color:var(--gold) }
.zac-locate button:hover,.zac-photo-edit button:hover { text-decoration:underline }
.zac-types { gap:8px }
.zac-types button { font-size:15px; padding-inline:18px; border:1px solid var(--line); border-radius:40px; transition:background .2s }
.zac-types button[aria-pressed=true],.zac-types button:hover { border-color:var(--ink); background:var(--tint) }
.zac-save { border-top:1px solid var(--line); padding-top:20px; margin-top:4px }
.zac-save .zf-submit { width:auto; min-width:200px; min-height:50px }
.zac-photo-edit { gap:18px }
.zac-photo-edit .zac-avatar { width:82px; height:82px; font-size:28px }
.zac-photo-edit button { margin-right:18px }
.zac-loading { display:grid; gap:18px }
.zac-loading i { display:block; height:86px; border-radius:16px; background:var(--wash); animation:zac-fade 1s alternate infinite }
@keyframes zac-fade { from { opacity:.5 } to { opacity:1 } }
@media(max-width:1080px) {
  .zac { --edge:3.6vw; --pad:20px; --gap:16px }
  .zac-layout { grid-template-columns:212px minmax(0,1fr); column-gap:24px }
  .zac-stats>a,.zac-stats>div { gap:10px }
  .zac .zac-person { gap:9px; padding-inline:0 }
  .zac-person .zac-avatar { width:45px; height:45px; font-size:17px }
  .zac .zac-person small { font-size:13px }
  .zac-overview h2 { font-size:21px }
}
@media(max-width:900px) {
  .zac { --edge:clamp(15px,4vw,34px) }
  .zac-wrap { max-width:800px; padding-top:12px; padding-bottom:calc(46px + env(safe-area-inset-bottom)) }
  .zac-layout { grid-template-columns:minmax(0,1fr); grid-template-rows:auto; grid-template-areas:"menu" "content" "tools"; gap:22px }
  .zac-wrap .zac-demo { margin:0 0 6px; line-height:1.35; font-size:13px; gap:4px }
  .zac-menu .zac-person,.zac-menu nav a[aria-current]::after { display:none }
  .zac-menu nav { display:flex; gap:4px; border-bottom:1px solid var(--line) }
  .zac-menu nav a,.zac-menu nav a[aria-current] { position:relative; flex:1; justify-content:center; gap:7px; padding:12px 0 14px;
    border-radius:0; font-size:15px; color:var(--muted); background:none }
  .zac-menu nav a[aria-current] { color:var(--ink); font-weight:700; box-shadow:inset 0 -3px var(--ink) }
  .zac-tools { margin:0; padding-top:10px }
  .zac-wrap:not([data-current=Profile]) .zac-tools { display:none }
  .zac-tools a { width:100% }
  .zac h1 { font-size:clamp(32px,5vw,41px) }
  .zac-heading { margin:0 }
  .zac-heading .zf-label { display:none }
  .zac-heading h1 { margin:0 }
}
@media(max-width:660px) {
  .zac { --pad:18px; --gap:15px; --round:17px }
  .zac-overview { grid-template-columns:minmax(0,1fr) }
  .zac-welcome header,.zac .zac-destination { position:relative; isolation:isolate; background:#ffe7c1; overflow:hidden;
    min-height:146px; padding:20px var(--pad) }
  .zac-welcome header:before,.zac-destination:before { content:""; position:absolute; inset:0; z-index:-1;
    background:linear-gradient(90deg,#ffebc9 12%,#ffebc9f0 47%,transparent 71%),url("/atelier/orchard-800.webp") right 50%/cover no-repeat }
  .zac .zac-destination:before { background-image:linear-gradient(90deg,#ffebc9 16%,#ffebc9f5 58%,transparent 90%),url("/atelier/orchard-800.webp") }
  .zac-welcome header h1 { max-width:60%; font-size:clamp(28px,7.4vw,38px); margin:9px 0 }
  .zac-welcome header>span { font-size:13px; max-width:62% }
  .zac .zac-destination h2,.zac-destination address { max-width:70% }
  .zac-stats { padding:16px 0 }
  .zac-stats .zac-icon { display:none }
  .zac-stats strong { text-align:center; font-size:22px }
  .zac-stats small { text-align:center; font-size:13px }
  .zac-overview .zac-row,.zac-recent>.zac-row { margin-bottom:10px }
  .zac-fields { gap:14px; grid-template-columns:minmax(0,1fr) }
  .zac .zac-identity,.zac .zac-home { margin-bottom:8px }
  .zac-order-line { gap:8px 12px; grid-template-columns:auto minmax(0,1fr) }
  .zac-images { grid-row:1/3; align-self:start }
  .zac-photo { width:55px; height:55px }
  .zac-photo+.zac-photo { display:none }
  .zac .zac-latest { gap:8px }
  .zac-order-info strong { font-size:16px }
  .zac-status { font-size:13px; padding:5px 9px }
  .zac-types button { flex:1; min-width:0; padding:0 6px; font-size:14px }
  .zac-save { flex-direction:column-reverse }
  .zac-save .zf-submit { width:100%; min-width:0 }
  .zac :is(.zac-editor,.zac-change) fieldset { gap:16px }
  .zac-photo-edit .zac-avatar { width:60px; height:60px; font-size:21px }
}
@media(max-width:389px) {
  .zac { --pad:15px }
  .zac-menu nav a .zac-icon { display:none }
  .zac .zac-demo { font-size:12px }
  .zac-stats small { font-size:12px }
  .zac h2 { font-size:20px }
  .zac-locate { gap:10px }
  .zac-locate button { font-size:14px }
}
`);
