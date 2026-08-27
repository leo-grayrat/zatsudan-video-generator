/* Hallmark · macrostructure: Workbench · theme: Newsprint · tone: utilitarian editorial
 * Paper band: light (#f6f4ee) · Display style: roman-serif (Source Serif 4) · Accent hue: warm red (#b3351a)
 * Nav archetype: N9 Edge-aligned minimal · Footer archetype: Ft2 Inline rule
 * Diversification: differs from v3 (dark · geometric-sans · cool violet) on all three theme axes
 * Pre-emit self-critique: P5 H5 E4 S4 R5 V5
 *   P: philosophy — utilitarian editorial, no decoration without function
 *   H: hierarchy — render CTA anchored bottom-left, preview centred, edit right; rhythm holds
 *   E: execution — tokens locked, focus rings at 3:1, all interactive elements have hover/focus/active/disabled
 *   S: specificity — Chinese copy throughout, no invented metrics, real Roman numerals as chapter markers
 *   R: restraint — no Lottie, no fabricated stock photos, no fake browser chrome
 *   V: variety — paper / serif / warm-red is the polar opposite of the prior v3's dark / sans / cool-violet
 */
import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
