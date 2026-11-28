window.__ModuleLoader__.load({id:'dsh-memo-pet',factory(require){
const module={exports:{}};let exports=module.exports;
var Et=Object.create;var Ne=Object.defineProperty;var Lt=Object.getOwnPropertyDescriptor;var At=Object.getOwnPropertyNames;var Yt=Object.getPrototypeOf,Bt=Object.prototype.hasOwnProperty;var It=(e,l)=>{for(var a in l)Ne(e,a,{get:l[a],enumerable:!0})},_e=(e,l,a,n)=>{if(l&&typeof l=="object"||typeof l=="function")for(let p of At(l))!Bt.call(e,p)&&p!==a&&Ne(e,p,{get:()=>l[p],enumerable:!(n=Lt(l,p))||n.enumerable});return e};var he=(e,l,a)=>(a=e!=null?Et(Yt(e)):{},_e(l||!e||!e.__esModule?Ne(a,"default",{value:e,enumerable:!0}):a,e)),Ft=e=>_e(Ne({},"__esModule",{value:!0}),e);var po={};It(po,{apply:()=>no,default:()=>io,inject:()=>st});module.exports=Ft(po);var s=he(require("react"),1);var Ge="dsh-memo-pet",ce="memoPet",He={mode:"strict",typeSymbol:"MemoPetJson",create:()=>({parse(e){if(!e||typeof e!="object"||Array.isArray(e))throw new TypeError("Expected an object");return e}})},Oe=[{id:ce+"/request",service:ce,namespace:ce,method:"request",invocation:{kind:"direct"},parameters:[{name:"input",wire:"input",source:"json",codec:He}],cancellation:{parameter:"signal"},result:He}];var Ue=`/* =========================================================================
   备忘精灵 · 阿墨
   One closed system: ink body, ember light, paper surfaces.
   Type: a serif voice for the pet, a quiet sans for the list, mono for numbers.
   ========================================================================= */

.mp-root {
  --mp-ember: #ff6b3d;
  --mp-ember-deep: #e2542a;
  --mp-ember-glow: rgba(255, 107, 61, 0.34);
  --mp-gold: #f3c77b;
  --mp-surface: var(--dsw-alias-bg-overlay);
  --mp-surface-solid: var(--dsw-alias-bg-overlay);
  --mp-well: var(--dsw-alias-bg-layer-1);
  --mp-well-2: var(--dsw-alias-bg-layer-2);
  --mp-line: color-mix(in oklab, var(--dsw-alias-border-l1) 72%, transparent);
  --mp-line-soft: color-mix(in oklab, var(--dsw-alias-border-l1) 42%, transparent);
  --mp-line-strong: var(--dsw-alias-border-l2);
  --mp-text: var(--dsw-alias-label-primary);
  --mp-text-2: var(--dsw-alias-label-secondary);
  --mp-text-3: var(--dsw-alias-label-tertiary);
  --mp-alert: var(--dsw-alias-state-error-primary);
  --mp-radius: 22px;
  --mp-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
  --mp-serif: "Songti SC", "Noto Serif SC", "Source Han Serif SC", "Iowan Old Style", Georgia, serif;
  --mp-mono: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, monospace;
  --mp-ease: cubic-bezier(0.16, 1, 0.3, 1);
  --mp-spring: cubic-bezier(0.34, 1.42, 0.64, 1);

  position: fixed;
  inset: 0;
  z-index: 60;
  pointer-events: none;
  color: var(--mp-text);
  font-family: var(--mp-sans);
  font-size: 13.5px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.mp-root *,
.mp-root *::before,
.mp-root *::after {
  box-sizing: border-box;
}

.mp-root button,
.mp-root input,
.mp-root textarea {
  font: inherit;
  color: inherit;
}

.mp-root :focus-visible {
  outline: 2px solid color-mix(in oklab, var(--mp-ember) 62%, transparent);
  outline-offset: 2px;
  border-radius: 8px;
}

.mp-layer {
  position: absolute;
  inset: 0;
}

/* ------------------------------------------------------------------ float */

.mp-float {
  position: absolute;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  will-change: transform;
}

.mp-grab {
  position: absolute;
  left: -66px;
  top: -66px;
  width: 132px;
  height: 132px;
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
  border-radius: 50%;
  transition: opacity 0.32s ease, transform 0.5s var(--mp-ease);
  -webkit-tap-highlight-color: transparent;
}

.mp-grab:active {
  cursor: grabbing;
}

.mp-float[data-hidden="true"] .mp-grab {
  opacity: 0;
  transform: scale(0.16);
  pointer-events: none;
}

/* --------------------------------------------------------------- creature */

.mp-creature {
  position: relative;
  width: 132px;
  height: 132px;
  transform: rotate(var(--mp-lean, 0deg));
  will-change: transform;
  filter: drop-shadow(0 12px 20px rgba(9, 6, 14, 0.26));
}

.mp-aura {
  position: absolute;
  inset: -4px -4px 2px;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 62%, var(--mp-ember-glow) 0%, transparent 62%),
    radial-gradient(circle at 50% 40%, rgba(243, 199, 123, 0.14) 0%, transparent 58%);
  filter: blur(10px);
  transform: scale(calc(0.94 + var(--mp-breath, 0.5) * 0.1));
  opacity: 0.92;
}

.mp-creature[data-mood="alert"] .mp-aura {
  background:
    radial-gradient(circle at 50% 62%, rgba(255, 107, 61, 0.5) 0%, transparent 64%),
    radial-gradient(circle at 50% 40%, rgba(243, 199, 123, 0.2) 0%, transparent 58%);
}

.mp-body {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 92px;
  height: 92px;
  margin: -46px 0 0 -46px;
  border-radius: 47% 53% 52% 48% / 55% 49% 51% 45%;
  background:
    radial-gradient(74% 56% at 50% 102%, rgba(255, 107, 61, 0.42), transparent 68%),
    radial-gradient(96% 96% at 30% 16%, #4b4453 0%, #2a2430 44%, #131018 100%);
  box-shadow:
    inset 0 -13px 24px rgba(255, 107, 61, 0.2),
    inset 0 9px 16px rgba(255, 255, 255, 0.09),
    inset 0 0 0 1px rgba(255, 255, 255, 0.055),
    0 14px 26px -16px rgba(10, 6, 14, 0.7);
  transform: scaleX(calc(1 + var(--mp-squash, 0) * 0.8)) scaleY(calc(1 - var(--mp-squash, 0)));
  transform-origin: 50% 78%;
  animation: mp-blob 11s ease-in-out infinite;
  will-change: transform;
}

.mp-gloss {
  position: absolute;
  left: 16%;
  top: 12%;
  width: 30%;
  height: 20%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.34), transparent 72%);
  transform: rotate(-18deg);
  filter: blur(0.5px);
}

.mp-rim {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(158deg, rgba(255, 255, 255, 0.12), transparent 34%, transparent 66%, rgba(255, 107, 61, 0.26));
  mix-blend-mode: overlay;
  opacity: 0.85;
}

.mp-face {
  position: absolute;
  inset: 0;
}

.mp-eye {
  position: absolute;
  top: 45%;
  width: 11.5px;
  height: 13.5px;
  border-radius: 50% 50% 46% 46%;
  background: radial-gradient(circle at 42% 30%, #fffdfa 0%, #ffe9dd 72%, #ffd2be 100%);
  box-shadow: 0 0 8px rgba(255, 236, 222, 0.55);
  transform: translate(calc(var(--mp-eye-x, 0px) * 1.05), calc(var(--mp-eye-y, 0px) * 0.85))
    scaleY(calc(1 - var(--mp-blink, 0) * 0.96));
  transform-origin: 50% 50%;
  will-change: transform;
}

.mp-eye-left { left: 31%; }
.mp-eye-right { right: 31%; }

.mp-eye i {
  position: absolute;
  left: 32%;
  top: 26%;
  width: 4.2px;
  height: 4.6px;
  border-radius: 50%;
  background: #241d2b;
  opacity: 0.92;
}

.mp-creature[data-mood="happy"] .mp-eye {
  height: 10px;
  border-radius: 50% 50% 12% 12%;
  transform: translate(calc(var(--mp-eye-x, 0px) * 1.05), calc(var(--mp-eye-y, 0px) * 0.85 - 1px)) scaleY(0.62);
}

.mp-creature[data-mood="held"] .mp-eye {
  transform: translate(calc(var(--mp-eye-x, 0px) * 1.2), calc(var(--mp-eye-y, 0px) * 0.9)) scale(1.14);
}

.mp-creature[data-mood="dozing"] .mp-eye {
  transform: scaleY(calc(1 - var(--mp-blink, 0) * 0.96)) scaleY(0.1);
}

.mp-cheek {
  position: absolute;
  top: 58%;
  width: 15px;
  height: 9px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 107, 61, 0.5), transparent 70%);
  filter: blur(3px);
  opacity: 0.7;
}

.mp-cheek-left { left: 13%; }
.mp-cheek-right { right: 13%; }

.mp-mouth {
  position: absolute;
  left: 50%;
  top: 63%;
  width: 9px;
  height: 4px;
  margin-left: -4.5px;
  border-bottom: 1.7px solid rgba(255, 240, 233, 0.8);
  border-radius: 0 0 9px 9px;
  transition: width 0.3s var(--mp-ease), height 0.3s var(--mp-ease), border-width 0.3s;
}

.mp-creature[data-mood="happy"] .mp-mouth {
  width: 14px;
  margin-left: -7px;
  height: 7px;
  border-bottom-width: 2px;
  border-bottom-color: rgba(255, 196, 160, 0.9);
}

.mp-creature[data-mood="held"] .mp-mouth {
  width: 6px;
  margin-left: -3px;
  height: 6px;
  border: 1.6px solid rgba(255, 240, 233, 0.6);
  border-radius: 50%;
}

.mp-thread {
  position: absolute;
  inset: 0;
  overflow: visible;
  pointer-events: none;
}

.mp-orbit {
  position: absolute;
  inset: 0;
  overflow: visible;
  pointer-events: none;
}

.mp-ring {
  fill: none;
  stroke: color-mix(in oklab, var(--mp-ember) 62%, transparent);
  stroke-width: 1.2;
  stroke-dasharray: 1.2 6;
  stroke-linecap: round;
  opacity: 0.68;
  transform-box: view-box;
  transform-origin: 66px 68px;
  animation: mp-ring 24s linear infinite;
}

.mp-mote {
  transform-box: view-box;
  transform-origin: 66px 68px;
}

.mp-mote circle {
  fill: var(--mp-gold);
  opacity: 0.85;
  filter: drop-shadow(0 0 3px rgba(255, 107, 61, 0.9));
}

.mp-mote-a { animation: mp-mote 21s linear infinite; }
.mp-mote-b { animation: mp-mote 15s linear infinite reverse; }
.mp-mote-b circle { fill: var(--mp-ember); opacity: 0.6; }

@keyframes mp-ring {
  from { transform: rotate(-15deg); }
  to { transform: rotate(345deg); }
}

@keyframes mp-mote {
  to { transform: rotate(360deg); }
}

.mp-antenna {
  transform-origin: 66px 37px;
  transform: rotate(var(--mp-antenna, 0deg));
}

.mp-antenna path {
  fill: none;
  stroke: color-mix(in oklab, var(--mp-ember) 34%, var(--mp-text-3));
  stroke-width: 1.6;
  stroke-linecap: round;
}

.mp-tip {
  fill: #ffe0b6;
  filter: drop-shadow(0 0 3px rgba(255, 107, 61, 0.95));
}

.mp-tip-halo {
  fill: rgba(255, 107, 61, 0.16);
}

.mp-ribbon {
  transform: translateX(var(--mp-tail, 0px));
  transition: opacity 0.4s ease;
}

.mp-ribbon path {
  fill: none;
  stroke: var(--mp-ember);
  stroke-linecap: round;
}

.mp-r1 { stroke-width: 5.5; opacity: 0.42; }
.mp-r2 { stroke-width: 2.8; opacity: 0.65; }

.mp-zzz {
  position: absolute;
  right: -2px;
  top: -4px;
  font: 600 11px/1 var(--mp-mono);
  color: var(--mp-text-3);
  opacity: 0;
  transform: translateY(4px);
}

.mp-creature[data-mood="dozing"] .mp-zzz {
  opacity: 0.7;
  animation: mp-zzz 3.4s ease-in-out infinite;
}

.mp-creature[data-mood="dozing"] .mp-zzz span + span {
  margin-left: 3px;
  font-size: 8px;
  opacity: 0.6;
}

@keyframes mp-blob {
  0%, 100% { border-radius: 47% 53% 52% 48% / 55% 49% 51% 45%; }
  34% { border-radius: 53% 47% 46% 54% / 48% 55% 45% 52%; }
  67% { border-radius: 49% 51% 55% 45% / 52% 47% 53% 48%; }
}

@keyframes mp-zzz {
  0% { transform: translateY(2px); opacity: 0; }
  30% { opacity: 0.75; }
  100% { transform: translateY(-10px); opacity: 0; }
}

/* ----------------------------------------------------------------- perish */

.mp-perch {
  position: fixed;
  right: 0;
  width: 24px;
  height: 92px;
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--mp-line);
  border-right: 0;
  border-radius: 13px 0 0 13px;
  background: var(--mp-surface-solid);
  box-shadow:
    -10px 0 26px -16px rgba(8, 6, 12, 0.62),
    0 0 0 1px color-mix(in oklab, var(--mp-ember) 8%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, 0.07);
  cursor: pointer;
  transition: width 0.42s var(--mp-spring), border-radius 0.42s var(--mp-spring), background 0.3s ease;
  -webkit-tap-highlight-color: transparent;
}

.mp-perch::before {
  content: "";
  position: absolute;
  top: -12px;
  bottom: -12px;
  right: 0;
  left: -46px;
}

.mp-perch.is-left {
  right: auto;
  left: 0;
  border-right: 1px solid var(--mp-line);
  border-left: 0;
  border-radius: 0 13px 13px 0;
  box-shadow: 8px 0 22px -14px rgba(8, 6, 12, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

.mp-perch.is-left::before {
  left: 0;
  right: -46px;
}

.mp-perch:hover,
.mp-perch.is-hot {
  width: 32px;
  box-shadow:
    -12px 0 30px -16px rgba(255, 107, 61, 0.35),
    0 0 0 1px color-mix(in oklab, var(--mp-ember) 22%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, 0.09);
}

.mp-perch-rail {
  position: absolute;
  left: 0;
  right: 0;
  top: 14px;
  bottom: 14px;
  margin: auto;
  width: 1px;
  background: linear-gradient(180deg, transparent, color-mix(in oklab, var(--mp-ember) 42%, transparent), transparent);
  opacity: 0.55;
}

.mp-perch-dots {
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-items: center;
  transition: transform 0.4s var(--mp-ease);
}

.mp-perch-dots i {
  width: 3.6px;
  height: 3.6px;
  border-radius: 50%;
  background: color-mix(in oklab, var(--mp-text-3) 70%, transparent);
  transition: background 0.3s ease, transform 0.3s ease;
}

.mp-perch.is-right { border-left-color: color-mix(in oklab, var(--mp-ember) 24%, var(--mp-line)); }
.mp-perch.is-left { border-right-color: color-mix(in oklab, var(--mp-ember) 24%, var(--mp-line)); }

.mp-perch-dots i:nth-child(2) {
  width: 5px;
  height: 5px;
  background: var(--mp-ember);
  box-shadow: 0 0 6px var(--mp-ember-glow);
  animation: mp-breathe 2.8s ease-in-out infinite;
}

.mp-perch.is-hot .mp-perch-dots {
  transform: scaleY(1.15);
}

.mp-perch-count {
  position: absolute;
  top: 7px;
  left: 50%;
  transform: translateX(-50%);
  font: 650 10px/1 var(--mp-mono);
  color: var(--mp-ember);
  letter-spacing: 0.02em;
}

@keyframes mp-breathe {
  0%, 100% { opacity: 0.55; transform: scale(0.86); }
  50% { opacity: 1; transform: scale(1.1); }
}

/* ------------------------------------------------------------------- peek */

.mp-peek {
  position: absolute;
  bottom: -34px;
  width: 238px;
  padding: 13px 14px 11px;
  pointer-events: auto;
  border-radius: 16px;
  border: 1px solid var(--mp-line);
  background: var(--mp-surface-solid);
  box-shadow: 0 24px 48px -28px rgba(8, 6, 12, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  animation: mp-peek-in 0.44s var(--mp-ease) both;
}

.mp-peek[data-side="right"] { right: 74px; }
.mp-peek[data-side="left"] { left: 74px; }

.mp-peek-line {
  margin: 0 0 9px;
  font-family: var(--mp-serif);
  font-size: 13.5px;
  line-height: 1.5;
  letter-spacing: 0.01em;
  color: var(--mp-text);
}

.mp-peek-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mp-peek-open {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  border: 0;
  background: none;
  padding: 3px 0;
  font-size: 11.5px;
  color: var(--mp-ember);
  cursor: pointer;
}

.mp-peek-open:hover { color: var(--mp-ember-deep); }

.mp-peek-tail {
  position: absolute;
  top: 50%;
  width: 10px;
  height: 10px;
  margin-top: -5px;
  background: inherit;
  border: 1px solid var(--mp-line);
  border-radius: 2px;
  transform: rotate(45deg);
}

.mp-peek[data-side="right"] .mp-peek-tail { right: -6px; border-left: 0; border-bottom: 0; }
.mp-peek[data-side="left"] .mp-peek-tail { left: -6px; border-right: 0; border-top: 0; }

@keyframes mp-peek-in {
  from { opacity: 0; transform: translateY(6px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* ------------------------------------------------------------------ panel */

.mp-panel-shell {
  position: absolute;
  pointer-events: auto;
  animation: mp-panel-in 0.5s var(--mp-ease) both;
  transform-origin: var(--mp-origin, 50% 50%);
}

.mp-panel-shell[data-side="left"] { --mp-origin: 100% 70%; }
.mp-panel-shell[data-side="right"] { --mp-origin: 0% 70%; }
.mp-panel-shell[data-side="sheet"] { --mp-origin: 50% 100%; }

.mp-root[data-dragging="true"] .mp-panel-shell {
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.16s ease;
}

@keyframes mp-panel-in {
  from { opacity: 0; transform: translateY(10px) scale(0.965); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.mp-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(392px, calc(100vw - 24px));
  height: min(578px, calc(100vh - 28px));
  border-radius: var(--mp-radius);
  border: 1px solid color-mix(in oklab, var(--dsw-alias-border-l1) 96%, transparent);
  background-color: var(--mp-surface-solid);
  background-image: radial-gradient(110% 42% at 50% -8%, rgba(255, 107, 61, 0.03), transparent 66%);
  box-shadow:
    0 32px 70px -38px rgba(6, 4, 10, 0.52),
    0 4px 14px -6px rgba(6, 4, 10, 0.16),
    inset 0 1px 0 rgba(255, 255, 255, 0.075);
  overflow: hidden;
}

/* header ------------------------------------------------------------- */

.mp-panel::before {
  content: "";
  position: absolute;
  left: 18px;
  right: 18px;
  top: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, color-mix(in oklab, var(--mp-ember) 62%, transparent) 32%, color-mix(in oklab, var(--mp-gold) 40%, transparent) 62%, transparent);
  opacity: 0.85;
  pointer-events: none;
}


.mp-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 10px 11px 14px;
  border-bottom: 1px solid var(--mp-line-soft);
  flex: 0 0 auto;
}

.mp-mark {
  position: relative;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 9px;
  background: linear-gradient(150deg, #3a3342, #1a1622);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 4px 10px -6px rgba(0, 0, 0, 0.5);
}

.mp-mark-body {
  display: flex;
  gap: 3.5px;
}

.mp-mark-eye {
  width: 3.6px;
  height: 4.4px;
  border-radius: 50%;
  background: #ffe9dd;
  box-shadow: 0 0 4px rgba(255, 233, 221, 0.6);
}

.mp-id {
  display: flex;
  align-items: baseline;
  gap: 7px;
  min-width: 0;
  flex: 1;
}

.mp-id b {
  font-family: var(--mp-serif);
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.mp-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 10.5px;
  color: var(--mp-text-3);
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.mp-status::before {
  content: "";
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--mp-text-3);
  transition: background 0.3s ease;
}

.mp-status[data-dot="busy"]::before {
  background: var(--mp-ember);
  animation: mp-breathe 1.4s ease-in-out infinite;
}

.mp-head-actions {
  display: flex;
  align-items: center;
  gap: 1px;
}

.mp-icon {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--mp-text-3);
  cursor: pointer;
  transition: color 0.18s ease, background 0.18s ease, transform 0.18s var(--mp-ease);
}

.mp-icon:hover {
  color: var(--mp-text);
  background: var(--mp-well-2);
}

.mp-icon:active { transform: scale(0.92); }
.mp-icon.is-on { color: var(--mp-ember); background: color-mix(in oklab, var(--mp-ember) 12%, transparent); }
.mp-icon-danger:hover { color: var(--mp-alert); }

/* search ------------------------------------------------------------- */

.mp-search {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 10px 12px 0;
  padding: 8px 11px;
  border-radius: 11px;
  border: 1px solid var(--mp-line);
  background: var(--mp-well);
  color: var(--mp-text-3);
  animation: mp-fade-in 0.24s ease both;
}

.mp-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: none;
  outline: none;
  font-size: 12.5px;
  color: var(--mp-text);
}

.mp-search input::placeholder { color: var(--mp-text-3); }

/* hero --------------------------------------------------------------- */

.mp-hero {
  position: relative;
  padding: 13px 16px 11px 18px;
  flex: 0 0 auto;
}

.mp-hero-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 5px;
}

.mp-eyebrow {
  font: 500 9px/1 var(--mp-mono);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: color-mix(in oklab, var(--mp-ember) 82%, var(--mp-text-3));
}

.mp-hero .mp-copy {
  opacity: 0.45;
  transition: opacity 0.2s ease;
  margin-right: -4px;
}

.mp-hero:hover .mp-copy,
.mp-hero:focus-within .mp-copy {
  opacity: 1;
}

.mp-line {
  margin: 0;
  font-family: var(--mp-serif);
  font-size: 15px;
  line-height: 1.52;
  letter-spacing: 0.012em;
  color: var(--mp-text);
  text-wrap: pretty;
  max-height: 70px;
  overflow: auto;
  scrollbar-width: none;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.mp-line::-webkit-scrollbar { display: none; }

.mp-typing {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 0;
}

.mp-typing i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--mp-ember);
  opacity: 0.4;
  animation: mp-dot 1.1s ease-in-out infinite;
}

.mp-typing i:nth-child(2) { animation-delay: 0.14s; }
.mp-typing i:nth-child(3) { animation-delay: 0.28s; }

@keyframes mp-dot {
  0%, 100% { opacity: 0.28; transform: translateY(0); }
  40% { opacity: 1; transform: translateY(-2.5px); }
}

/* ------------------------------------------------------------- opinion */

.mp-opinion {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) auto;
  align-items: start;
  gap: 9px;
  margin: 0 12px 4px;
  padding: 8px 8px 8px 9px;
  border-radius: 12px;
  border: 1px solid var(--mp-line-soft);
  background:
    linear-gradient(90deg, color-mix(in oklab, var(--mp-ember) 4%, transparent), transparent 52%),
    color-mix(in oklab, var(--dsw-alias-bg-layer-2) 34%, transparent);
  animation: mp-fade-in 0.4s var(--mp-ease) both;
  flex: 0 0 auto;
}

.mp-opinion[data-tone="alert"] {
  background:
    linear-gradient(90deg, color-mix(in oklab, var(--mp-alert) 6%, transparent), transparent 55%),
    color-mix(in oklab, var(--dsw-alias-bg-layer-2) 30%, transparent);
  border-color: color-mix(in oklab, var(--mp-alert) 24%, var(--mp-line-soft));
}

.mp-op-index {
  padding-top: 1px;
  font: 500 9.5px/16px var(--mp-mono);
  color: var(--mp-text-3);
  letter-spacing: 0.06em;
}

.mp-op-body { min-width: 0; }

.mp-op-label {
  display: block;
  margin-bottom: 1px;
  font: 500 9px/1.4 var(--mp-mono);
  letter-spacing: 0.14em;
  color: var(--mp-text-3);
}

.mp-opinion[data-tone="alert"] .mp-op-label { color: var(--mp-alert); }
.mp-opinion[data-tone="due"] .mp-op-label { color: var(--mp-ember); }

.mp-op-body p {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: var(--mp-text-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-wrap: pretty;
}

.mp-op-actions {
  display: flex;
  align-items: center;
  gap: 1px;
  margin-top: -1px;
}

.mp-op-next {
  display: grid;
  place-items: center;
  width: 20px;
  height: 22px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--mp-text-3);
  cursor: pointer;
  transition: color 0.18s ease, background 0.18s ease, transform 0.18s var(--mp-ease);
}

.mp-op-next:hover {
  color: var(--mp-ember);
  background: color-mix(in oklab, var(--mp-surface-solid) 90%, #ff6b3d);
  transform: translateX(1px);
}

/* composer ----------------------------------------------------------- */

.mp-composer {
  margin: 8px 12px 6px;
  border-radius: 15px;
  border: 1px solid var(--mp-line);
  background: var(--mp-well);
  transition: border-color 0.24s ease, box-shadow 0.24s ease, background 0.24s ease;
  flex: 0 0 auto;
}

.mp-composer:focus-within {
  border-color: color-mix(in oklab, var(--mp-ember) 46%, var(--mp-line));
  background: var(--mp-well);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mp-ember) 11%, transparent);
}

.mp-input {
  display: block;
  width: 100%;
  min-height: 34px;
  padding: 10px 12px 0;
  border: 0;
  background: none;
  outline: none;
  resize: none;
  font-size: 13px;
  line-height: 1.55;
  color: var(--mp-text);
  overflow: auto;
  scrollbar-width: none;
}

.mp-input::-webkit-scrollbar { display: none; }
.mp-input::placeholder { color: var(--mp-text-3); }

.mp-composer-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 2px 7px 7px 12px;
}

.mp-hint {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 9.5px;
  letter-spacing: 0.01em;
  color: color-mix(in oklab, var(--mp-text-3) 78%, transparent);
}

.mp-send {
  position: relative;
  display: grid;
  place-items: center;
  width: 29px;
  height: 29px;
  flex: 0 0 auto;
  border: 0;
  border-radius: 10px;
  background: linear-gradient(155deg, var(--mp-ember), var(--mp-ember-deep));
  color: #1a0f0a;
  cursor: pointer;
  box-shadow: 0 8px 18px -10px rgba(255, 107, 61, 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.34);
  transition: transform 0.22s var(--mp-spring), opacity 0.2s ease, filter 0.2s ease;
}

.mp-send:hover:not(:disabled) { transform: translateY(-1px) scale(1.04); }
.mp-send:active:not(:disabled) { transform: scale(0.94); }
.mp-send:disabled {
  cursor: default;
  background: color-mix(in oklab, var(--mp-text-3) 18%, transparent);
  color: color-mix(in oklab, var(--mp-text-3) 76%, transparent);
  box-shadow: none;
}

.mp-send-ring {
  position: absolute;
  inset: -5px;
  border-radius: 14px;
  border: 1px solid color-mix(in oklab, var(--mp-ember) 40%, transparent);
  opacity: 0;
}

.mp-send:focus-visible .mp-send-ring { opacity: 1; }

/* list --------------------------------------------------------------- */

.mp-error {
  margin: 0 14px 4px;
  padding: 7px 10px;
  border-radius: 9px;
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--mp-alert);
  background: color-mix(in oklab, var(--mp-alert) 9%, transparent);
  border: 1px solid color-mix(in oklab, var(--mp-alert) 22%, transparent);
}

.mp-list-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 8px 18px 6px;
  font: 500 9.5px/1 var(--mp-mono);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--mp-text-3);
  flex: 0 0 auto;
}

.mp-list-count { letter-spacing: 0.06em; font-variant-numeric: tabular-nums; }

.mp-list {
  flex: 1 1 auto;
  min-height: 0;
  margin: 0;
  padding: 0 8px 6px;
  list-style: none;
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--mp-text-3) 26%, transparent) transparent;
}

.mp-list::-webkit-scrollbar { width: 6px; }
.mp-list::-webkit-scrollbar-thumb { background: color-mix(in oklab, var(--mp-text-3) 22%, transparent); border-radius: 3px; }

.mp-row {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 7px 8px 7px 9px;
  border-radius: 12px;
  transition: background 0.18s ease;
  animation: mp-row-in 0.4s var(--mp-ease) both;
}

.mp-row:nth-child(1) { animation-delay: 0.01s; }
.mp-row:nth-child(2) { animation-delay: 0.03s; }
.mp-row:nth-child(3) { animation-delay: 0.05s; }
.mp-row:nth-child(4) { animation-delay: 0.07s; }
.mp-row:nth-child(5) { animation-delay: 0.09s; }
.mp-row:nth-child(6) { animation-delay: 0.11s; }
.mp-row:nth-child(n + 7) { animation-delay: 0.13s; }

.mp-row:hover { background: var(--mp-well-2); }

.mp-row.is-pinned::before {
  content: "";
  position: absolute;
  left: 0;
  top: 12px;
  bottom: 12px;
  width: 2px;
  border-radius: 2px;
  background: linear-gradient(180deg, var(--mp-ember), transparent);
  opacity: 0.7;
}

.mp-check {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  flex: 0 0 auto;
}

.mp-check-ring {
  display: grid;
  place-items: center;
  width: 16.5px;
  height: 16.5px;
  border-radius: 50%;
  border: 1.4px solid color-mix(in oklab, var(--mp-text-3) 52%, transparent);
  color: transparent;
  transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease, transform 0.2s var(--mp-spring);
}

.mp-check:hover .mp-check-ring {
  border-color: var(--mp-ember);
  transform: scale(1.08);
}

.mp-check[aria-checked="true"] .mp-check-ring {
  background: var(--mp-ember);
  border-color: var(--mp-ember);
  color: #1a0f0a;
}

.mp-check svg { stroke-dasharray: 22; stroke-dashoffset: 22; transition: stroke-dashoffset 0.3s var(--mp-ease); }
.mp-check[aria-checked="true"] svg { stroke-dashoffset: 0; }

.mp-row-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }

.mp-row-title {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
  cursor: text;
  font-size: 13px;
  line-height: 1.45;
  font-weight: 500;
  letter-spacing: 0.005em;
  color: var(--mp-text);
}

.mp-row-text {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-wrap: pretty;
}

.mp-row.is-done .mp-row-text {
  color: var(--mp-text-3);
  text-decoration: line-through;
  text-decoration-color: color-mix(in oklab, var(--mp-text-3) 60%, transparent);
  text-decoration-thickness: 1px;
}

.mp-row-edit {
  width: 100%;
  border: 0;
  border-bottom: 1px solid var(--mp-ember);
  background: none;
  outline: none;
  padding: 1px 0 3px;
  font-size: 13.2px;
  line-height: 1.45;
  color: var(--mp-text);
}

.mp-row-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  font-size: 10.5px;
  color: var(--mp-text-3);
}

.mp-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 5px 1px 4px;
  border-radius: 5px;
  background: var(--mp-well-2);
  font: 500 10px/1.5 var(--mp-mono);
  color: var(--mp-text-3);
  white-space: nowrap;
}

.mp-link {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  max-width: 164px;
  padding: 1px 6px 1px 3px;
  border-radius: 5px;
  background: color-mix(in oklab, var(--mp-ember) 9%, transparent);
  font: 500 10px/1.6 var(--mp-mono);
  color: var(--mp-ember-deep);
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: background 140ms ease, color 140ms ease;
}

.mp-link svg { flex: none; opacity: 0.9; }

.mp-link:hover {
  background: color-mix(in oklab, var(--mp-ember) 17%, transparent);
  color: var(--mp-ember);
}

.mp-inline-link {
  color: var(--mp-ember-deep);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 2px;
  text-decoration-color: color-mix(in oklab, var(--mp-ember) 42%, transparent);
  word-break: break-all;
}

.mp-inline-link:hover { text-decoration-color: currentColor; }

.mp-line-text .mp-inline-link { text-decoration-color: color-mix(in oklab, var(--mp-ember) 34%, transparent); }

[data-theme='dark'] .mp-link,
[data-theme='dark'] .mp-inline-link { color: #ff8a63; }

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) .mp-link,
  :root:not([data-theme='light']) .mp-inline-link { color: #ff8a63; }
}

.mp-chip.is-alert {
  color: var(--mp-alert);
  background: color-mix(in oklab, var(--mp-alert) 12%, transparent);
}

.mp-tag {
  color: color-mix(in oklab, var(--mp-ember) 74%, var(--mp-text-3));
  font-size: 10.5px;
}

.mp-meta { font-size: 10.5px; }

.mp-row-actions {
  display: flex;
  align-items: center;
  gap: 0;
  opacity: 0;
  transform: translateX(3px);
  transition: opacity 0.2s ease, transform 0.24s var(--mp-ease);
  flex: 0 0 auto;
}

.mp-row:hover .mp-row-actions,
.mp-row:focus-within .mp-row-actions,
.mp-row.is-pinned .mp-row-actions {
  opacity: 1;
  transform: translateX(0);
}

.mp-row-actions .mp-icon { width: 23px; height: 23px; }
.mp-row-actions .mp-icon.is-on { color: var(--mp-ember); }

/* copy button --------------------------------------------------------- */

.mp-copy {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 7px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--mp-text-3);
  font-size: 10.5px;
  line-height: 1.4;
  cursor: pointer;
  transition: color 0.18s ease, background 0.18s ease, border-color 0.18s ease;
  white-space: nowrap;
}

.mp-copy:hover {
  color: var(--mp-text);
  background: var(--mp-well-2);
  border-color: var(--mp-line-soft);
}

.mp-copy.is-icon { padding: 3px 5px; }

.mp-copy.is-done {
  color: var(--mp-ember);
  border-color: color-mix(in oklab, var(--mp-ember) 30%, transparent);
  background: color-mix(in oklab, var(--mp-surface-solid) 90%, #ff6b3d);
}

.mp-copy-icon { display: grid; place-items: center; }

.mp-copy-burst {
  position: absolute;
  inset: -2px;
  border-radius: 9px;
  border: 1px solid var(--mp-ember);
  opacity: 0;
  pointer-events: none;
}

.mp-copy.is-done .mp-copy-burst { animation: mp-burst 0.5s var(--mp-ease); }

@keyframes mp-burst {
  from { opacity: 0.7; transform: scale(0.9); }
  to { opacity: 0; transform: scale(1.22); }
}

/* empty --------------------------------------------------------------- */

.mp-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 30px 18px 24px;
  text-align: center;
  animation: mp-fade-in 0.5s var(--mp-ease) both;
}

.mp-empty-art {
  position: relative;
  width: 46px;
  height: 38px;
  border-radius: 46% 54% 52% 48% / 58% 50% 50% 42%;
  border: 1.4px dashed color-mix(in oklab, var(--mp-text-3) 40%, transparent);
  transform: rotate(-4deg);
}

.mp-empty-art span {
  position: absolute;
  top: 46%;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: color-mix(in oklab, var(--mp-text-3) 55%, transparent);
}

.mp-empty-art span:first-child { left: 32%; }
.mp-empty-art span:last-child { right: 32%; }

.mp-empty p {
  margin: 0;
  font-family: var(--mp-serif);
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--mp-text-3);
  max-width: 240px;
}

.mp-starters {
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-top: 4px;
  border-top: 1px solid var(--mp-line-soft);
}

.mp-starters button {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 4px;
  border: 0;
  border-bottom: 1px solid var(--mp-line-soft);
  background: transparent;
  color: var(--mp-text-2);
  font-size: 11.5px;
  line-height: 1.4;
  text-align: left;
  cursor: pointer;
  transition: color 0.2s ease, background 0.2s ease, padding 0.24s var(--mp-ease);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mp-starters button span {
  color: var(--mp-ember);
  font-size: 12px;
  line-height: 1;
}

.mp-starters button:hover {
  color: var(--mp-text);
  padding-left: 9px;
  background: color-mix(in oklab, var(--mp-ember) 5%, transparent);
}

/* footer -------------------------------------------------------------- */

.mp-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px 8px 12px;
  border-top: 1px solid var(--mp-line-soft);
  flex: 0 0 auto;
}

.mp-foot-left,
.mp-foot-right { display: flex; align-items: center; gap: 2px; }

.mp-text-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 6px;
  border: 0;
  border-radius: 7px;
  background: none;
  color: var(--mp-text-3);
  font-size: 10.5px;
  cursor: pointer;
  transition: color 0.18s ease, background 0.18s ease;
}

.mp-text-btn:hover { color: var(--mp-text); background: var(--mp-well-2); }
.mp-text-btn.mp-quiet { color: color-mix(in oklab, var(--mp-text-3) 70%, transparent); }
.mp-text-btn.mp-quiet:hover { color: var(--mp-text-2); }

.mp-kbd {
  margin-left: 4px;
  padding: 2px 5px;
  border-radius: 5px;
  border: 1px solid var(--mp-line-soft);
  font: 500 9.5px/1.4 var(--mp-mono);
  color: color-mix(in oklab, var(--mp-text-3) 80%, transparent);
  letter-spacing: 0.04em;
  white-space: nowrap;
}

/* settings ------------------------------------------------------------ */

.mp-settings { height: auto; max-height: min(566px, calc(100vh - 28px)); }

.mp-set-body { display: flex; flex-direction: column; gap: 14px; padding: 16px 18px 18px; overflow: auto; }

.mp-field { display: flex; flex-direction: column; gap: 6px; }
.mp-field span { font: 500 9.5px/1 var(--mp-mono); letter-spacing: 0.14em; text-transform: uppercase; color: var(--mp-text-3); }

.mp-field input {
  padding: 8px 10px;
  border-radius: 9px;
  border: 1px solid var(--mp-line);
  background: var(--mp-well);
  outline: none;
  font-size: 13px;
  color: var(--mp-text);
}

.mp-field input:focus { border-color: color-mix(in oklab, var(--mp-ember) 50%, var(--mp-line)); }

.mp-switch { display: flex; align-items: center; gap: 12px; cursor: pointer; }
.mp-switch span { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.mp-switch b { font-size: 12.5px; font-weight: 500; }
.mp-switch small { font-size: 10.5px; color: var(--mp-text-3); }
.mp-switch input { position: absolute; opacity: 0; pointer-events: none; }

.mp-switch i {
  position: relative;
  width: 34px;
  height: 20px;
  border-radius: 10px;
  background: var(--mp-well-2);
  border: 1px solid var(--mp-line);
  transition: background 0.24s ease, border-color 0.24s ease;
  flex: 0 0 auto;
}

.mp-switch i::after {
  content: "";
  position: absolute;
  left: 2px;
  top: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--mp-text-3);
  transition: transform 0.26s var(--mp-spring), background 0.24s ease;
}

.mp-switch input:checked + i { background: color-mix(in oklab, var(--mp-ember) 26%, transparent); border-color: color-mix(in oklab, var(--mp-ember) 50%, transparent); }
.mp-switch input:checked + i::after { transform: translateX(14px); background: var(--mp-ember); }

.mp-set-meta { display: flex; flex-direction: column; gap: 4px; font-size: 10.5px; color: var(--mp-text-3); }
.mp-set-meta p { margin: 0; }
.mp-set-meta code { font-family: var(--mp-mono); font-size: 10px; word-break: break-all; color: var(--mp-text-2); }
.mp-warn { color: var(--mp-alert); }

.mp-danger {
  align-self: flex-start;
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid color-mix(in oklab, var(--mp-alert) 30%, transparent);
  background: color-mix(in oklab, var(--mp-alert) 8%, transparent);
  color: var(--mp-alert);
  font-size: 11px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.mp-danger:hover { background: color-mix(in oklab, var(--mp-alert) 16%, transparent); }

.mp-loading { display: grid; place-items: center; }

/* toast --------------------------------------------------------------- */

.mp-toast {
  position: fixed;
  left: 50%;
  bottom: 26px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px 8px 14px;
  border-radius: 11px;
  border: 1px solid var(--mp-line);
  background: var(--mp-surface-solid);
  box-shadow: 0 18px 40px -24px rgba(6, 4, 10, 0.6);
  pointer-events: auto;
  font-size: 11.5px;
  color: var(--mp-text-2);
  animation: mp-toast-in 0.4s var(--mp-ease) both;
  z-index: 2;
}

.mp-toast[data-tone="calm"] { color: var(--mp-text-2); }

.mp-toast button {
  padding: 3px 7px;
  border-radius: 6px;
  border: 0;
  background: color-mix(in oklab, var(--mp-ember) 14%, transparent);
  color: var(--mp-ember);
  font-size: 11px;
  cursor: pointer;
}

@keyframes mp-toast-in {
  from { opacity: 0; transform: translate(-50%, 8px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

@keyframes mp-row-in {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes mp-fade-in {
  from { opacity: 0; transform: translateY(3px); }
  to { opacity: 1; transform: translateY(0); }
}

/* --------------------------------------------------------- reduced motion */


/* --------------------------------------------------------------- 0.2.0 UI */

.mp-views {
  display: flex;
  align-items: center;
  gap: 2px;
  margin: 2px 0 6px;
  padding: 2px;
  border-radius: 8px;
  background: var(--mp-well-2);
}

.mp-views button {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 5px 6px;
  border: 0;
  border-radius: 6px;
  background: none;
  font: 500 11.5px/1.2 var(--mp-sans);
  color: var(--mp-text-3);
  cursor: pointer;
  transition: background 160ms ease, color 160ms ease;
}

.mp-views button b {
  font: 500 10px/1 var(--mp-mono);
  opacity: 0.66;
}

.mp-views button:hover { color: var(--mp-text-2); }

.mp-views button[data-on='true'] {
  background: var(--mp-well);
  color: var(--mp-text);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18);
}

.mp-alert {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 8px;
  padding: 8px 9px;
  border-radius: 10px;
  background: color-mix(in oklab, var(--mp-surface-solid) 90%, #ff6b3d);
  border: 1px solid color-mix(in oklab, var(--mp-ember) 26%, transparent);
}

.mp-alert-dot {
  width: 7px;
  height: 7px;
  flex: none;
  border-radius: 50%;
  background: var(--mp-ember);
  box-shadow: 0 0 0 4px color-mix(in oklab, var(--mp-ember) 16%, transparent);
}

.mp-alert-body { display: grid; gap: 1px; min-width: 0; flex: 1; }
.mp-alert-body b { font: 600 12px/1.3 var(--mp-sans); color: var(--mp-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mp-alert-body small { font: 400 10px/1.3 var(--mp-mono); color: var(--mp-text-3); }

.mp-alert-do,
.mp-alert-later {
  border: 0;
  border-radius: 6px;
  padding: 4px 7px;
  font: 600 10.5px/1.2 var(--mp-sans);
  cursor: pointer;
}

.mp-alert-do { background: var(--mp-ember); color: #1b1410; }
.mp-alert-later { background: transparent; color: var(--mp-ember-deep); }
.mp-alert-close { border: 0; background: none; color: var(--mp-text-3); cursor: pointer; padding: 2px; }

.mp-chip-btn {
  border: 0;
  cursor: pointer;
  transition: background 140ms ease, color 140ms ease;
}

.mp-chip-btn:hover {
  background: color-mix(in oklab, var(--mp-ember) 12%, transparent);
  color: var(--mp-ember-deep);
}

.mp-edit { display: grid; gap: 5px; padding: 2px 0 4px; }

.mp-row-body {
  width: 100%;
  min-height: 34px;
  padding: 5px 7px;
  border-radius: 6px;
  border: 1px solid color-mix(in oklab, var(--mp-line) 70%, transparent);
  background: var(--mp-well-2);
  color: var(--mp-text);
  font: 400 11.5px/1.45 var(--mp-sans);
  resize: vertical;
}

.mp-row-body:focus { outline: 1px solid color-mix(in oklab, var(--mp-ember) 52%, transparent); }

.mp-edit-actions { display: flex; gap: 6px; }

.mp-mini {
  border: 0;
  border-radius: 5px;
  padding: 3px 9px;
  background: var(--mp-ember);
  color: #1b1410;
  font: 600 10.5px/1.4 var(--mp-sans);
  cursor: pointer;
}

.mp-mini-quiet { background: var(--mp-well-2); color: var(--mp-text-2); }

.mp-sched {
  display: grid;
  gap: 6px;
  margin-top: 6px;
  padding: 7px;
  border-radius: 8px;
  background: var(--mp-well-2);
  border: 1px solid color-mix(in oklab, var(--mp-line) 60%, transparent);
}

.mp-sched-input {
  width: 100%;
  border: 0;
  border-bottom: 1px solid color-mix(in oklab, var(--mp-line) 80%, transparent);
  background: none;
  padding: 3px 1px;
  font: 400 11.5px/1.4 var(--mp-sans);
  color: var(--mp-text);
}

.mp-sched-input:focus { outline: 0; border-bottom-color: var(--mp-ember); }

.mp-sched-quick { display: flex; gap: 4px; flex-wrap: wrap; }

.mp-sched-quick button {
  border: 0;
  border-radius: 999px;
  padding: 2px 8px;
  background: var(--mp-well);
  color: var(--mp-text-2);
  font: 500 10px/1.6 var(--mp-sans);
  cursor: pointer;
}

.mp-sched-quick button:hover { color: var(--mp-ember-deep); }

.mp-op-do {
  border: 0;
  border-radius: 6px;
  padding: 3px 8px;
  margin-right: 2px;
  background: color-mix(in oklab, var(--mp-ember) 14%, transparent);
  color: var(--mp-ember-deep);
  font: 600 10.5px/1.4 var(--mp-sans);
  cursor: pointer;
  white-space: nowrap;
}

.mp-op-do:hover { background: color-mix(in oklab, var(--mp-ember) 22%, transparent); }

.mp-peek-alert { min-width: 220px; }

.mp-peek-label {
  display: inline-block;
  margin-bottom: 3px;
  font: 600 9.5px/1 var(--mp-sans);
  letter-spacing: 0.08em;
  color: var(--mp-ember);
  text-transform: uppercase;
}

.mp-peek-do,
.mp-peek-snooze {
  border: 0;
  border-radius: 6px;
  padding: 4px 9px;
  font: 600 10.5px/1.3 var(--mp-sans);
  cursor: pointer;
}

.mp-peek-do { background: var(--mp-ember); color: #1b1410; }
.mp-peek-snooze { background: color-mix(in oklab, var(--mp-ember) 12%, transparent); color: var(--mp-ember-deep); }
.mp-peek-dismiss { border: 0; background: none; color: var(--mp-text-3); cursor: pointer; padding: 2px 4px; }

@media (prefers-reduced-motion: reduce) {
  .mp-root *,
  .mp-root *::before,
  .mp-root *::after {
    animation-duration: 0.001ms !important;
    animation-delay: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    transition-delay: 0.001ms !important;
  }

  .mp-body { animation: none; }
}

/* ------------------------------------------------------------- narrow view */

@media (max-width: 719px) {
  .mp-panel {
    width: calc(100vw - 20px);
    height: min(70vh, 560px);
    border-radius: 20px;
  }

  .mp-peek { width: min(244px, calc(100vw - 118px)); }
  .mp-hint { max-width: 150px; }
  .mp-kbd { display: none; }
}

/* light theme: the creature keeps its ink, the paper gets warmer */
@media (prefers-color-scheme: light) {
  .mp-body {
    background:
      radial-gradient(74% 56% at 50% 102%, rgba(255, 107, 61, 0.34), transparent 68%),
      radial-gradient(96% 96% at 30% 16%, #514a58 0%, #2c2633 44%, #17131b 100%);
  }
}

/* ── 推动者 · 目标页签 ─────────────────────────────────────────── */
.mp-views button { position: relative; }
.mp-view-dot { position: absolute; top: 4px; right: 6px; width: 5px; height: 5px; border-radius: 50%; background: var(--mp-ember); box-shadow: 0 0 0 2px var(--mp-well-2); }
.mp-goals { display: grid; gap: 10px; padding: 2px 0 6px; max-height: min(56vh, 520px); overflow: auto; overscroll-behavior: contain; }
.mp-goals::-webkit-scrollbar { width: 0; }
.mp-eyebrow { font: 600 10px/1.2 var(--mp-sans); letter-spacing: 0.08em; color: var(--mp-text-3); }

.mp-goal { position: relative; display: grid; gap: 10px; padding: 12px 12px 12px 14px; border-radius: 14px; background: var(--mp-well); border: 1px solid var(--mp-line-soft); }
.mp-goal::before { content: ''; position: absolute; left: 0; top: 14px; bottom: 14px; width: 2px; border-radius: 2px; background: var(--mp-line-strong); }
.mp-goal[data-state='behind']::before { background: var(--mp-gold); }
.mp-goal[data-state='stalled']::before { background: var(--mp-ember); }
.mp-goal[data-state='paused'] { opacity: 0.7; }
.mp-goal-head { display: flex; align-items: flex-start; gap: 8px; position: relative; }
.mp-goal-head > div { flex: 1; min-width: 0; display: grid; gap: 2px; }
.mp-goal-head b { font: 600 13.5px/1.35 var(--mp-sans); color: var(--mp-text); }
.mp-goal-head small { font: 400 11px/1.4 var(--mp-sans); color: var(--mp-text-3); }
.mp-goal[data-state='stalled'] .mp-goal-head small { color: var(--mp-ember); }
.mp-goal-menu { position: absolute; right: 0; top: 26px; z-index: 3; display: grid; min-width: 112px; padding: 4px; border-radius: 10px; background: var(--mp-surface-solid); border: 1px solid var(--mp-line); box-shadow: 0 10px 28px -10px rgba(0, 0, 0, 0.4); }
.mp-goal-menu button { text-align: left; padding: 7px 9px; border: 0; border-radius: 7px; background: none; font: 500 12px/1.2 var(--mp-sans); color: var(--mp-text-2); cursor: pointer; }
.mp-goal-menu button:hover { background: var(--mp-well-2); color: var(--mp-text); }

.mp-goal-metric { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 4px 10px; }
.mp-goal-metric span { font: 500 11.5px/1 var(--mp-mono); color: var(--mp-text-2); }
.mp-goal-metric span b { font-weight: 600; color: var(--mp-text); }
.mp-goal-metric small { grid-column: 1 / -1; font: 400 10.5px/1 var(--mp-sans); color: var(--mp-text-3); }
.mp-goal-bar { display: block; height: 6px; border-radius: 6px; background: var(--mp-well-2); overflow: hidden; }
.mp-goal-bar i { display: block; height: 100%; border-radius: inherit; background: var(--mp-text); transition: width 600ms var(--mp-ease); }
.mp-goal-bar[data-behind='1'] i { background: var(--mp-ember); }

.mp-goal-cadence { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; }
.mp-goal-cadence li { display: grid; grid-template-columns: 1fr auto auto; align-items: baseline; gap: 6px; font: 400 12px/1.4 var(--mp-sans); color: var(--mp-text-2); }
.mp-goal-cadence b { font: 600 11.5px/1 var(--mp-mono); color: var(--mp-text); }
.mp-goal-cadence b[data-done='1'] { color: var(--dsw-alias-state-success-primary, #1f9d55); }
.mp-goal-cadence small { font: 400 10.5px/1 var(--mp-sans); color: var(--mp-text-3); }

.mp-goal-nudge { margin: 0; padding: 8px 10px; border-radius: 9px; font: 500 12px/1.55 var(--mp-sans); color: var(--mp-text); background: color-mix(in oklab, var(--mp-well-2) 70%, var(--mp-ember) 12%); }
.mp-goal-hint { margin: 0; font: 400 11.5px/1.6 var(--mp-sans); color: var(--mp-text-3); }
.mp-goal-sugs { display: grid; gap: 6px; }
.mp-sug { display: grid; gap: 4px; padding: 9px 10px; border-radius: 10px; background: var(--mp-well-2); }
.mp-sug p { margin: 0; font: 400 12.5px/1.6 var(--mp-sans); color: var(--mp-text-2); }
.mp-sug .mp-sug-what { color: var(--mp-text); }
.mp-sug .mp-sug-what b { font-weight: 600; }
.mp-sug-foot { display: flex; align-items: center; gap: 8px; margin-top: 2px; }
.mp-sug-foot small { flex: 1; min-width: 0; font: 400 10.5px/1.45 var(--mp-sans); color: var(--mp-text-3); }
.mp-sug-foot button { flex: none; padding: 5px 10px; border-radius: 999px; border: 1px solid var(--mp-line); background: var(--mp-well); font: 500 11px/1 var(--mp-sans); color: var(--mp-text); cursor: pointer; transition: background 160ms ease, border-color 160ms ease; }
.mp-sug-foot button:hover:not(:disabled) { border-color: var(--mp-ember); }
.mp-sug-foot button:disabled { opacity: 0.55; cursor: default; }

.mp-tick { display: grid; gap: 6px; padding-top: 8px; border-top: 1px dashed var(--mp-line-soft); }
.mp-tick ul { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }
.mp-tick label { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 8px; padding: 5px 4px; border-radius: 8px; cursor: pointer; }
.mp-tick label:hover { background: var(--mp-well-2); }
.mp-tick label input[type='checkbox'] { position: absolute; opacity: 0; pointer-events: none; }
.mp-tick-box { width: 15px; height: 15px; border-radius: 5px; display: grid; place-items: center; border: 1.5px solid var(--mp-line-strong); color: transparent; transition: background 160ms ease, border-color 160ms ease, transform 220ms var(--mp-spring); }
.mp-tick label[data-on='1'] .mp-tick-box { background: var(--mp-ember); border-color: var(--mp-ember); color: #fff; transform: scale(1.04); }
.mp-tick-label { font: 400 12.5px/1.4 var(--mp-sans); color: var(--mp-text); }
.mp-tick label[data-on='1'] .mp-tick-label { color: var(--mp-text-2); }
.mp-tick label small { font: 400 10.5px/1 var(--mp-mono); color: var(--mp-text-3); }
.mp-tick label input:focus-visible + .mp-tick-box { outline: 2px solid var(--mp-ember); outline-offset: 2px; }
.mp-tick-metric { display: flex; align-items: center; gap: 6px; padding: 2px 4px; font: 400 12px/1.4 var(--mp-sans); color: var(--mp-text-2); }
.mp-tick-metric input { width: 86px; padding: 5px 8px; border-radius: 7px; border: 1px solid var(--mp-line); background: var(--mp-well-2); font: 500 12px/1 var(--mp-mono); color: var(--mp-text); outline: none; }
.mp-tick-metric input:focus { border-color: var(--mp-ember); }
.mp-tick-save { justify-self: end; padding: 6px 12px; border-radius: 999px; border: 0; background: var(--mp-ember); color: #fff; font: 600 11.5px/1 var(--mp-sans); cursor: pointer; transition: opacity 160ms ease, transform 160ms ease; }
.mp-tick-save:disabled { opacity: 0.35; cursor: default; }
.mp-tick-save:active:not(:disabled) { transform: scale(0.97); }

.mp-goals-empty { text-align: left; padding: 14px 4px; }
.mp-goals-empty p { margin: 0 0 8px; font: 400 12.5px/1.6 var(--mp-sans); color: var(--mp-text-2); }
.mp-goals-how b { color: var(--mp-text); font-weight: 600; }
.mp-goals-empty small { font: 400 11px/1.6 var(--mp-sans); color: var(--mp-text-3); }
.mp-goals-archived summary { cursor: pointer; font: 500 11px/1.4 var(--mp-sans); color: var(--mp-text-3); list-style: none; }
.mp-goals-archived ul { display: grid; gap: 4px; margin: 6px 0 0; padding: 0; list-style: none; }
.mp-goals-archived li { display: flex; align-items: center; gap: 8px; font: 400 12px/1.4 var(--mp-sans); color: var(--mp-text-2); }
.mp-goals-archived li span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mp-goals-archived li button { border: 0; background: none; color: var(--mp-ember); font: 500 11px/1 var(--mp-sans); cursor: pointer; }

.mp-setup { display: grid; gap: 10px; padding: 12px; border-radius: 14px; background: color-mix(in oklab, var(--mp-well) 88%, var(--mp-ember) 6%); border: 1px solid color-mix(in oklab, var(--mp-line) 60%, var(--mp-ember) 30%); }
.mp-setup-head { display: grid; gap: 3px; }
.mp-setup-head b { font: 600 13px/1.35 var(--mp-sans); color: var(--mp-text); }
.mp-setup-head small { font: 400 11.5px/1.55 var(--mp-sans); color: var(--mp-text-2); }
.mp-setup-list { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
.mp-setup-list li { display: grid; grid-template-columns: auto 1fr; gap: 8px; align-items: start; }
.mp-setup-list li > div { display: grid; gap: 1px; }
.mp-setup-list b { font: 500 12px/1.35 var(--mp-sans); color: var(--mp-text); }
.mp-setup-list small { font: 400 11px/1.45 var(--mp-sans); color: var(--mp-text-3); }
.mp-setup-mark { width: 16px; height: 16px; margin-top: 1px; border-radius: 50%; display: grid; place-items: center; font: 600 12px/1 var(--mp-sans); color: var(--mp-text-3); background: var(--mp-well-2); }
.mp-setup-list li[data-on='1'] .mp-setup-mark { background: var(--dsw-alias-state-success-primary, #1f9d55); color: #fff; }
.mp-setup-bot p { margin: 0 0 8px; font: 400 12px/1.6 var(--mp-sans); color: var(--mp-text-2); }
.mp-setup-acts { display: flex; align-items: center; gap: 10px; }
.mp-setup-primary { padding: 7px 13px; border-radius: 999px; border: 0; background: var(--mp-ember); color: #fff; font: 600 12px/1 var(--mp-sans); cursor: pointer; box-shadow: 0 6px 16px -8px var(--mp-ember-glow); }
.mp-setup-note { margin: 0; font: 400 11.5px/1.6 var(--mp-sans); color: var(--mp-text-2); }
.mp-setup-soon { display: block; margin-top: 6px; font: 400 10.5px/1.5 var(--mp-sans); color: var(--mp-text-3); }
@media (prefers-reduced-motion: reduce) { .mp-goal-bar i, .mp-tick-box { transition: none; } }

/* 着急 · a goal has stalled: eyes wide and lifted, mouth a small flat worry, aura quickens */
.mp-creature[data-mood="urgent"] .mp-eye {
  height: 7px;
  transform: translate(calc(var(--mp-eye-x, 0px) * 0.8), calc(var(--mp-eye-y, 0px) * 0.6 - 1.5px)) scale(1.1, 1.05);
}
.mp-creature[data-mood="urgent"] .mp-mouth {
  width: 8px;
  margin-left: -4px;
  height: 3px;
  border-bottom: 0;
  border-top: 1.7px solid rgba(255, 220, 205, 0.85);
  border-radius: 9px 9px 0 0;
  top: 66%;
}
.mp-creature[data-mood="urgent"] .mp-aura {
  background:
    radial-gradient(circle at 50% 62%, rgba(255, 107, 61, 0.6) 0%, transparent 64%),
    radial-gradient(circle at 50% 40%, rgba(255, 107, 61, 0.22) 0%, transparent 58%);
  animation: mp-urgent 1.1s ease-in-out infinite;
}
@keyframes mp-urgent { 50% { opacity: 0.55; transform: scale(1.06); } }
@media (prefers-reduced-motion: reduce) { .mp-creature[data-mood="urgent"] .mp-aura { animation: none; } }
.mp-peek-goal .mp-peek-label { color: var(--mp-ember); }

/* 发到微信（经 DS Bot） */
.mp-phone { display: grid; gap: 10px; padding: 12px 14px; border-radius: 14px; background: var(--mp-surface-2, rgba(127,127,127,.06)); box-shadow: inset 0 0 0 1px var(--mp-line, rgba(127,127,127,.16)); }
.mp-phone-head { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 10px; align-items: center; }
.mp-phone-head b { display: block; font: 600 12.5px/1.4 var(--mp-sans); color: var(--mp-text); }
.mp-phone-head small { display: block; margin-top: 2px; font: 400 11px/1.55 var(--mp-sans); color: var(--mp-text-2); }
.mp-phone-dot { display: block; flex: none; width: 8px; height: 8px; border-radius: 999px; background: var(--mp-text-3, #9a9a9a); }
.mp-phone[data-on="1"] .mp-phone-dot { background: #1f9d55; box-shadow: 0 0 0 3px rgba(31,157,85,.16); }
.mp-phone button { font: 500 11.5px/1 var(--mp-sans); color: var(--mp-text); height: 26px; padding: 0 10px; border-radius: 8px; border: 0; background: var(--mp-surface, #fff); box-shadow: inset 0 0 0 1px var(--mp-line, rgba(127,127,127,.2)); cursor: pointer; transition: background .15s, transform .2s; }
.mp-phone button:hover:not(:disabled) { background: var(--mp-hover, rgba(127,127,127,.1)); }
.mp-phone button:active:not(:disabled) { transform: scale(.97); }
.mp-phone button:disabled { opacity: .5; cursor: default; }
.mp-phone-body { display: grid; gap: 10px; animation: mp-phone-in .22s cubic-bezier(.16,1,.3,1) both; }
@keyframes mp-phone-in { from { opacity: 0; transform: translateY(-4px); } }
.mp-phone-note { margin: 0; font: 400 11.5px/1.6 var(--mp-sans); color: var(--mp-text-2); }
.mp-phone-modes { display: grid; gap: 6px; }
.mp-phone-modes button { display: grid; gap: 2px; height: auto; padding: 8px 10px; text-align: left; }
.mp-phone-modes button b { font: 600 12px/1.3 var(--mp-sans); }
.mp-phone-modes button small { font: 400 10.5px/1.4 var(--mp-sans); color: var(--mp-text-2); }
.mp-phone-modes button[data-on="1"] { box-shadow: inset 0 0 0 1.5px var(--mp-accent, #d1471b); background: color-mix(in srgb, var(--mp-accent, #d1471b) 7%, var(--mp-surface, #fff)); }
.mp-phone-bots, .mp-phone-log { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
.mp-phone-bots li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: center; }
.mp-phone-bots b { display: block; font: 600 12px/1.3 var(--mp-sans); color: var(--mp-text); }
.mp-phone-bots small { font: 400 10.5px/1.4 var(--mp-sans); color: var(--mp-text-2); }
.mp-phone-log li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; font: 400 11px/1.5 var(--mp-sans); color: var(--mp-text-2); }
.mp-phone-log li span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mp-phone-log small[data-s="sent"] { color: #1f9d55; }
.mp-phone-acts { display: flex; gap: 6px; }
.mp-phone-quiet { margin-left: auto; color: var(--mp-text-2) !important; }
@media (prefers-reduced-motion: reduce) { .mp-phone-body { animation: none; } }
`;var b=he(require("react"),1),Xt={fill:"none",stroke:"currentColor",strokeWidth:1.6,strokeLinecap:"round",strokeLinejoin:"round"};function A({name:e,size:l=15,...a}){let n={width:l,height:l,viewBox:"0 0 20 20","aria-hidden":"true",...Xt,...a};switch(e){case"send":return b.default.createElement("svg",{...n},b.default.createElement("path",{d:"M4.5 10h11M11 5.5 15.5 10 11 14.5"}));case"search":return b.default.createElement("svg",{...n},b.default.createElement("circle",{cx:"9",cy:"9",r:"4.6"}),b.default.createElement("path",{d:"m12.6 12.6 3 3"}));case"copy":return b.default.createElement("svg",{...n},b.default.createElement("rect",{x:"7",y:"7",width:"8.5",height:"8.5",rx:"2"}),b.default.createElement("path",{d:"M12.5 5.2V5a1.6 1.6 0 0 0-1.6-1.6H5.6A1.6 1.6 0 0 0 4 5v5.3c0 .9.7 1.6 1.6 1.6h.2"}));case"check":return b.default.createElement("svg",{...n},b.default.createElement("path",{d:"m4.8 10.4 3.4 3.4 7-7.6"}));case"pin":return b.default.createElement("svg",{...n},b.default.createElement("path",{d:"M7.2 3.6h5.6l-.7 4.2 2.4 2.5H5.5l2.4-2.5z"}),b.default.createElement("path",{d:"M10 10.3v6"}));case"trash":return b.default.createElement("svg",{...n},b.default.createElement("path",{d:"M4.4 6.2h11.2M8 6.2V4.6c0-.6.4-1 1-1h2c.6 0 1 .4 1 1v1.6M6.4 6.2l.6 9c0 .6.5 1 1 1h4c.5 0 1-.4 1-1l.6-9"}));case"minus":return b.default.createElement("svg",{...n},b.default.createElement("path",{d:"M5 10h10"}));case"close":return b.default.createElement("svg",{...n},b.default.createElement("path",{d:"m5.6 5.6 8.8 8.8M14.4 5.6l-8.8 8.8"}));case"spark":return b.default.createElement("svg",{...n},b.default.createElement("path",{d:"M10 3.4c.6 3 1.9 4.3 4.9 4.9-3 .6-4.3 1.9-4.9 4.9-.6-3-1.9-4.3-4.9-4.9 3-.6 4.3-1.9 4.9-4.9Z"}),b.default.createElement("path",{d:"M15.2 13.4c.3 1.4.9 2 2.3 2.3-1.4.3-2 .9-2.3 2.3-.3-1.4-.9-2-2.3-2.3 1.4-.3 2-.9 2.3-2.3Z"}));case"clock":return b.default.createElement("svg",{...n},b.default.createElement("circle",{cx:"10",cy:"10",r:"6.4"}),b.default.createElement("path",{d:"M10 6.4V10l2.6 1.6"}));case"inbox":return b.default.createElement("svg",{...n},b.default.createElement("path",{d:"M3.6 10.4 6 4.6h8l2.4 5.8v4.2c0 .6-.4 1-1 1H4.6c-.6 0-1-.4-1-1z"}),b.default.createElement("path",{d:"M3.8 10.6h3l.8 1.8h4.8l.8-1.8h3"}));case"edit":return b.default.createElement("svg",{...n},b.default.createElement("path",{d:"m12.4 4.6 3 3L8 15H5v-3z"}));case"arrow":return b.default.createElement("svg",{...n},b.default.createElement("path",{d:"M7 4.8 12.2 10 7 15.2"}));case"more":return b.default.createElement("svg",{...n},b.default.createElement("circle",{cx:"5",cy:"10",r:"1"}),b.default.createElement("circle",{cx:"10",cy:"10",r:"1"}),b.default.createElement("circle",{cx:"15",cy:"10",r:"1"}));case"target":return b.default.createElement("svg",{...n},b.default.createElement("circle",{cx:"10",cy:"10",r:"6.5"}),b.default.createElement("circle",{cx:"10",cy:"10",r:"3"}),b.default.createElement("path",{d:"M10 3.5v2M10 14.5v2"}));case"link":return b.default.createElement("svg",{...n},b.default.createElement("path",{d:"M8.4 11.6a3 3 0 0 0 4.2 0l2.2-2.2a3 3 0 0 0-4.2-4.2l-1.1 1.1"}),b.default.createElement("path",{d:"M11.6 8.4a3 3 0 0 0-4.2 0L5.2 10.6a3 3 0 0 0 4.2 4.2l1.1-1.1"}));default:return b.default.createElement("svg",{...n},b.default.createElement("circle",{cx:"10",cy:"10",r:"6"}))}}async function $e(e){let l=String(e??"");if(!l)return!1;try{if(navigator.clipboard?.writeText)return await navigator.clipboard.writeText(l),!0}catch{}try{let a=document.createElement("textarea");a.value=l,a.setAttribute("readonly",""),a.style.cssText="position:fixed;top:-1000px;opacity:0",document.body.append(a),a.select();let n=document.execCommand("copy");return a.remove(),n}catch{return!1}}function fe({text:e,label:l="复制",doneLabel:a="已复制",className:n="",title:p,iconOnly:i=!1,onCopied:h}){let[u,c]=(0,b.useState)("idle"),N=(0,b.useRef)(0);(0,b.useEffect)(()=>()=>clearTimeout(N.current),[]);let E=(0,b.useCallback)(async w=>{w.stopPropagation();let D=await $e(typeof e=="function"?e():e);c(D?"done":"fail"),D&&h?.(),clearTimeout(N.current),N.current=setTimeout(()=>c("idle"),1600)},[e,h]),T=u==="done";return b.default.createElement("button",{type:"button",className:`mp-copy ${T?"is-done":""} ${i?"is-icon":""} ${n}`,onClick:E,title:p??l,"aria-label":p??l,"data-state":u},b.default.createElement("span",{className:"mp-copy-icon"},T?b.default.createElement(A,{name:"check",size:13}):b.default.createElement(A,{name:"copy",size:13})),i?null:b.default.createElement("span",{className:"mp-copy-label"},T?a:u==="fail"?"复制失败":l),b.default.createElement("span",{className:"mp-copy-burst","aria-hidden":"true"}))}function Ke(e,l=Date.now()){let n=new Date(l);n.setHours(0,0,0,0);let p=new Date(e);p.setHours(0,0,0,0);let i=Math.round((p-n)/864e5);if(i===0)return"今天";if(i===-1)return"昨天";if(i===1)return"明天";if(i<0&&i>-7)return`${-i} 天前`;let h=new Date(e);return`${h.getMonth()+1} 月 ${h.getDate()} 日`}function Pe(e){let l=(0,b.useRef)(e);return l.current=e,l}var _t=/https?:\/\/[^\s<>"'`，。；、）)】》]+/gi,Ve=e=>{try{return new URL(String(e)).host.replace(/^www\./i,"")}catch{return""}};function De({text:e,onOpen:l,className:a="mp-row-text"}){let n=String(e??""),p=[],i=0;for(let h of n.matchAll(_t)){let u=h.index??0,c=h[0].replace(/[.,;:!?]+$/u,"").replace(/[)\]】》]+$/u,"");u>i&&p.push(n.slice(i,u)),p.push(b.default.createElement("a",{key:`l${u}`,className:"mp-inline-link",href:c,target:"_blank",rel:"noreferrer",onClick:N=>{N.preventDefault(),N.stopPropagation(),l?.(c)}},c.replace(/^https?:\/\//i,""))),i=u+h[0].length}return i<n.length&&p.push(n.slice(i)),b.default.createElement("span",{className:a},p.length?p:n)}var g=he(require("react"),1),Ce={stiffness:168,damping:21,mass:1},Ee=132,We={right:74,bottom:150},V=(e,l,a)=>Math.min(a,Math.max(l,e)),ee=()=>typeof performance<"u"?performance.now():Date.now();function Ht(){try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}}function Je({onDragChange:e,onSettle:l,initial:a}){let n=(0,g.useRef)(null),p=(0,g.useRef)(null),i=(0,g.useRef)({x:0,y:0,vx:0,vy:0,tx:0,ty:0,lean:0,eyeX:0,eyeY:0,blink:0,nextBlink:0,dragging:!1,grabX:0,grabY:0,pointerX:0,pointerY:0,lastInput:ee(),wakeUntil:0,mood:"idle",moodUntil:0,ready:!1,landing:0}).current,h=(0,g.useCallback)((f,x)=>{i.x=f,i.y=x,i.tx=f,i.ty=x,i.vx=0,i.vy=0,n.current&&(n.current.style.transform=`translate3d(${f}px, ${x}px, 0)`)},[i]),u=(0,g.useCallback)((f,x)=>{i.tx=V(f,58,window.innerWidth-58),i.ty=V(x,60,window.innerHeight-54)},[i]),c=(0,g.useCallback)(()=>{i.lastInput=ee()},[i]),N=(0,g.useCallback)((f="happy",x=900)=>{i.mood=f,i.moodUntil=ee()+x},[i]),E=(0,g.useCallback)((f,x=0)=>{i.mood=f,i.moodUntil=x?ee()+x:0},[i]);(0,g.useEffect)(()=>{let f=a?.x??window.innerWidth-We.right-Ee/2,x=a?.y??window.innerHeight-We.bottom-Ee/2;h(V(f,58,window.innerWidth-58),V(x,60,window.innerHeight-54))},[a,h]),(0,g.useEffect)(()=>{if(Ht()){let C=p.current;C&&(C.style.setProperty("--mp-eye-x","0px"),C.style.setProperty("--mp-eye-y","0px"));return}let f=0,x=ee(),Y=!0,v=()=>{if(!Y)return;let C=ee(),I=Math.min(.034,Math.max(.001,(C-x)/1e3));x=C;let m=i,F=p.current,W=n.current;if(m.dragging){let j=1-Math.pow(.0016,I);m.x+=(m.tx-m.x)*j,m.y+=(m.ty-m.y)*j}else{let j=(m.tx-m.x)*Ce.stiffness-m.vx*Ce.damping,te=(m.ty-m.y)*Ce.stiffness-m.vy*Ce.damping;m.vx+=j*I,m.vy+=te*I,m.x+=m.vx*I,m.y+=m.vy*I;let q=58,Z=window.innerWidth-58,G=60,_=window.innerHeight-54;m.x<q&&(m.x=q,m.vx=Math.abs(m.vx)*.42),m.x>Z&&(m.x=Z,m.vx=-Math.abs(m.vx)*.42),m.y<G&&(m.y=G,m.vy=Math.abs(m.vy)*.42),m.y>_&&(m.y=_,m.vy=-Math.abs(m.vy)*.42)}if(W&&(W.style.transform=`translate3d(${m.x}px, ${m.y}px, 0)`),!F){f=requestAnimationFrame(v);return}let X=Math.hypot(m.vx,m.vy),H=C-m.lastInput;m.moodUntil&&C>m.moodUntil&&(m.mood="idle",m.moodUntil=0),m.mood==="idle"&&(H<60?m.mood="listening":H>32e3&&!m.dragging?m.mood="dozing":H>9e3&&(m.mood="idle"));let B=(m.pointerX||m.x)-m.x,Q=(m.pointerY||m.y)-m.y,k=Math.max(1,Math.hypot(B,Q)),se=V(B/k*Math.min(3.6,k/26),-3.6,3.6),ne=V(Q/k*Math.min(2.8,k/30),-2.8,2.8),ue=Math.sin(C/3400)*.9,ie=Math.cos(C/4100)*.6;m.eyeX+=(se+ue-m.eyeX)*Math.min(1,I*9),m.eyeY+=(ne+ie-m.eyeY)*Math.min(1,I*9);let K=V(m.vx*.012,-7.5,7.5);m.lean+=(K-m.lean)*Math.min(1,I*7),m.nextBlink||(m.nextBlink=C+2200+Math.random()*3200);let oe=0;if(C>m.nextBlink){let j=(C-m.nextBlink)/150;oe=j<.5?j*2:Math.max(0,2-j*2),j>=1&&(m.nextBlink=C+2400+Math.random()*4200,oe=0)}let re=V(X/1400,0,.11),J=Math.sin(C/2400)*.5+.5,xe=V(-m.vx*.016,-12,12),be=V(-m.vx*.006+Math.sin(C/1700)*1.6,-7,7);F.style.setProperty("--mp-lean",`${(m.lean+Math.sin(C/3e3)*.8).toFixed(2)}deg`),F.style.setProperty("--mp-squash",re.toFixed(3)),F.style.setProperty("--mp-eye-x",`${m.eyeX.toFixed(2)}px`),F.style.setProperty("--mp-eye-y",`${m.eyeY.toFixed(2)}px`),F.style.setProperty("--mp-blink",oe.toFixed(3)),F.style.setProperty("--mp-breath",J.toFixed(3)),F.style.setProperty("--mp-tail",`${xe.toFixed(2)}px`),F.style.setProperty("--mp-antenna",`${be.toFixed(2)}deg`),F.dataset.mood=m.dragging?"held":m.mood,f=requestAnimationFrame(v)};f=requestAnimationFrame(v);let U=()=>{document.hidden?(cancelAnimationFrame(f),f=0):f||(x=ee(),f=requestAnimationFrame(v))};return document.addEventListener("visibilitychange",U),()=>{Y=!1,cancelAnimationFrame(f),document.removeEventListener("visibilitychange",U)}},[i]),(0,g.useEffect)(()=>{let f=x=>{i.pointerX=x.clientX,i.pointerY=x.clientY,i.lastInput=ee()};return window.addEventListener("pointermove",f,{passive:!0}),()=>window.removeEventListener("pointermove",f)},[i]);let T=(0,g.useCallback)(f=>{if(f.button!==0)return;let x=i;x.dragging=!0,x.grabX=(x.pointerX||f.clientX)-x.x,x.grabY=(x.pointerY||f.clientY)-x.y,x.lastInput=ee(),f.currentTarget.setPointerCapture?.(f.pointerId),e?.(!0)},[i,e]),w=(0,g.useCallback)(f=>{let x=i;x.dragging&&(x.tx=V(f.clientX-x.grabX,58,window.innerWidth-58),x.ty=V(f.clientY-x.grabY,60,window.innerHeight-54),x.pointerX=f.clientX,x.pointerY=f.clientY)},[i]),D=(0,g.useCallback)(f=>{let x=i;if(!x.dragging)return;x.dragging=!1,f.currentTarget.releasePointerCapture?.(f.pointerId);let Y={x:x.x+x.vx*.13,y:x.y+x.vy*.13},v=window.innerWidth;Y.x>v-110?Y.x=v-70:Y.x<110&&(Y.x=70),u(Y.x,Y.y),e?.(!1),x.lastInput=ee(),l?.({x:Math.round(x.tx),y:Math.round(x.ty)})},[i,e,l,u]);return{float:n,creature:p,rig:i,place:h,setTarget:u,wake:c,pulse:N,setMood:E,onPointerDown:T,onPointerMove:w,onPointerUp:D}}function Ze({rig:e,size:l=Ee}){return g.default.createElement("div",{ref:e.creature,className:"mp-creature",style:{width:l,height:l},"data-mood":"idle",role:"img","aria-label":"备忘精灵阿墨"},g.default.createElement("div",{className:"mp-aura","aria-hidden":"true"}),g.default.createElement("svg",{className:"mp-orbit",viewBox:"0 0 132 132","aria-hidden":"true"},g.default.createElement("ellipse",{className:"mp-ring",cx:"66",cy:"68",rx:"57",ry:"21",transform:"rotate(-15 66 68)"}),g.default.createElement("g",{className:"mp-mote mp-mote-a"},g.default.createElement("circle",{cx:"123",cy:"68",r:"1.7"})),g.default.createElement("g",{className:"mp-mote mp-mote-b"},g.default.createElement("circle",{cx:"112",cy:"68",r:"1.2"}))),g.default.createElement("svg",{className:"mp-thread",viewBox:"0 0 132 132","aria-hidden":"true"},g.default.createElement("g",{className:"mp-antenna"},g.default.createElement("path",{d:"M66 37c1.2-7.4 3.6-12.6 8.4-16.2"}),g.default.createElement("circle",{cx:"75.4",cy:"19.4",r:"3.4",className:"mp-tip"}),g.default.createElement("circle",{cx:"75.4",cy:"19.4",r:"7",className:"mp-tip-halo"})),g.default.createElement("g",{className:"mp-ribbon"},g.default.createElement("path",{d:"M84 94c9.4 3 15.6 9.4 18.6 19",className:"mp-r1"}),g.default.createElement("path",{d:"M88 101c6.2 2 10.4 6 12.4 12.4",className:"mp-r2"}))),g.default.createElement("div",{className:"mp-body"},g.default.createElement("div",{className:"mp-gloss","aria-hidden":"true"}),g.default.createElement("div",{className:"mp-rim","aria-hidden":"true"}),g.default.createElement("div",{className:"mp-face"},g.default.createElement("div",{className:"mp-eye mp-eye-left"},g.default.createElement("i",null)),g.default.createElement("div",{className:"mp-eye mp-eye-right"},g.default.createElement("i",null)),g.default.createElement("div",{className:"mp-cheek mp-cheek-left","aria-hidden":"true"}),g.default.createElement("div",{className:"mp-cheek mp-cheek-right","aria-hidden":"true"}),g.default.createElement("div",{className:"mp-mouth","aria-hidden":"true"}))),g.default.createElement("div",{className:"mp-zzz","aria-hidden":"true"},g.default.createElement("span",null,"z"),g.default.createElement("span",null,"z")))}function Qe({edge:e="right",top:l=.42,count:a=0,onPeek:n,onOpen:p,expanded:i,label:h}){let[u,c]=(0,g.useState)(!1),N=(0,g.useRef)(0);(0,g.useEffect)(()=>()=>clearTimeout(N.current),[]);let E=()=>{clearTimeout(N.current),c(!0),n?.(!0)},T=()=>{clearTimeout(N.current),N.current=setTimeout(()=>{c(!1),n?.(!1)},260)};return g.default.createElement("button",{type:"button",className:`mp-perch is-${e} ${u||i?"is-hot":""}`,style:{top:`calc(${(l*100).toFixed(2)}% - 46px)`},onPointerEnter:E,onPointerLeave:T,onFocus:E,onBlur:T,onClick:p,"aria-label":h??"打开备忘精灵",title:`${h??"备忘精灵"} · ${a} 条`},g.default.createElement("span",{className:"mp-perch-rail","aria-hidden":"true"}),g.default.createElement("span",{className:"mp-perch-dots","aria-hidden":"true"},g.default.createElement("i",null),g.default.createElement("i",null),g.default.createElement("i",null)),a>0?g.default.createElement("span",{className:"mp-perch-count","aria-hidden":"true"},a>99?"99+":a):null)}var o=he(require("react"),1);var Me=e=>e==null?null:Math.round(e*100),qe=e=>Number.isFinite(e)?Math.abs(e)>=1e4?`${(e/1e4).toFixed(e%1e4?1:0)} 万`:e.toLocaleString("zh-CN"):"—";function Gt({env:e,onDone:l,onDecline:a}){return o.default.createElement("div",{className:"mp-setup",role:"group","aria-label":"阿墨的准备"},o.default.createElement("div",{className:"mp-setup-head"},o.default.createElement("b",null,"阿墨可以帮你跟进长期目标"),o.default.createElement("small",null,"在任何对话里说「这个交给阿墨跟进」。先看看你装了什么：")),o.default.createElement("ul",{className:"mp-setup-list"},[["brain","大脑","从项目里读方案和资料，建议有依据","没装：你把方案贴给阿墨，它只用贴过来的内容"],["desk","自媒体工作台 · 爆款雷达","已发布的排期、作品数据、选题自动算作进度","没装：进度靠勾选单和你报的数"]].map(([p,i,h,u])=>{let c=p==="desk"?e.desk||e.radar:e[p];return o.default.createElement("li",{key:p,"data-on":c?"1":"0"},o.default.createElement("span",{className:"mp-setup-mark"},c?o.default.createElement(A,{name:"check",size:11}):"·"),o.default.createElement("div",null,o.default.createElement("b",null,i),o.default.createElement("small",null,c?h:u)))})),o.default.createElement("p",{className:"mp-setup-note"},"早上给建议、晚上问你做了没有、停滞了会来催。连上 DS Bot 后，你不在电脑前时这些会发到微信，在微信里回数字就能勾选。"),o.default.createElement("div",{className:"mp-setup-acts"},o.default.createElement("button",{type:"button",className:"mp-setup-primary",onClick:()=>l("ok")},"知道了")))}function Ot({env:e,api:l,onChanged:a}){let n=e.bot??{},p=e.loop??{im:{mode:"away"},sentToday:0,waiting:0,recent:[]},[i,h]=(0,o.useState)(null),[u,c]=(0,o.useState)(!1),[N,E]=(0,o.useState)(""),[T,w]=(0,o.useState)(""),D=n.status==="connected",f=()=>l({op:"bot/roster"}).then(h).catch(()=>h({installed:!1,bots:[]}));(0,o.useEffect)(()=>{u&&!i&&f()},[u]);let x=async(v,U,C)=>{w(v),E("");try{await l(U),C&&E(C),a?.()}catch(I){E(I?.message||"没有成功。")}finally{w("")}},Y=[["away","没看到再发",`电脑上 ${p.im.awayMinutes??10} 分钟没理会，才发到微信`],["always","每次都发","电脑和微信同时收到"],["off","先不发","保持连接，但不往微信发"]];return o.default.createElement("section",{className:"mp-phone","data-on":D?"1":"0"},o.default.createElement("header",{className:"mp-phone-head"},o.default.createElement("span",{className:"mp-phone-dot","aria-hidden":"true"}),o.default.createElement("div",null,o.default.createElement("b",null,D?`已连到微信 · 经「${n.name||"DS Bot"}」`:"发到微信"),o.default.createElement("small",null,D?`今天发了 ${p.sentToday} 条${p.waiting?`，${p.waiting} 条在等`:""} · 一天最多 ${p.im.perDay??4} 条，夜里不发`:"不在电脑前也能收到提醒，在微信里回数字就能勾选。需要 DS Bot 里有一个接了微信的机器人。")),o.default.createElement("button",{type:"button",className:"mp-phone-toggle",onClick:()=>c(v=>!v)},u?"收起":D?"设置":"连接")),u?o.default.createElement("div",{className:"mp-phone-body"},D?o.default.createElement(o.default.Fragment,null,o.default.createElement("div",{className:"mp-phone-modes",role:"radiogroup","aria-label":"什么时候发到微信"},Y.map(([v,U,C])=>o.default.createElement("button",{key:v,type:"button",role:"radio","aria-checked":p.im.mode===v,"data-on":p.im.mode===v?"1":"0",disabled:!!T,onClick:()=>x("mode",{op:"bot/mode",mode:v})},o.default.createElement("b",null,U),o.default.createElement("small",null,C)))),p.recent?.length?o.default.createElement("ul",{className:"mp-phone-log"},p.recent.map(v=>o.default.createElement("li",{key:v.id},o.default.createElement("span",null,v.line),o.default.createElement("small",{"data-s":v.im},{sent:"已发微信",queued:"等着发",skipped:v.why||"没发",failed:v.why||"没发成"}[v.im])))):null,o.default.createElement("div",{className:"mp-phone-acts"},o.default.createElement("button",{type:"button",disabled:!!T,onClick:()=>x("test",{op:"bot/test"},"已交给机器人，看看微信有没有收到。")},T==="test"?"正在发…":"发一条测试"),o.default.createElement("button",{type:"button",className:"mp-phone-quiet",disabled:!!T,onClick:()=>x("off",{op:"bot/disconnect"})},"断开"))):i?i.installed?o.default.createElement(o.default.Fragment,null,o.default.createElement("p",{className:"mp-phone-note"},"选一个机器人替阿墨传话。只有接了微信的才能选；阿墨的消息会出现在它和你的对话里。"),o.default.createElement("ul",{className:"mp-phone-bots"},i.bots.map(v=>o.default.createElement("li",{key:v.id},o.default.createElement("div",null,o.default.createElement("b",null,v.name),o.default.createElement("small",null,v.via.length?`已接 ${v.via.join("、")}`:"还没接微信")),o.default.createElement("button",{type:"button",disabled:!v.via.length||!!T,onClick:()=>x("connect",{op:"bot/connect",botId:v.id},`已连接「${v.name}」。`)},v.via.length?"用它":"不能用"))))):o.default.createElement("p",{className:"mp-phone-note"},"还没有装 DS Bot，或者它还没建过机器人。装好并接上微信后再来连接。"):o.default.createElement("p",{className:"mp-phone-note"},"正在看 DS Bot 里有哪些机器人…"),N?o.default.createElement("p",{className:"mp-phone-note",role:"status"},N):null):null)}function Ut({ratio:e,behind:l}){let a=Math.max(0,Math.min(100,Me(e)??0));return o.default.createElement("span",{className:"mp-goal-bar","data-behind":l?"1":"0"},o.default.createElement("i",{style:{width:`${a}%`}}))}function Kt({s:e,onTodo:l,saved:a}){return o.default.createElement("div",{className:"mp-sug"},o.default.createElement("p",{className:"mp-sug-what"},o.default.createElement("b",null,e.what),"，",e.amount,"。"),o.default.createElement("p",{className:"mp-sug-why"},"依据：",e.why,"；做完",e.expect,"。"),o.default.createElement("div",{className:"mp-sug-foot"},o.default.createElement("small",null,"做完的标准：",e.doneWhen),o.default.createElement("button",{type:"button",disabled:a,onClick:()=>l(`${e.what}（${e.amount}）`)},a?"已存成待办":"存成待办")))}function Vt({goal:e,onCheck:l,busy:a}){let[n,p]=(0,o.useState)(()=>new Set(e.checklist.filter(c=>c.checked).map(c=>c.key))),[i,h]=(0,o.useState)("");if((0,o.useEffect)(()=>{p(new Set(e.checklist.filter(c=>c.checked).map(c=>c.key)))},[e.checklist.map(c=>c.key+c.checked).join()]),!e.checklist.length&&!e.metric)return null;let u=e.checklist.some(c=>n.has(c.key)!==c.checked)||i.trim()!=="";return o.default.createElement("div",{className:"mp-tick"},o.default.createElement("span",{className:"mp-eyebrow"},"今天做了吗"),o.default.createElement("ul",null,e.checklist.map(c=>o.default.createElement("li",{key:c.key},o.default.createElement("label",{"data-on":n.has(c.key)?"1":"0"},o.default.createElement("input",{type:"checkbox",checked:n.has(c.key),disabled:c.checked,onChange:N=>p(E=>{let T=new Set(E);return N.target.checked?T.add(c.key):T.delete(c.key),T})}),o.default.createElement("span",{className:"mp-tick-box","aria-hidden":"true"},o.default.createElement(A,{name:"check",size:10})),o.default.createElement("span",{className:"mp-tick-label"},c.label),o.default.createElement("small",null,c.note))))),e.metric?o.default.createElement("div",{className:"mp-tick-metric"},o.default.createElement("span",null,e.metric.label,"现在是"),o.default.createElement("input",{inputMode:"numeric",placeholder:String(e.metric.current),value:i,onChange:c=>h(c.target.value.replace(/[^\d.]/g,""))}),o.default.createElement("span",null,e.metric.unit)):null,o.default.createElement("button",{type:"button",className:"mp-tick-save",disabled:!u||a,onClick:()=>l(e.id,[...n].filter(c=>!e.checklist.find(N=>N.key===c)?.checked),i?Number(i):void 0).then(()=>h(""))},"记下进度"))}function Wt({goal:e,now:l,busy:a,onCheck:n,onTodo:p,onStatus:i,todos:h}){let u=e.progress,[c,N]=(0,o.useState)(!1),E=e.status==="paused"?"暂停中":u.stalled?`已停 ${u.idleDays} 天`:u.behind?u.paceGap!==null&&u.paceGap>.2?`本周节奏落后 ${Me(u.paceGap)}%`:`进度落后时间 ${Me(u.metricGap)}%`:`第 ${u.weekNo} 周`,T=new Set(h.map(w=>w.title));return o.default.createElement("article",{className:"mp-goal","data-state":e.status==="paused"?"paused":u.stalled?"stalled":u.behind?"behind":"ok"},o.default.createElement("header",{className:"mp-goal-head"},o.default.createElement("div",null,o.default.createElement("b",null,e.title),o.default.createElement("small",null,e.origin?.projectTitle&&e.origin.projectTitle!=="default-workspace"?`项目：${e.origin.projectTitle} · `:"",E)),o.default.createElement("button",{type:"button",className:"mp-icon","aria-label":"更多",onClick:()=>N(w=>!w)},o.default.createElement(A,{name:"more",size:14})),c?o.default.createElement("div",{className:"mp-goal-menu",onMouseLeave:()=>N(!1)},e.status==="paused"?o.default.createElement("button",{type:"button",onClick:()=>{N(!1),i(e.id,"resume")}},"继续跟进"):o.default.createElement("button",{type:"button",onClick:()=>{N(!1),i(e.id,"pause")}},"先暂停"),o.default.createElement("button",{type:"button",onClick:()=>{N(!1),i(e.id,"stop")}},"不再跟进")):null),e.metric?o.default.createElement("div",{className:"mp-goal-metric"},o.default.createElement(Ut,{ratio:u.metricRatio,behind:u.behind}),o.default.createElement("span",null,o.default.createElement("b",null,qe(e.metric.current))," / ",qe(e.metric.target)," ",e.metric.unit),u.timeRatio!==null?o.default.createElement("small",null,"时间已过 ",Me(u.timeRatio),"%"):null):null,u.counts.length?o.default.createElement("ul",{className:"mp-goal-cadence"},u.counts.map(w=>o.default.createElement("li",{key:w.action},o.default.createElement("span",null,w.action),o.default.createElement("b",{"data-done":w.done>=w.times?"1":"0"},w.done,"/",w.times),o.default.createElement("small",null,w.per==="day"?"今天":"本周")))):null,e.nudge?o.default.createElement("p",{className:"mp-goal-nudge"},e.nudge.kind==="stalled"?`已经 ${e.nudge.idleDays} 天没有进展了。今天只做最小的一步也算数。`:"比计划慢了一些。今天补上一项，本周还来得及。"):null,e.suggestions?.length?o.default.createElement("div",{className:"mp-goal-sugs"},o.default.createElement("span",{className:"mp-eyebrow"},"今天建议"),e.suggestions.map((w,D)=>o.default.createElement(Kt,{key:D,s:w,saved:T.has(`${w.what}（${w.amount}）`),onTodo:f=>p(e.id,f)}))):o.default.createElement("p",{className:"mp-goal-hint"},"今天的建议还没出。在对话里说「阿墨，看看这个目标的进度」就会给你一条带数字的建议。"),o.default.createElement(Vt,{goal:e,busy:a,onCheck:n}))}function Re({data:e,busy:l,onCheck:a,onTodo:n,onStatus:p,onSetupDone:i,onSetupDecline:h,api:u,onChanged:c}){let N=e.goals??[],E=e.now??Date.now(),T=e.env??{},w=!T.seenAt;return o.default.createElement("div",{className:"mp-goals"},w?o.default.createElement(Gt,{env:T,onDone:i,onDecline:h}):null,u?o.default.createElement(Ot,{env:T,api:u,onChanged:c}):null,N.length?N.map(D=>o.default.createElement(Wt,{key:D.id,goal:D,now:E,busy:l,onCheck:a,onTodo:n,onStatus:p,todos:(e.memos??[]).filter(f=>f.goalId===D.id)})):o.default.createElement("div",{className:"mp-empty mp-goals-empty"},o.default.createElement("p",null,"还没有交给阿墨跟进的目标。"),o.default.createElement("p",{className:"mp-goals-how"},"在任何对话里聊完方案后说一句：",o.default.createElement("br",null),o.default.createElement("b",null,"「这个方案交给阿墨跟进，三个月涨到 1 万粉，每周发 5 条」")),o.default.createElement("small",null,"阿墨会记住是在哪个项目里聊的，以后从那里读方案、看进度。")),(e.archived??[]).length?o.default.createElement("details",{className:"mp-goals-archived"},o.default.createElement("summary",null,"已停止跟进 ",e.archived.length),o.default.createElement("ul",null,e.archived.map(D=>o.default.createElement("li",{key:D.id},o.default.createElement("span",null,D.title),o.default.createElement("button",{type:"button",onClick:()=>p(D.id,"restore")},"恢复"))))):null)}var t=he(require("react"),1);function et(e,l){if(!e)return"";let a=new Date(e),n=`${String(a.getHours()).padStart(2,"0")}:${String(a.getMinutes()).padStart(2,"0")}`,p=Math.round((new Date(e).setHours(0,0,0,0)-new Date(l).setHours(0,0,0,0))/864e5);return p===0?`今天 ${n}`:p===1?`明天 ${n}`:p===-1?`昨天 ${n}`:p>1&&p<7?`周${"日一二三四五六"[a.getDay()]} ${n}`:`${a.getMonth()+1}/${a.getDate()} ${n}`}function tt(){return t.default.createElement("span",{className:"mp-mark","aria-hidden":"true"},t.default.createElement("span",{className:"mp-mark-body"},t.default.createElement("i",{className:"mp-mark-eye"}),t.default.createElement("i",{className:"mp-mark-eye"})))}function Jt({memo:e,now:l,mode:a="open",onToggle:n,onRemove:p,onPin:i,onEdit:h,onSchedule:u,onRestore:c,onPurge:N,onOpenLink:E,busy:T}){let[w,D]=(0,t.useState)(!1),[f,x]=(0,t.useState)(e.title),[Y,v]=(0,t.useState)(e.body??""),[U,C]=(0,t.useState)(!1),[I,m]=(0,t.useState)(""),F=(0,t.useRef)(null);(0,t.useEffect)(()=>{if(!w)return;let k=F.current;k?.focus(),k?.setSelectionRange(k.value.length,k.value.length)},[w]),(0,t.useEffect)(()=>{x(e.title),v(e.body??"")},[e.id,e.title,e.body]);let W=(0,t.useCallback)(()=>{let k=f.trim();if(!k){x(e.title),D(!1);return}D(!1),(k!==e.title||Y!==(e.body??""))&&h(e,{title:k,body:Y})},[f,Y,e,h]),X=(0,t.useCallback)(k=>{C(!1),m(""),u(e,k)},[e,u]),H=!e.done&&e.dueAt&&e.dueAt<l-6e4,B=e.dueAt?et(e.dueAt,l):"",Q=[e.title,e.body,B,e.tags.map(k=>`#${k}`).join(" "),e.link].filter(Boolean).join(" · ");return t.default.createElement("li",{className:`mp-row ${e.done?"is-done":""} ${e.pinned?"is-pinned":""}`,"data-id":e.id},w||a==="trash"?null:t.default.createElement("button",{type:"button",className:"mp-check",role:"checkbox","aria-checked":e.done,"aria-label":e.done?"标回未完成":"标成完成",onClick:()=>n(e),disabled:T},t.default.createElement("span",{className:"mp-check-ring"},t.default.createElement(A,{name:"check",size:11}))),t.default.createElement("div",{className:"mp-row-main"},w?t.default.createElement("form",{className:"mp-edit",onSubmit:k=>{k.preventDefault(),W()},onKeyDown:k=>{k.key==="Escape"&&(x(e.title),v(e.body??""),D(!1))}},t.default.createElement("input",{ref:F,className:"mp-row-edit",value:f,maxLength:160,onChange:k=>x(k.target.value)}),t.default.createElement("textarea",{className:"mp-row-body",rows:2,value:Y,maxLength:4e3,placeholder:"补一句正文，可留空",onChange:k=>v(k.target.value)}),t.default.createElement("div",{className:"mp-edit-actions"},t.default.createElement("button",{type:"submit",className:"mp-mini"},"保存"),t.default.createElement("button",{type:"button",className:"mp-mini mp-mini-quiet",onClick:()=>{x(e.title),v(e.body??""),D(!1)}},"取消"))):t.default.createElement("div",{className:"mp-row-title",onDoubleClick:()=>D(!0),title:`${e.body?e.body+" · ":""}双击改标题和正文`},t.default.createElement(De,{text:e.title,onOpen:E})),!w&&a!=="trash"?t.default.createElement("div",{className:"mp-row-meta"},B?a==="open"?t.default.createElement("button",{type:"button",className:`mp-chip mp-chip-btn ${H?"is-alert":""}`,onClick:()=>{C(k=>!k),m("")},title:"改时间"},t.default.createElement(A,{name:"clock",size:11}),B):t.default.createElement("span",{className:`mp-chip ${H?"is-alert":""}`},t.default.createElement(A,{name:"clock",size:11}),B):null,e.tags.map(k=>t.default.createElement("span",{key:k,className:"mp-tag"},"#",k)),e.link?t.default.createElement("a",{className:"mp-link",href:e.link,target:"_blank",rel:"noreferrer",title:`在右侧栏打开 ${e.link}`,onClick:k=>{k.preventDefault(),k.stopPropagation(),E(e.link)}},t.default.createElement(A,{name:"link",size:11}),Ve(e.link)||"链接"):null,!B&&!e.tags.length&&!e.link?t.default.createElement("span",{className:"mp-meta"},Ke(e.createdAt,l)):null):null,U?t.default.createElement("form",{className:"mp-sched",onSubmit:k=>{k.preventDefault(),I.trim()&&X(I.trim())}},t.default.createElement("input",{autoFocus:!0,className:"mp-sched-input",value:I,placeholder:"明天 9:00 / 周五下午三点",onChange:k=>m(k.target.value)}),t.default.createElement("div",{className:"mp-sched-quick"},t.default.createElement("button",{type:"button",onClick:()=>X("今天 18:00")},"今天"),t.default.createElement("button",{type:"button",onClick:()=>X("明天 09:00")},"明天"),t.default.createElement("button",{type:"button",onClick:()=>X("下周一 09:00")},"下周一"),t.default.createElement("button",{type:"button",onClick:()=>X("")},"清空"))):null),t.default.createElement("div",{className:"mp-row-actions"},a==="trash"?t.default.createElement(t.default.Fragment,null,t.default.createElement("button",{type:"button",className:"mp-text-btn",onClick:()=>c(e)},"恢复"),t.default.createElement("button",{type:"button",className:"mp-icon mp-icon-danger",onClick:()=>N(e),"aria-label":"彻底删除",title:"彻底删除"},t.default.createElement(A,{name:"trash",size:13}))):t.default.createElement(t.default.Fragment,null,t.default.createElement(fe,{text:Q,iconOnly:!0,label:"复制这条"}),a==="open"?t.default.createElement("button",{type:"button",className:`mp-icon ${e.pinned?"is-on":""}`,onClick:()=>i(e),"aria-label":e.pinned?"取消钉住":"钉住",title:e.pinned?"取消钉住":"钉住"},t.default.createElement(A,{name:"pin",size:13})):null,t.default.createElement("button",{type:"button",className:"mp-icon mp-icon-danger",onClick:()=>p(e),"aria-label":a==="done"?"从已完成里移除":"移到回收站",title:a==="done"?"从已完成里移除":"移到回收站"},t.default.createElement(A,{name:"trash",size:13})))))}function Zt({draft:e,setDraft:l,onSend:a,busy:n,placeholder:p,hint:i}){let h=(0,t.useRef)(null),u=(0,t.useCallback)(()=>{let c=h.current;c&&(c.style.height="auto",c.style.height=`${Math.min(96,c.scrollHeight)}px`)},[]);return(0,t.useEffect)(u,[e,u]),t.default.createElement("form",{className:"mp-composer",onSubmit:c=>{c.preventDefault(),a()}},t.default.createElement("textarea",{ref:h,className:"mp-input",rows:1,value:e,placeholder:p,spellCheck:!1,onChange:c=>l(c.target.value),onKeyDown:c=>{c.key==="Enter"&&!c.shiftKey&&!c.nativeEvent.isComposing&&(c.preventDefault(),a())}}),t.default.createElement("div",{className:"mp-composer-foot"},t.default.createElement("span",{className:"mp-hint"},i),t.default.createElement("button",{className:"mp-send",type:"submit",disabled:!e.trim()||n,"aria-label":"发送"},t.default.createElement("span",{className:"mp-send-ring","aria-hidden":"true"}),t.default.createElement(A,{name:"send",size:15}))))}function Qt({items:e,now:l,onAct:a}){let[n,p]=(0,t.useState)(0);if((0,t.useEffect)(()=>{n>=e.length&&p(0)},[e.length,n]),!e.length)return null;let i=e[n%e.length];return t.default.createElement("div",{className:"mp-opinion","data-tone":i.tone},t.default.createElement("span",{className:"mp-op-index","aria-hidden":"true"},String(n%e.length+1).padStart(2,"0")),t.default.createElement("div",{className:"mp-op-body"},t.default.createElement("span",{className:"mp-op-label"},i.label),t.default.createElement("p",null,i.line)),t.default.createElement("div",{className:"mp-op-actions"},i.act?t.default.createElement("button",{type:"button",className:"mp-op-do",onClick:()=>a?.(i.act)},i.act.label):null,t.default.createElement(fe,{text:i.copy,label:"复制",doneLabel:"已复制"}),e.length>1?t.default.createElement("button",{type:"button",className:"mp-op-next",onClick:()=>p(h=>(h+1)%e.length),"aria-label":"换一条意见",title:"换一条"},t.default.createElement(A,{name:"arrow",size:12})):null))}function ot({data:e,placement:l,line:a,thinking:n,suggestions:p,busy:i,error:h,draft:u,setDraft:c,onSend:N,onClose:E,onToggle:T,onRemove:w,onPin:D,onEdit:f,onOpenLink:x,onCopyAll:Y,onClearDone:v,onReset:U,search:C,setSearch:I,onSettings:m,onSchedule:F,onRestore:W,onPurge:X,onAct:H,alert:B,onAlertDone:Q,onAlertSnooze:k,onAlertDismiss:se,onGoalCheck:ne,onGoalTodo:ue,onGoalStatus:ie,onSetupDone:K,onSetupDecline:oe,startView:re,onStartViewUsed:J,api:xe,onChanged:be}){let j=e.now??Date.now(),te=e.memos??[],q=te.filter(z=>!z.done),Z=te.filter(z=>z.done),G=e.trash??[],_=e.goals??[],[M,ve]=(0,t.useState)(()=>re||(_.some(z=>z.nudge)||!e.env?.seenAt&&!te.length?"goals":"open"));(0,t.useEffect)(()=>{re&&(ve(re),J?.())},[re]);let ge=M==="trash"?G:M==="done"?Z:q,ae=C.trim().toLowerCase(),$=ae?ge.filter(z=>`${z.title} ${z.body} ${z.tags.join(" ")}`.toLowerCase().includes(ae)):ge,[O,ye]=(0,t.useState)(!1),R=(0,t.useRef)(null);return(0,t.useEffect)(()=>{O&&R.current?.focus()},[O]),t.default.createElement("section",{className:"mp-panel","data-side":l.side,"aria-label":"备忘精灵"},t.default.createElement("header",{className:"mp-head"},t.default.createElement(tt,null),t.default.createElement("div",{className:"mp-id"},t.default.createElement("b",null,e.pet?.name??"阿墨"),t.default.createElement("span",{className:"mp-status","data-dot":n?"busy":"idle"},n?"在想":e.stats?.open?`${e.stats.open} 条待办`:"清单是空的")),t.default.createElement("div",{className:"mp-head-actions"},t.default.createElement("button",{type:"button",className:`mp-icon ${O?"is-on":""}`,onClick:()=>{ye(z=>!z),O&&I("")},"aria-label":"搜索备忘",title:"搜索"},t.default.createElement(A,{name:"search",size:14})),t.default.createElement("button",{type:"button",className:"mp-icon",onClick:m,"aria-label":"宠物设置",title:"设置"},t.default.createElement(A,{name:"spark",size:14})),t.default.createElement("button",{type:"button",className:"mp-icon",onClick:E,"aria-label":"收起",title:"收起（Esc）"},t.default.createElement(A,{name:"close",size:14})))),O?t.default.createElement("div",{className:"mp-search"},t.default.createElement(A,{name:"search",size:13}),t.default.createElement("input",{ref:R,value:C,placeholder:"搜标题、正文或标签",onChange:z=>I(z.target.value),onKeyDown:z=>{z.key==="Escape"&&(ye(!1),I(""))}})):null,t.default.createElement("div",{className:"mp-hero"},t.default.createElement("div",{className:"mp-hero-head"},t.default.createElement("span",{className:"mp-eyebrow"},"阿墨说"),!n&&a?t.default.createElement(fe,{text:a,label:"复制",doneLabel:"已复制"}):null),n?t.default.createElement("span",{className:"mp-typing","aria-label":"正在想"},t.default.createElement("i",null),t.default.createElement("i",null),t.default.createElement("i",null)):t.default.createElement("p",{className:"mp-line"},t.default.createElement(De,{text:a,onOpen:x,className:"mp-line-text"}))),p.length&&!O&&M!=="goals"?t.default.createElement(Qt,{items:p.slice(0,3),now:j}):null,t.default.createElement(Zt,{draft:u,setDraft:c,onSend:N,busy:i,placeholder:"记一句，或者问我…",hint:"Enter 记下 · 支持「明天 18:00」「#标签」"}),h?t.default.createElement("p",{className:"mp-error",role:"status"},h):null,B?t.default.createElement("div",{className:"mp-alert",role:"status"},t.default.createElement("span",{className:"mp-alert-dot","aria-hidden":"true"}),t.default.createElement("div",{className:"mp-alert-body"},t.default.createElement("b",null,B.title),t.default.createElement("small",null,et(B.dueAt,j)," 到点了")),t.default.createElement("button",{type:"button",className:"mp-alert-do",onClick:()=>Q(B)},"完成"),t.default.createElement("button",{type:"button",className:"mp-alert-later",onClick:()=>k(B,10)},"10 分钟"),t.default.createElement("button",{type:"button",className:"mp-alert-close",onClick:()=>se(B),"aria-label":"今天不提醒"},t.default.createElement(A,{name:"close",size:12}))):null,t.default.createElement("div",{className:"mp-views",role:"tablist","aria-label":"清单视图"},[["open","待办",q.length],["goals","目标",_.length],["done","完成",Z.length],["trash","回收站",G.length]].map(([z,ke,le])=>t.default.createElement("button",{key:z,type:"button",role:"tab","aria-selected":M===z,"data-on":M===z,onClick:()=>ve(z)},ke,t.default.createElement("b",null,le),z==="goals"&&_.some(we=>we.nudge)?t.default.createElement("i",{className:"mp-view-dot","aria-label":"有目标需要你看一下"}):null))),M==="goals"?t.default.createElement(Re,{data:e,busy:i,onCheck:ne,onTodo:ue,onStatus:ie,onSetupDone:K,onSetupDecline:oe,api:xe,onChanged:be}):t.default.createElement(t.default.Fragment,null,t.default.createElement("div",{className:"mp-list-head"},t.default.createElement("span",null,ae?`搜索「${C.trim()}」`:M==="trash"?"回收站 · 保留 7 天":M==="done"?"已完成":"清单"),t.default.createElement("span",{className:"mp-list-count"},ae?`${$.length} 条结果`:`${ge.length} 条`)),t.default.createElement("ul",{className:"mp-list"},$.length===0?t.default.createElement("li",{className:"mp-empty"},t.default.createElement("div",{className:"mp-empty-art","aria-hidden":"true"},t.default.createElement("span",null),t.default.createElement("span",null)),t.default.createElement("p",null,ae?"没搜到。换个词试试？":M==="trash"?"回收站是空的。删掉的备忘会在这里留七天。":M==="done"?"还没有做完的。勾掉一条，它就来这里。":"还没有备忘。说一句，我替你记着。"),!ae&&M==="open"?t.default.createElement("div",{className:"mp-starters"},(e.starters??[]).slice(0,3).map(z=>t.default.createElement("button",{key:z,type:"button",onClick:()=>c(z)},t.default.createElement("span",{"aria-hidden":"true"},"＋"),z))):null):$.map(z=>t.default.createElement(Jt,{key:z.id,memo:z,now:j,mode:M,busy:i,onToggle:T,onRemove:w,onPin:D,onEdit:f,onSchedule:F,onRestore:W,onPurge:X,onOpenLink:x})))),t.default.createElement("footer",{className:"mp-foot"},t.default.createElement("div",{className:"mp-foot-left"},t.default.createElement("button",{type:"button",className:"mp-text-btn",onClick:Y},t.default.createElement(A,{name:"copy",size:12}),"复制清单"),M==="open"&&Z.length?t.default.createElement("button",{type:"button",className:"mp-text-btn",onClick:v},"归档已完成 ",Z.length):null,M==="trash"&&G.length?t.default.createElement("button",{type:"button",className:"mp-text-btn",onClick:()=>X(null)},"清空回收站"):null),t.default.createElement("div",{className:"mp-foot-right"},t.default.createElement("button",{type:"button",className:"mp-text-btn mp-quiet",onClick:U},"重开对话"),t.default.createElement("kbd",{className:"mp-kbd"},"⌘⇧M"))))}function rt({line:e,side:l,onEnter:a,onLeave:n,onOpen:p,count:i,alert:h,onAlertDone:u,onAlertSnooze:c,onAlertDismiss:N,moment:E,onMomentLater:T}){if(E&&!h){let w={morning:"今天的建议",evening:"今天做了吗",weekly:"这周复盘",nudge:"该推一把了"}[E.kind]??"目标";return t.default.createElement("div",{className:"mp-peek mp-peek-goal","data-side":l,onPointerEnter:a},t.default.createElement("span",{className:"mp-peek-label"},w),t.default.createElement("p",{className:"mp-peek-line"},E.line),t.default.createElement("div",{className:"mp-peek-foot"},t.default.createElement("button",{type:"button",className:"mp-peek-do",onClick:p},E.kind==="evening"?"去勾选":"看一眼"),t.default.createElement("button",{type:"button",className:"mp-peek-snooze",onClick:T},E.kind==="nudge"?"先放一放":"稍后")),t.default.createElement("span",{className:"mp-peek-tail","aria-hidden":"true"}))}return h?t.default.createElement("div",{className:"mp-peek mp-peek-alert","data-side":l,onPointerEnter:a,onPointerLeave:()=>{}},t.default.createElement("span",{className:"mp-peek-label"},"到点了"),t.default.createElement("p",{className:"mp-peek-line"},h.title),t.default.createElement("div",{className:"mp-peek-foot"},t.default.createElement("button",{type:"button",className:"mp-peek-do",onClick:()=>u(h)},"完成"),t.default.createElement("button",{type:"button",className:"mp-peek-snooze",onClick:()=>c(h,10)},"10 分钟"),t.default.createElement("button",{type:"button",className:"mp-peek-dismiss",onClick:()=>N(h),"aria-label":"今天不提醒"},t.default.createElement(A,{name:"close",size:12}))),t.default.createElement("span",{className:"mp-peek-tail","aria-hidden":"true"})):t.default.createElement("div",{className:"mp-peek","data-side":l,onPointerEnter:a,onPointerLeave:n},t.default.createElement("p",{className:"mp-peek-line"},e),t.default.createElement("div",{className:"mp-peek-foot"},t.default.createElement(fe,{text:e,label:"复制",doneLabel:"已复制"}),t.default.createElement("button",{type:"button",className:"mp-peek-open",onClick:p},i?`看这 ${i} 条`:"打开"," ",t.default.createElement(A,{name:"arrow",size:12}))),t.default.createElement("span",{className:"mp-peek-tail","aria-hidden":"true"}))}function at({data:e,onClose:l,onRename:a,onQuiet:n,onClearAll:p}){let[i,h]=(0,t.useState)(e.pet?.name??"阿墨");return t.default.createElement("section",{className:"mp-panel mp-settings","aria-label":"宠物设置"},t.default.createElement("header",{className:"mp-head"},t.default.createElement(tt,null),t.default.createElement("div",{className:"mp-id"},t.default.createElement("b",null,"阿墨"),t.default.createElement("span",{className:"mp-status"},"设置")),t.default.createElement("div",{className:"mp-head-actions"},t.default.createElement("button",{type:"button",className:"mp-icon",onClick:l,"aria-label":"关闭"},t.default.createElement(A,{name:"close",size:14})))),t.default.createElement("div",{className:"mp-set-body"},t.default.createElement("label",{className:"mp-field"},t.default.createElement("span",null,"名字"),t.default.createElement("input",{value:i,maxLength:12,onChange:u=>h(u.target.value),onBlur:()=>a(i),onKeyDown:u=>{u.key==="Enter"&&a(i)}})),t.default.createElement("label",{className:"mp-switch"},t.default.createElement("span",null,t.default.createElement("b",null,"安静模式"),t.default.createElement("small",null,"藏起来，不主动冒出来说话")),t.default.createElement("input",{type:"checkbox",checked:e.pet?.quiet===!0,onChange:u=>n(u.target.checked)}),t.default.createElement("i",{"aria-hidden":"true"})),t.default.createElement("div",{className:"mp-set-meta"},t.default.createElement("p",null,"备忘存在 ",t.default.createElement("code",null,e.directory)),t.default.createElement("p",null,e.stats?.open??0," 条待办 · 共 ",e.stats?.total??0," 条 · 对话 ",e.chat?.turns??0," 轮"),e.hasModel?null:t.default.createElement("p",{className:"mp-warn"},"还没选默认模型，阿墨只能记录、不能答话。")),t.default.createElement("button",{type:"button",className:"mp-danger",onClick:p},"清空全部备忘与对话")))}function nt({toast:e,onUndo:l}){return e?t.default.createElement("div",{className:"mp-toast",role:"status","data-tone":e.tone??"calm"},t.default.createElement("span",null,e.text),e.undo?t.default.createElement("button",{type:"button",onClick:()=>{l(e.undo)}},"撤销"):null):null}var st=["slots","remote"],qt=st,it=700,pt=66,Rt={width:392,height:566},eo=45e3;function ze(){return{w:window.innerWidth,h:window.innerHeight}}function to(e,l,a,n,p){if(n<720)return{side:"sheet",x:10,y:Math.max(10,p-a.height-10)};let i=e>n/2?"left":"right",h=i==="left"?e-pt-20-a.width:e+pt+20,u=Math.min(Math.max(12,h),Math.max(12,n-a.width-12)),c=Math.min(Math.max(14,l-a.height+152),Math.max(14,p-a.height-14));return{side:i,x:u,y:c}}function Le(e,l,a){return e==="left"?{x:70,y:a-170}:{x:l-70,y:a-170}}function oo(e){return async function(a){let n;try{n=await e.remote[ce].request(a)}catch(i){throw Object.assign(new Error(i?.message||"连接中断，请稍后再试。"),{code:i?.code||"transport"})}let p=n?.ok?n?.value?.error:n?.value?.error??n?.error??{};if(!n?.ok||p)throw Object.assign(new Error(p?.message||"操作没完成，再试一次。"),{code:p?.code||"unavailable"});return n.value}}function ro({request:e,ctx:l}){let[a,n]=(0,s.useState)(null),[p,i]=(0,s.useState)(!1),[h,u]=(0,s.useState)(!1),[c,N]=(0,s.useState)(!1),[E,T]=(0,s.useState)(null),[w,D]=(0,s.useState)(""),[f,x]=(0,s.useState)(!1),[Y,v]=(0,s.useState)(""),[U,C]=(0,s.useState)(""),[I,m]=(0,s.useState)(null),[F,W]=(0,s.useState)(!1),[X,H]=(0,s.useState)(null),[B,Q]=(0,s.useState)(null),[k,se]=(0,s.useState)(""),[ne,ue]=(0,s.useState)(""),[ie,K]=(0,s.useState)(!1),[oe,re]=(0,s.useState)(Rt),[J,xe]=(0,s.useState)(()=>ze()),be=(0,s.useCallback)(r=>{let d=String(r??"");if(!/^https?:\/\//i.test(d))return;let y=l?.get?.("sidebarRight"),P=l?.get?.("sidebarRightTabs");if(y?.openTab&&(typeof P?.get!="function"||P.get("browser")))try{y.openTab("browser",{params:{url:d}}),i(!1);return}catch(L){console.error("MEMO_PET_LINK_TAB_FAILED",L)}try{window.open(d,"_blank","noopener,noreferrer")}catch(L){console.error("MEMO_PET_LINK_OPEN_FAILED",L)}},[l]),j=(0,s.useRef)(null),te=(0,s.useRef)(0),q=(0,s.useRef)(0),Z=(0,s.useRef)(0),G=Pe(a),_=Pe(p),M=(0,s.useCallback)((r,d={})=>{m({text:r,...d}),clearTimeout(te.current),te.current=setTimeout(()=>m(null),d.undo?6500:2200)},[]);(0,s.useEffect)(()=>()=>{clearTimeout(te.current),clearTimeout(Z.current),clearTimeout(q.current)},[]);let ve=(0,s.useCallback)(r=>N(r),[]),ge=(0,s.useCallback)(async({x:r,y:d})=>{T({x:r,y:d});let y=r>window.innerWidth/2?"right":"left";try{let P=await e({op:"pet/update",patch:{position:{x:r,y:d},edge:y}});n(L=>L&&{...L,pet:P.pet})}catch{}},[e]),ae=a?.pet?.position??null,$=Je({onDragChange:ve,onSettle:ge,initial:ae});(0,s.useEffect)(()=>{a&&!E&&T({x:$.rig.x,y:$.rig.y})},[a,E,$]),(0,s.useEffect)(()=>{let r=!0,d=async()=>{try{let P=await e({op:"alerts"});if(!r||(P?.moment&&(P.goals&&n(L=>L&&{...L,goals:P.goals}),Q(P.moment),v(String(P.moment.line).slice(0,1400)),$.pulse(P.moment.kind==="nudge"?"urgent":"happy",P.moment.kind==="nudge"?6e3:1400),_.current||u(!0)),!P?.alert))return;H(P.alert),$.pulse("alert",1400),_.current||u(!0)}catch{}};d();let y=setInterval(d,3e4);return()=>{r=!1,clearInterval(y)}},[e,$,_]),(0,s.useEffect)(()=>{let r=()=>{let d=ze();xe(d);let y=$.rig;$.setTarget(Math.min(y.x,d.w-58),Math.min(y.y,d.h-54)),T({x:Math.min(y.x,d.w-58),y:Math.min(y.y,d.h-54)})};return window.addEventListener("resize",r),()=>window.removeEventListener("resize",r)},[$]),(0,s.useEffect)(()=>{let r=j.current;if(!r)return;let d=()=>{let P=r.getBoundingClientRect();if(P.width>40){let L={width:Math.round(P.width),height:Math.round(P.height)};re(de=>de.width===L.width&&de.height===L.height?de:L)}};d();let y=new ResizeObserver(d);return y.observe(r),()=>y.disconnect()},[a,p,F,f,Y,ne]);let O=(0,s.useCallback)(async()=>{let r=await e({op:"bootstrap"});return n(r),r},[e]);(0,s.useEffect)(()=>{let r=!0;return O().catch(d=>{r&&C(d?.message??"备忘精灵没有起来。")}),()=>{r=!1}},[O]);let ye=(0,s.useCallback)(()=>{let{w:r,h:d}=ze(),y=G.current?.pet?.position??Le(G.current?.pet?.edge??"right",r,d);$.setTarget(y.x,y.y)},[$,G]),R=(0,s.useCallback)(()=>{u(!1),i(!0),C("");let{w:r,h:d}=ze(),y=G.current?.pet?.position??Le(G.current?.pet?.edge??"right",r,d);$.wake(),$.setTarget(y.x,y.y),T({x:$.rig.x,y:$.rig.y}),e({op:"pet/update",patch:{collapsed:!1,touch:!0}}).catch(()=>{})},[$,e,G]),z=(0,s.useCallback)(()=>{i(!1),u(!1),W(!1),C(""),e({op:"pet/update",patch:{collapsed:!0,touch:!0}}).catch(()=>{})},[e]),ke=(0,s.useCallback)(()=>{_.current?z():R()},[_,z,R]);(0,s.useEffect)(()=>{let r=d=>{if((d.metaKey||d.ctrlKey)&&d.shiftKey&&(d.key==="m"||d.key==="M")){d.preventDefault(),ke();return}d.key==="Escape"&&_.current&&z()};return window.addEventListener("keydown",r),()=>window.removeEventListener("keydown",r)},[ke,_,z]),(0,s.useEffect)(()=>{if(!p)return;let r=d=>{d.target?.closest?.(".mp-panel, .mp-grab, .mp-perch, .mp-peek, .mp-toast")||z()};return document.addEventListener("pointerdown",r,!0),()=>document.removeEventListener("pointerdown",r,!0)},[p,z]);let le=(0,s.useCallback)(r=>{v(String(r??"").slice(0,1400)),clearTimeout(Z.current),Z.current=setTimeout(()=>v(""),eo)},[]),we=(0,s.useCallback)((r,d)=>{let y=r,P=async()=>{try{let L=await e({op:"chat/poll",cursor:y,sessionId:d});Number.isInteger(L.cursor)&&L.cursor>y&&(y=L.cursor);let de=[...L.messages??[]].reverse().find(Dt=>Dt.role==="assistant");if(de?.text&&le(de.text),!L.running){x(!1),L.error&&C(L.error);try{await O()}catch{}return}q.current=setTimeout(P,it)}catch(L){x(!1),C(L?.message??"没有收到回复。")}};clearTimeout(q.current),q.current=setTimeout(P,it)},[e,le,O]),lt=(0,s.useCallback)(async()=>{let r=w.trim();if(!(!r||ie)){D(""),C(""),v(""),$.wake(),K(!0);try{let d=await e({op:"say",text:r});d.kind==="memo"?(n(y=>y&&{...y,memos:d.memos,stats:d.stats,suggestions:d.suggestions,lines:d.lines,now:d.now}),le(d.reply),$.pulse(ao(d)),M(d.duplicate?"这条已经有了":"记下了")):(x(!0),we(d.cursor,d.sessionId))}catch(d){C(d?.message??"没发出去。"),D(r)}finally{K(!1)}}},[w,ie,$,e,le,M,we]),S=(0,s.useCallback)(async(r,d,y)=>{K(!0);try{let P=await e({op:r,...d});return P?.memos&&n(L=>L&&{...L,...P}),y?.(P),P}catch(P){return M(P?.message??"没完成"),null}finally{K(!1)}},[e,M]),mt=(0,s.useCallback)(r=>{$.pulse(r.done?"listening":"happy",700),S("memo/toggle",{id:r.id})},[S,$]),dt=(0,s.useCallback)(async r=>{await S("memo/remove",{id:r.id})&&($.pulse("held",500),M("移到回收站了，七天内都能恢复"))},[S,$,M]),ct=(0,s.useCallback)(async r=>{m(null),await S("memo/add",{text:r.title,dueAt:r.dueAt??null,tags:r.tags??[]}),M("放回来了")},[S,M]),ut=(0,s.useCallback)(r=>{S("memo/update",{id:r.id,patch:{pinned:!r.pinned}})},[S]),xt=(0,s.useCallback)((r,d)=>{S("memo/update",{id:r.id,patch:d})},[S]),bt=(0,s.useCallback)((r,d)=>{S("memo/schedule",{id:r.id,text:d})},[S]),gt=(0,s.useCallback)(r=>{S("memo/restore",{id:r.id})},[S]),ht=(0,s.useCallback)(r=>{S("memo/purge",{id:r?.id??""})},[S]),ft=(0,s.useCallback)((r,d,y)=>S("goal/check",{id:r,checks:d,...Number.isFinite(y)?{value:y}:{}},()=>M("进度记上了")),[S,M]),vt=(0,s.useCallback)((r,d)=>S("goal/todo",{id:r,text:d},()=>M("存成待办了，做完勾掉就算进度")),[S,M]),yt=(0,s.useCallback)((r,d)=>S("goal/status",{id:r,to:d}),[S]),kt=(0,s.useCallback)(r=>S("setup/seen",{bot:r==="connect"?"want":""}),[S]),wt=(0,s.useCallback)(()=>S("setup/seen",{bot:"declined"}),[S]),Nt=(0,s.useCallback)(r=>{r?.kind==="move-today"&&S("memo/bulk-due",{ids:r.ids,text:"今天 18:00"})},[S]),so=(0,s.useCallback)(()=>H(null),[]),Ye=(0,s.useCallback)(r=>{H(null),S("memo/toggle",{id:r.id})},[S]),Be=(0,s.useCallback)((r,d)=>{H(null),S("memo/snooze",{id:r.id,minutes:d})},[S]),Ie=(0,s.useCallback)(r=>{H(null);let d=new Date,y=new Date(d);y.setDate(d.getDate()+1),y.setHours(9,0,0,0);let P=Math.max(60,Math.round((y.getTime()-d.getTime())/6e4));S("memo/snooze",{id:r.id,minutes:P})},[S]),Ct=(0,s.useCallback)(()=>{S("memo/clear-done",{})},[S]),Mt=(0,s.useCallback)(async()=>{try{let r=await e({op:"memo/export"}),d=await $e(r.text);M(d?"清单复制好了":"复制没成功，再点一次")}catch(r){M(r?.message??"复制失败")}},[e,M]),zt=(0,s.useCallback)(async()=>{K(!0);try{await e({op:"chat/reset"}),v(""),x(!1),M("对话重开了，备忘还在")}catch(r){M(r?.message??"没完成")}finally{K(!1)}},[e,M]),St=(0,s.useCallback)(async()=>{K(!0);try{await e({op:"memo/clear-all"});let r=await O();n(r),v(""),x(!1),W(!1),M("全部清空了")}catch(r){M(r?.message??"没完成")}finally{K(!1)}},[e,O,M]),Tt=(0,s.useCallback)(async r=>{let d=String(r??"").trim().slice(0,12);if(!d)return;let y=await e({op:"pet/update",patch:{name:d}});n(P=>P&&{...P,pet:y.pet})},[e]),$t=(0,s.useCallback)(async r=>{let d=await e({op:"pet/update",patch:{quiet:r}});n(y=>y&&{...y,pet:d.pet})},[e]),Fe=a?.stats??{open:0,overdue:0,dueToday:0,total:0},je=(0,s.useMemo)(()=>{if(Y)return Y;let r=a?.lines??[];if(!r.length)return"我先坐在这儿。想到什么，说一句就行。";let d=Math.floor(Date.now()/6e4);return r[d%r.length]},[Y,a]),Se=a?.pet?.edge??"right",pe=E??Le(Se,J.w,J.h),me=(0,s.useMemo)(()=>to(pe.x,pe.y,oe,J.w,J.h),[pe,oe,J]),Xe={x:me.x-pe.x,y:me.y-pe.y},Pt=(0,s.useMemo)(()=>{let r=pe.y;return Math.min(.84,Math.max(.14,r/Math.max(1,J.h)))},[pe,J]),Te=p?"open":h?"peek":"closed";return s.default.createElement("div",{className:"mp-root","data-mode":Te,"data-side":me.side,"data-dragging":c?"true":"false"},s.default.createElement("div",{className:"mp-layer"},s.default.createElement("div",{ref:$.float,className:"mp-float","data-hidden":Te==="closed"||p&&me.side==="sheet"?"true":"false"},s.default.createElement("div",{className:"mp-grab",onPointerDown:r=>{$.onPointerDown(r),$.wake()},onPointerMove:$.onPointerMove,onPointerUp:$.onPointerUp,onPointerCancel:$.onPointerUp,onDoubleClick:R,onClick:()=>{p||R()},role:"button",tabIndex:0,"aria-label":"阿墨，点一下打开备忘",onKeyDown:r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),R())}},s.default.createElement(Ze,{rig:$})),p?s.default.createElement("div",{ref:j,className:"mp-panel-shell","data-side":me.side,style:{left:`${Xe.x}px`,top:`${Xe.y}px`}},F&&a?s.default.createElement(at,{data:a,onClose:()=>W(!1),onRename:Tt,onQuiet:$t,onClearAll:St}):a?s.default.createElement(ot,{data:a,placement:me,line:je,thinking:f,suggestions:ne?[]:a.suggestions??[],busy:ie,error:U,draft:w,setDraft:D,onSend:lt,onClose:z,onToggle:mt,onRemove:dt,onPin:ut,onEdit:xt,onOpenLink:be,onSchedule:bt,onRestore:gt,onPurge:ht,onAct:Nt,alert:X,onAlertDone:Ye,onAlertSnooze:Be,onAlertDismiss:Ie,onCopyAll:Mt,onClearDone:Ct,onReset:zt,search:ne,setSearch:ue,onSettings:()=>W(!0),onGoalCheck:ft,onGoalTodo:vt,onGoalStatus:yt,onSetupDone:kt,onSetupDecline:wt,api:e,onChanged:()=>e({op:"bootstrap"}).then(n).catch(()=>{}),startView:k,onStartViewUsed:()=>se("")}):s.default.createElement("div",{className:"mp-panel mp-loading"},s.default.createElement("span",{className:"mp-typing"},s.default.createElement("i",null),s.default.createElement("i",null),s.default.createElement("i",null)))):null,!p&&h&&a?s.default.createElement(rt,{line:Y||(a.lines?.[0]??je),side:Se,count:Fe.open,alert:X,onAlertDone:Ye,onAlertSnooze:Be,onAlertDismiss:Ie,moment:B,onEnter:()=>u(!0),onLeave:()=>{!X&&!B&&u(!1)},onOpen:()=>{u(!1),B&&(se("goals"),e({op:"moment/ack",id:B.id}).catch(()=>{})),Q(null),R()},onMomentLater:()=>{B&&e({op:"moment/ack",id:B.id}).catch(()=>{}),Q(null),u(!1),v("")}}):null),Te!=="open"?s.default.createElement(Qe,{edge:Se,top:Pt,count:Fe.open,expanded:h,onPeek:r=>{u(r),r&&ye()},onOpen:R,label:`打开备忘精灵 · ${a?.pet?.name??"阿墨"}`}):null),s.default.createElement(nt,{toast:I,onUndo:ct}))}function ao(e){return e.duplicate?"listening":e.memo?.dueAt?"alert":"happy"}async function Ae(e){let l=document.createElement("style");l.dataset.memoPet="true",l.textContent=Ue,document.head.append(l),e.effect(()=>()=>l.remove());let a=await e.remote.$mount({package:Ge,descriptors:Oe}),n=e.inject(["remote."+ce],p=>{let i=oo(p);p.effect(()=>p.slots.inject("shell.overlay",()=>p.slots.register({name:"shell.overlay",id:"memo-pet",order:70},()=>s.default.createElement(ro,{request:i,ctx:p}))),"memo-pet: overlay")});try{await n}catch(p){throw console.error("MEMO_PET_INSTALL_FAILED",p&&(p.stack||p.message||String(p))),await n.dispose?.(),await a?.(),p}return async()=>{await n.dispose?.(),await a?.()}}Ae.inject=qt;var no=Ae,io=Ae;

return module.exports;}});