'use client';

import React from 'react';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  className?: string;
  style?: React.CSSProperties;
}

export function Skeleton({
  width = '100%',
  height = '20px',
  borderRadius = '4px',
  className = '',
  style = {},
}: SkeletonProps) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        width,
        height,
        borderRadius,
        background:
          'linear-gradient(90deg, var(--color-bg-secondary) 25%, var(--color-bg-tertiary) 50%, var(--color-bg-secondary) 75%)',
        backgroundSize: '200% 100%',
        animation: 'skeleton-loading 1.5s ease-in-out infinite',
        ...style,
      }}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="card" style={{ padding: 'var(--space-5)' }}>
      <Skeleton height="24px" width="60%" style={{ marginBottom: '16px' }} />
      <Skeleton height="16px" width="40%" style={{ marginBottom: '24px' }} />
      <Skeleton height="120px" width="100%" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead
          style={{
            background: 'var(--color-bg-secondary)',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <tr>
            {[1, 2, 3, 4].map((i) => (
              <th key={i} style={{ padding: '10px 16px' }}>
                <Skeleton height="16px" width="80px" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, idx) => (
            <tr
              key={idx}
              style={{ borderBottom: '1px solid var(--color-border)' }}
            >
              {[1, 2, 3, 4].map((i) => (
                <td key={i} style={{ padding: '10px 16px' }}>
                  <Skeleton
                    height="16px"
                    width={i === 1 ? '100px' : i === 2 ? '60px' : '80px'}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ClientDetailSkeleton() {
  return (
    <div>
      {/* Header Skeleton */}
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <Skeleton
          height="16px"
          width="300px"
          style={{ marginBottom: '16px' }}
        />
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '24px',
          }}
        >
          <Skeleton height="36px" width="36px" borderRadius="8px" />
          <div style={{ flex: 1 }}>
            <Skeleton
              height="28px"
              width="200px"
              style={{ marginBottom: '8px' }}
            />
            <Skeleton height="16px" width="300px" />
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--space-4)',
        }}
      >
        <CardSkeleton />
        <CardSkeleton />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--space-4)',
          marginTop: 'var(--space-4)',
        }}
      >
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}

// Agregar estilos globales para la animación
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes skeleton-loading {
      0% {
        background-position: 200% 0;
      }
      100% {
        background-position: -200% 0;
      }
    }
  `;
  document.head.appendChild(style);
}
