/**
 * ScenesBar — horizontal strip of saved scenes for live recall.
 *
 * Click a scene chip to instantly load (compiles both decks, sets xfade).
 * Hover to reveal × delete button. Double-click to rename.
 *
 * TODO (feature/scenes):
 *  - SAVE button: snapshot current deck state and add via sceneStore.add()
 *  - render chip list from sceneStore.scenes
 *  - on chip click: read scene, compile both decks (use deck handles),
 *    setXfade, mark active
 *  - delete with confirm
 *  - inline rename on dblclick
 */

import { useSceneStore } from '@store/scene-store.ts';
import styles from './ScenesBar.module.css';

export function ScenesBar(): React.ReactElement {
  const scenes = useSceneStore((s) => s.scenes);

  return (
    <div className={`scenes-bar ${styles.bar}`}>
      <span className={styles.label}>SCENES →</span>
      <button className="primary">+ SAVE</button>
      <div className={styles.list}>
        {scenes.length === 0 ? (
          <span className={styles.empty}>
            シーンを保存すると、ここからワンクリックで呼び出せます
          </span>
        ) : (
          scenes.map((s) => (
            <button key={s.id} className={styles.chip}>
              {s.name}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
