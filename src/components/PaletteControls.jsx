import React from "react";
import RangeControl from "./RangeControl";
import styles from "./PaletteControls.module.css";

export default function PaletteControls({
  hue,
  setHue,
  chromaStart,
  setChromaStart,
  chromaEnd,
  setChromaEnd,
  tonesCount,
  setTonesCount,
  tonalGravity,
  setTonalGravity,
  setIsDraggingGravity,
  toneStart,
  setToneStart,
  toneEnd,
  setToneEnd,
  pantoneName,
  keyHex,
  radiusValue,
  updateRadius,
  paddingValue,
  updatePadding,
}) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.controls}>
        <RangeControl
          label="Hue"
          valueLabel={hue}
          min="0"
          max="365"
          value={hue}
          onChange={setHue}
        />

        <RangeControl
          label="Chroma start"
          valueLabel={Math.round(chromaStart)}
          min="0"
          max="100"
          value={chromaStart}
          onChange={setChromaStart}
        />

        <RangeControl
          label="Chroma end"
          valueLabel={Math.round(chromaEnd)}
          min="0"
          max="100"
          value={chromaEnd}
          onChange={setChromaEnd}
        />

        <RangeControl
          label="Tones"
          valueLabel={tonesCount}
          min="1"
          max="100"
          value={tonesCount}
          onChange={setTonesCount}
        />

        <RangeControl
          label="Tonal Gravity"
          valueLabel={tonalGravity}
          min={-100}
          max={100}
          value={tonalGravity}
          onChange={setTonalGravity}
          onPointerDown={() => setIsDraggingGravity(true)}
        />

        <RangeControl
          label="Tone start"
          valueLabel={toneStart}
          min="0"
          max="100"
          value={toneStart}
          onChange={setToneStart}
        />

        <RangeControl
          label="Tone end"
          valueLabel={toneEnd}
          min="0"
          max="100"
          value={toneEnd}
          onChange={setToneEnd}
        />
      </div>

      {pantoneName && (
        <div className={styles.keyColor}>
          Key color name: <strong>{pantoneName}</strong> ({keyHex})
        </div>
      )}

      <div className={styles.sidebarFooter}>
        <RangeControl
          label="Corner radius"
          valueLabel={`${Math.round(radiusValue ?? 12)}px`}
          min="2"
          max="64"
          value={radiusValue ?? 12}
          onChange={updateRadius}
        />

        <RangeControl
          label="Window padding"
          valueLabel={`${Math.round(paddingValue ?? 12)}px`}
          min="0"
          max="48"
          value={paddingValue ?? 12}
          onChange={updatePadding}
        />
      </div>
    </aside>
  );
}
