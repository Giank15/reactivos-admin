import React, { ReactNode } from 'react';
import { IconAdjustmentsHorizontal, IconX, IconSearch, IconRotate } from '@tabler/icons-react';
import styles from '@/styles/FilterPanel.module.css';

interface FilterPanelProps {
    isOpen: boolean;
    onToggle: () => void;
    hasActiveFilters: boolean;
    onClear: () => void;
    title?: string;
    children?: ReactNode;
    /** Optional action button rendered at the right end of the bar */
    actionButton?: ReactNode;
    /** Search value (shown always visible in the bar) */
    searchValue?: string;
    /** Search onChange handler */
    onSearchChange?: (value: string) => void;
    /** Search placeholder */
    searchPlaceholder?: string;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
    isOpen,
    onToggle,
    hasActiveFilters,
    onClear,
    title = 'Criterios de Búsqueda',
    children,
    actionButton,
    searchValue,
    onSearchChange,
    searchPlaceholder = 'Buscar...',
}) => {
    return (
        <div style={{ width: '100%', marginBottom: 'var(--space-3)' }}>
            {/* Inline bar: Search | Filter | Clear | Action */}
            <div className={styles.filterBar}>
                {/* Search — always visible */}
                {onSearchChange !== undefined && (
                    <div className={styles.searchBox}>
                        <IconSearch size={15} stroke={1.5} className={styles.searchIcon} />
                        <input
                            type="text"
                            className={styles.searchField}
                            placeholder={searchPlaceholder}
                            value={searchValue || ''}
                            onChange={(e) => onSearchChange(e.target.value)}
                        />
                        {searchValue && (
                            <button className={styles.searchClear} onClick={() => onSearchChange('')}>
                                <IconX size={13} stroke={2} />
                            </button>
                        )}
                    </div>
                )}

                {/* Right-side controls */}
                <div className={styles.barActions}>
                    {children && (
                        <button
                            className={`${styles.pillBtn} ${isOpen ? styles.pillBtnActive : ''}`}
                            onClick={onToggle}
                        >
                            <IconAdjustmentsHorizontal size={15} stroke={1.5} />
                            <span>Filtros</span>
                        </button>
                    )}

                    {hasActiveFilters && (
                        <button className={`${styles.pillBtn} ${styles.pillBtnDanger}`} onClick={onClear}>
                            <IconRotate size={14} stroke={1.5} />
                            <span>Limpiar</span>
                        </button>
                    )}

                    {actionButton && (
                        <div className={styles.actionSlot}>
                            {actionButton}
                        </div>
                    )}
                </div>
            </div>

            {/* Expandable detail filters */}
            {isOpen && (
                <div className={styles.filtersCard}>
                    <div className={styles.filterPanel}>
                        <div className={styles.filterGrid}>
                            {children}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
