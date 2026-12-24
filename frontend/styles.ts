export const css = `
.lc-controls { -webkit-app-region: no-drag; app-region: no-drag; display: inline-flex; align-items: center; flex: none; align-self: center; gap: 7px; margin: 0 10px; }
.lc-switch { -webkit-app-region: no-drag; app-region: no-drag; position: relative; flex: none; width: 34px; height: 18px; padding: 0; border: 0; border-radius: 9px; cursor: pointer;
  background: #0c0809; box-shadow: inset 0 0 0 1px #ffffff2e, inset 0 2px 5px #000; transition: background .3s, box-shadow .3s; }
.lc-switch::after { content: ''; position: absolute; top: 3px; left: 3px; width: 12px; height: 12px; border-radius: 50%; background: linear-gradient(#b9adaf, #7f7274);
  box-shadow: 0 1px 3px #000c; transition: transform .3s cubic-bezier(.2,.8,.2,1), background .3s; }
.lc-switch:hover { box-shadow: inset 0 0 0 1px #ff3347a6, inset 0 2px 5px #000; }
.lc-on .lc-switch { background: linear-gradient(90deg, #7d0a1c, #e3122b); box-shadow: inset 0 0 0 1px #ff5c6c80, 0 0 9px rgba(255,40,60,.6); }
.lc-on .lc-switch::after { transform: translateX(16px); background: linear-gradient(#fff, #f3d5d9); }
.lc-switch:focus-visible { outline: 2px solid #ff3347; outline-offset: 2px; }
.lc-button { -webkit-app-region: no-drag; app-region: no-drag; position: relative; display: inline-flex; align-items: center; justify-content: center;
  width: 30px; height: 30px; margin: 0; padding: 0; border: 0; flex: none; align-self: center; background: none; cursor: pointer; }
.lc-button::before { content: ''; position: absolute; inset: 1px; border-radius: 8px; background: #000; filter: blur(4px); transition: background .3s, filter .3s; }
.lc-button svg { position: relative; width: 25px; height: 25px; transition: transform .3s cubic-bezier(.2,.8,.2,1), filter .3s; }
.lc-button:hover svg, .lc-on .lc-button svg { transform: scale(1.12); filter: drop-shadow(0 0 4px rgba(255,40,60,.85)); }
.lc-on .lc-button::before { background: #2a0007; filter: blur(5px); }
.lc-button:focus-visible { outline: 2px solid #ff3347; outline-offset: 1px; border-radius: 8px; }

.lc-root { position: fixed; inset: var(--lc-top, 0) 0 0 0; z-index: 900; overflow: hidden; background: #0b0b0d; color: #f4f1f1;
  font-family: "Motiva Sans", "Segoe UI", Arial, sans-serif; user-select: none; opacity: 0; transition: opacity .35s ease; }
.lc-root.lc-show { opacity: 1; }
.lc-root * { box-sizing: border-box; }
.lc-root button { font: inherit; color: inherit; cursor: pointer; }
.lc-root button:focus-visible, .lc-root input:focus-visible { outline: 2px solid #ff3347; outline-offset: 2px; }

.lc-glow { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .6s ease;
  background: radial-gradient(620px 460px at var(--lc-x, 50%) var(--lc-y, 50%), rgba(214,12,38,.5), rgba(130,0,22,.22) 50%, transparent 75%); }
.lc-root.lc-hot .lc-glow { opacity: 1; }

.lc-scroll { position: absolute; inset: 0; overflow: hidden auto; padding-bottom: 90px; }
.lc-scroll::-webkit-scrollbar { width: 10px; } .lc-scroll::-webkit-scrollbar-thumb { background: #3a1a1f; border-radius: 5px; }

.lc-bar { position: absolute; top: 0; left: 0; right: 10px; z-index: 6; display: flex; align-items: center; gap: 14px; padding: 16px 48px; pointer-events: none;
  background: linear-gradient(#0b0b0de0, transparent); }
.lc-bar > * { pointer-events: auto; }
.lc-bar input { margin-left: auto; width: 230px; padding: 9px 14px; font: inherit; font-size: 13px; font-style: normal; color: #fff; background: #000a; border: 1px solid #ffffff2e; border-radius: 6px; }
.lc-bar input::placeholder { font-style: normal; color: #c9bfc0; }
.lc-close { width: 36px; height: 36px; border: 1px solid #ffffff2e; border-radius: 6px; background: #000a; font-size: 15px !important; }
.lc-close:hover { background: #7d0a1c; }

.lc-top { position: relative; }
.lc-hero { position: relative; height: min(64vh, 600px); min-height: 330px; overflow: hidden;
  -webkit-mask-image: linear-gradient(#000 52%, transparent); mask-image: linear-gradient(#000 52%, transparent); }
.lc-hero-art { position: absolute; inset: 0; background: #1a0c0f center 20% / cover no-repeat; animation: lc-drift 16s ease-out both; }
.lc-hero::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #0b0b0de6 0, #0b0b0d80 38%, transparent 68%); }
.lc-hero-text { position: absolute; z-index: 2; left: 48px; bottom: 68px; width: min(500px, 60%); }
.lc-hero-text img { display: block; max-width: 330px; max-height: 130px; margin-bottom: 18px; filter: drop-shadow(0 3px 14px #000b); }
.lc-hero-text h1 { margin: 0 0 14px; font-size: 42px; line-height: 1.08; font-weight: 800; text-wrap: balance; }
.lc-hero-text p { margin: 0 0 18px; font-size: 14px; line-height: 1.5; color: #e2dada; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.lc-hero-text p.lc-meta { font-size: 13px; color: #c9bfc0; margin-bottom: 10px; }
.lc-actions { display: flex; gap: 10px; }
.lc-actions button { padding: 10px 22px; border: 0; border-radius: 5px; font-size: 15px; font-weight: 700; transition: background .2s; }
.lc-root .lc-primary { background: #e3122b; color: #fff; } .lc-root .lc-primary:hover { background: #ff3347; }
.lc-root .lc-secondary { background: #ffffff2b; } .lc-root .lc-secondary:hover { background: #ffffff45; }

.lc-root .lc-primary.lc-loading { background: linear-gradient(90deg, #e3122b var(--lc-done), #5a1420 var(--lc-done)); font-variant-numeric: tabular-nums; }
.lc-root .lc-primary.lc-loading:hover { background: linear-gradient(90deg, #ff3347 var(--lc-done), #741c2a var(--lc-done)); }
.lc-download-info:not(:empty) { margin: 0 0 10px; font-size: 13px; color: #f1e4e6; font-variant-numeric: tabular-nums; }
.lc-panel .lc-download-info:not(:empty) { margin: -3px 0 8px; font-size: 10.5px; }

.lc-row { position: relative; z-index: 1; margin-top: -138px; pointer-events: none; animation: lc-rise .6s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--i) * 70ms + .15s); }
.lc-row:first-child { margin-top: -28px; } .lc-row:hover, .lc-row:focus-within { z-index: 2; }
.lc-row h2 { margin: 0 48px; font-size: 19px; font-weight: 700; position: relative; top: 28px; }
.lc-track { display: flex; gap: 9px; overflow: auto hidden; scrollbar-width: none; padding: 42px 48px 170px; }
.lc-track::-webkit-scrollbar { display: none; }
.lc-arrow { position: absolute; z-index: 5; top: 64px; width: 40px; height: 120px; border: 0; background: #0b0b0dc9; font-size: 26px !important; opacity: 0; pointer-events: auto; transition: opacity .2s; }
.lc-row:hover .lc-arrow, .lc-arrow:focus-visible { opacity: 1; } .lc-row .lc-arrow[hidden] { display: none; }
.lc-prev { left: 0; border-radius: 0 6px 6px 0; } .lc-next { right: 10px; border-radius: 6px 0 0 6px; }

.lc-card { position: relative; flex: none; width: 257px; height: 120px; padding: 0; pointer-events: auto; cursor: pointer; transition: transform .28s cubic-bezier(.2,.8,.2,1) .1s; }
.lc-card:hover, .lc-card:focus-within { z-index: 4; transform: scale(1.22); }
.lc-card.lc-first { transform-origin: left center; } .lc-card.lc-last { transform-origin: right center; }
.lc-art { position: absolute; inset: 0; display: block; width: 100%; padding: 0; border: 0; overflow: hidden; border-radius: 5px; background: linear-gradient(135deg, #35121a, #17090c); transition: box-shadow .3s .1s, border-radius .2s .1s; }
.lc-card:hover .lc-art, .lc-card:focus-within .lc-art { border-radius: 5px 5px 0 0; box-shadow: 0 0 0 1px #ff3347a6, 0 0 34px rgba(227,18,43,.55); }
.lc-art img, .lc-art video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.lc-art video { opacity: 0; transition: opacity .4s; } .lc-art video.lc-live { opacity: 1; }
.lc-art span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 12px; font-size: 16px; font-weight: 700; text-align: center; }
.lc-art .lc-download { position: absolute; z-index: 1; inset: auto 0 0; padding: 22px 9px 8px; text-align: left; background: linear-gradient(transparent, #000d); } .lc-art .lc-download[hidden] { display: none; }
.lc-art .lc-download span { position: static; display: block; padding: 0; font-size: 12px; text-align: left; font-variant-numeric: tabular-nums; text-shadow: 0 1px 3px #000; }
.lc-download i { display: block; height: 4px; margin-top: 5px; border-radius: 2px; background: #ffffff40; overflow: hidden; }
.lc-download b { display: block; height: 100%; border-radius: 2px; background: #ff2a42; box-shadow: 0 0 8px #ff2a42; transition: width .9s linear; }
.lc-download.lc-idle b { background: #b9adaf; box-shadow: none; }
.lc-art::after { content: ''; position: absolute; inset: 0; transform: translateX(-110%); background: linear-gradient(105deg, transparent 32%, rgba(255,215,220,.42) 50%, transparent 68%); }
.lc-card:hover .lc-art::after, .lc-card:focus-within .lc-art::after { transform: translateX(110%); transition: transform .85s ease .15s; }
.lc-panel { position: absolute; top: 100%; left: 0; right: 0; padding: 9px 10px 10px; background: #1b1012; border-radius: 0 0 5px 5px; box-shadow: 0 14px 30px #000b, 0 0 0 1px #ff334740;
  opacity: 0; visibility: hidden; transition: opacity .2s .16s, visibility 0s .16s; }
.lc-card:hover .lc-panel, .lc-card:focus-within .lc-panel { opacity: 1; visibility: visible; }
.lc-panel strong { display: block; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lc-panel small { display: block; margin: 2px 0 8px; font-size: 10.5px; color: #cdbfc1; }
.lc-achievements:not(:empty) { margin: -3px 0 9px; font-size: 10.5px; color: #f1e4e6; font-variant-numeric: tabular-nums; }
.lc-achievements i { display: block; height: 4px; margin-top: 4px; border-radius: 2px; background: #ffffff26; overflow: hidden; }
.lc-achievements b { display: block; height: 100%; border-radius: 2px; background: #e3122b; }
.lc-achievements.lc-complete { color: #ffd66b; } .lc-achievements.lc-complete b { background: #ffc531; }
.lc-panel .lc-actions { gap: 6px; } .lc-panel .lc-actions button { padding: 5px 11px; font-size: 11px; border-radius: 4px; }

.lc-grid { position: relative; z-index: 1; margin: -80px 0 0; padding: 0 48px 140px; }
.lc-grid h2 { margin: 0 0 16px; font-size: 19px; font-weight: 700; }
.lc-cells { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px 9px; }
.lc-cells .lc-card { width: auto; height: auto; aspect-ratio: 460 / 215; }
.lc-searching .lc-top, .lc-searching .lc-rows { display: none; } .lc-searching .lc-grid { margin-top: 0; padding-top: 96px; }

.lc-intro { position: absolute; inset: 0; z-index: 10; display: grid; place-items: center; background: #000; pointer-events: none; animation: lc-fade .4s ease .75s both; }
.lc-intro svg { width: 150px; animation: lc-zoom 1.15s cubic-bezier(.6,0,.6,1) both; filter: drop-shadow(0 0 40px rgba(227,18,43,.75)); }
@keyframes lc-zoom { 0% { transform: scale(.55); opacity: 0; } 30%, 55% { transform: scale(1); opacity: 1; } 100% { transform: scale(7); opacity: 0; } }
@keyframes lc-fade { to { opacity: 0; visibility: hidden; } }
@keyframes lc-rise { from { opacity: 0; transform: translateY(36px); } }
@keyframes lc-drift { from { transform: scale(1.07); } to { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .lc-root *, .lc-root *::after { animation: none !important; transition: none !important; } .lc-intro { display: none; } }
`;
