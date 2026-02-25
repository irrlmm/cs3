import React, { useState, useEffect } from "react";
import {
  hexFromArgb,
  Hct,
  lstarFromArgb,
} from "@material/material-color-utilities";
import namer from "color-namer";
import PaletteControls from "./components/PaletteControls";
import PaletteGrid from "./components/PaletteGrid";
import styles from "./PaletteGenerator.module.css";

const DEFAULT_HEX = "#6750a4";

export default function PaletteGenerator() {
  const [hue, setHue] = useState(282);
  const [chromaStart, setChromaStart] = useState(48);
  const [chromaEnd, setChromaEnd] = useState(12);
  const [tonesCount, setTonesCount] = useState(24);
  const [toneStart, setToneStart] = useState(0);
  const [toneEnd, setToneEnd] = useState(100);
  const [tonalGravity, setTonalGravity] = useState(0);
  const [isDraggingGravity, setIsDraggingGravity] = useState(false);

  function generatePalette() {
    // generate tones between toneStart..toneEnd based on tonesCount and tonalGravity
    const tonesObj = [];
    const denomT = tonesCount > 1 ? tonesCount - 1 : 1;
    // gravity: -100..0..100
    // negative gravity pulls values toward center, positive pushes toward edges
    const applyGravity = (u, gravity) => {
      // gravity: -100..0..100 mapped to g in [-1,1]
      const g = Math.max(-100, Math.min(100, gravity)) / 100;
      if (g === 0) return u;
      // map gravity to exponent p: g=0 -> p=1 (linear)
      // g>0 -> p < 1 (root) -> expands edges, compresses center
      // g<0 -> p > 1 (power) -> compresses edges, expands center
      const p = 1 - g * 0.8;
      // normalized centered coordinate in [-1,1]
      const dn = (u - 0.5) * 2;
      const sign = dn === 0 ? 0 : dn > 0 ? 1 : -1;
      const mag = Math.min(1, Math.abs(dn));
      const magp = Math.pow(mag, p);
      // map back to 0..1 while preserving endpoints (u=0->0, u=1->1)
      return 0.5 + (sign * magp) / 2;
    };
    for (let i = 0; i < tonesCount; i++) {
      const u = i / denomT;
      const pos = applyGravity(u, tonalGravity);
      const tone = Math.round(toneStart + (toneEnd - toneStart) * pos);
      tonesObj.push({ tone, pos, u, i });
    }
    // interpolate chroma between chromaStart and chromaEnd across tones
    const denom = tonesCount > 1 ? tonesCount - 1 : 1;

    return tonesObj.map(({ tone: t, pos, i }) => {
      const chroma = chromaStart + (chromaEnd - chromaStart) * (i / denom);
      const argb = Hct.from(hue, chroma, t).toInt();
      const hex = hexFromArgb(argb);
      const hct = Hct.fromInt(argb);
      const lstar = lstarFromArgb(argb);
      const textColor = lstar < 50 ? "#ffffff" : "#000000";
      // compute depth for 3d elevation: 0 at center, 1 at edges, scaled by gravity
      const gravityFactor = Math.abs(tonalGravity) / 100;
      const depth = Math.abs(pos - 0.5) * 2 * gravityFactor; // 0..1
      return {
        hex,
        h: Math.round(hct.hue),
        c: Math.round(hct.chroma),
        t: Math.round(hct.tone),
        textColor,
        lstar,
        depth,
      };
    });
  }

  const colors = generatePalette();

  // derive a key color (middle tone) and compute a Pantone name using color-namer
  const midIndex = Math.floor(colors.length / 2);
  const keyHex = colors[midIndex]
    ? colors[midIndex].hex
    : colors[0]?.hex || DEFAULT_HEX;
  const pantoneName = (() => {
    try {
      const names = namer(keyHex);
      if (names && names.pantone && names.pantone[0])
        return names.pantone[0].name;
    } catch (e) {
      // ignore
    }
    return null;
  })();

  const [radiusValue, setRadiusValue] = useState(null);

  // read initial --radius from .app and keep it in state
  useEffect(() => {
    const app = document.querySelector(".app");
    if (!app) {
      setRadiusValue(12);
      return;
    }
    const val = getComputedStyle(app).getPropertyValue("--radius") || "";
    const parsed = parseFloat(val);
    setRadiusValue(Number.isFinite(parsed) ? parsed : 12);
  }, []);

  function updateRadius(v) {
    setRadiusValue(v);
    const app = document.querySelector(".app");
    if (app) app.style.setProperty("--radius", v + "px");
  }

  // window padding state and updater
  const [paddingValue, setPaddingValue] = useState(12);

  useEffect(() => {
    const app = document.querySelector(".app");
    if (!app) {
      setPaddingValue(12);
      return;
    }
    const val =
      getComputedStyle(app).getPropertyValue("--window-padding") || "";
    const parsed = parseFloat(val);
    setPaddingValue(Number.isFinite(parsed) ? parsed : 12);
  }, []);

  function updatePadding(v) {
    setPaddingValue(v);
    const app = document.querySelector(".app");
    if (app) app.style.setProperty("--window-padding", v + "px");
  }

  // ensure dragging flag is reset on mouseup/touchend anywhere
  useEffect(() => {
    function endDrag() {
      setIsDraggingGravity(false);
    }
    window.addEventListener("mouseup", endDrag);
    window.addEventListener("touchend", endDrag);
    return () => {
      window.removeEventListener("mouseup", endDrag);
      window.removeEventListener("touchend", endDrag);
    };
  }, []);

  async function copyToClipboard(text) {
    try {
      if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        // fallback
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "absolute";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      // try to name the color (pantone preferred)
      let name = null;
      try {
        const names = namer(text);
        if (names) {
          if (names.pantone && names.pantone[0]) name = names.pantone[0].name;
          else if (names.basic && names.basic[0]) name = names.basic[0].name;
          else if (names.x11 && names.x11[0]) name = names.x11[0].name;
        }
      } catch (e) {
        name = null;
      }
    } catch (e) {
      // ignore
    }
  }

  return (
    <div className={styles.layout}>
      <PaletteControls
        hue={hue}
        setHue={setHue}
        chromaStart={chromaStart}
        setChromaStart={setChromaStart}
        chromaEnd={chromaEnd}
        setChromaEnd={setChromaEnd}
        tonesCount={tonesCount}
        setTonesCount={setTonesCount}
        tonalGravity={tonalGravity}
        setTonalGravity={setTonalGravity}
        setIsDraggingGravity={setIsDraggingGravity}
        toneStart={toneStart}
        setToneStart={setToneStart}
        toneEnd={toneEnd}
        setToneEnd={setToneEnd}
        pantoneName={pantoneName}
        keyHex={keyHex}
        radiusValue={radiusValue}
        updateRadius={updateRadius}
        paddingValue={paddingValue}
        updatePadding={updatePadding}
      />

      <PaletteGrid
        colors={colors}
        tonalGravity={tonalGravity}
        isDraggingGravity={isDraggingGravity}
        onSwatchClick={copyToClipboard}
      />
    </div>
  );
}
