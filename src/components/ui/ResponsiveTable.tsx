import React from 'react';
import styles from './ResponsiveTable.module.css';

interface ResponsiveTableProps {
    children: React.ReactNode;
    className?: string;
}

export const ResponsiveTable: React.FC<ResponsiveTableProps> = ({ children, className = '' }) => {
    return (
        <div className={`${styles.responsiveContainer} ${className}`}>
            {children}
        </div>
    );
};
