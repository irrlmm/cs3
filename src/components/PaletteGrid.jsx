import React from "react";
import styles from "./PaletteGrid.module.css";

function swatchStyle(hex) {
  return {
    background: hex,
    width: "100%",
    height: "100%",
    borderRadius: 0,
    margin: 0,
    boxShadow: "none",
  };
}

function PaletteSwatch({ color, onClick }) {
  return (
    <div
      className={styles.swatch}
      style={{
        ...swatchStyle(color.hex),
        transform: `translateZ(${-Math.round(color.depth * 100)}px)`,
      }}
      onClick={() => onClick(color.hex)}
    >
      <div className={styles.swatchLabel} style={{ color: color.textColor }}>
        <span className={styles.swatchLabelHct}>
          H.{color.h} C.{color.c} T.{color.t}
        </span>
        <span className={styles.swatchLabelHex}>{color.hex.toUpperCase()}</span>
      </div>
    </div>
  );
}

export default function PaletteGrid({
  colors,
  tonalGravity,
  isDraggingGravity,
  onSwatchClick,
}) {
  return (
    <main className={styles.content}>
      <div
        className={`${styles.palette3d} ${isDraggingGravity ? styles.dragging : ""}`}
      >
        <div
          className={styles.palette}
          style={{ transform: `rotateX(${tonalGravity * 0.05}deg)` }}
        >
          {colors.map((color, i) => (
            <PaletteSwatch
              key={`${color.hex}-${i}`}
              color={color}
              onClick={onSwatchClick}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
