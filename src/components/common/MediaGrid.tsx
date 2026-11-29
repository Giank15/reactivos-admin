'use client';

import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import styles from '@/styles/MediaGrid.module.css';

export interface MediaGridItem {
  _id: string;
  name: string;
  image: string;
}

interface MediaGridProps<T extends MediaGridItem> {
  items: T[];
  onView: (item: T) => void;
  onDelete: (item: T) => void;
}

export function MediaGrid<T extends MediaGridItem>({
  items,
  onView,
  onDelete,
}: MediaGridProps<T>) {
  return (
    <div className={styles.grid}>
      {items.map((item) => (
        <div key={item._id} className={styles.cell}>
          <div className={styles.imageWrapper}>
            <img src={item.image} alt={item.name} className={styles.image} />
          </div>
          <span className={styles.name} title={item.name}>
            {item.name}
          </span>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.actionBtn}
              title="Ver detalle"
              onClick={() => onView(item)}
            >
              <VisibilityIcon sx={{ fontSize: 18 }} />
            </button>
            <button
              type="button"
              className={`${styles.actionBtn} ${styles.actionDanger}`}
              title="Eliminar"
              onClick={() => onDelete(item)}
            >
              <DeleteIcon sx={{ fontSize: 18 }} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}