import React from "react";
import styles from "./RangeControl.module.css";

export default function RangeControl({
  label,
  valueLabel,
  min,
  max,
  value,
  onChange,
  onPointerDown,
}) {
  return (
    <label className={styles.control}>
      {label}: {valueLabel}
      <input
        className={styles.input}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerDown={onPointerDown}
      />
    </label>
  );
}
