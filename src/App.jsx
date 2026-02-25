import React from "react";
import PaletteGenerator from "./PaletteGenerator";
import styles from "./App.module.css";

export default function App({ radius = 24 }) {
  // radius is the corner cut in pixels (used via CSS variable --radius)
  const style = { ["--radius"]: radius + "px" };

  return (
    <div className={`app ${styles.app}`} style={style}>
      <div className={styles.window}>
        <div className={styles.windowContent}>
          <main>
            <PaletteGenerator />
          </main>
        </div>
      </div>
    </div>
  );
}
