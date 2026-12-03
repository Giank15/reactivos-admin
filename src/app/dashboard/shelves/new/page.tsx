'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IconArrowLeft } from '@tabler/icons-react';
import { useCreateShelf } from '@/hooks/useShelves';
import { ShelfForm } from '@/components/shelves/ShelfForm';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { CreateShelfDto, UpdateShelfDto } from '@/types/shelf.types';
import styles from '@/styles/FormPage.module.css';

export default function NewShelfPage() {
  const router = useRouter();
  const createMut = useCreateShelf();

  const handleSubmit = async (data: CreateShelfDto | UpdateShelfDto) => {
    await createMut.mutateAsync(data as CreateShelfDto);
    router.push('/dashboard/shelves');
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'shelves', action: 'create' }}>
      <div className={styles.page}>
        <Link href="/dashboard/shelves" className={styles.backLink}>
          <IconArrowLeft size={16} stroke={1.5} />
          Volver a estantes
        </Link>
        <div className={styles.titleGroup}>
          <h1 className={styles.heading}>Nuevo estante</h1>
          <p className={styles.subtitle}>
            Completa los datos de nuevo estante.
          </p>
        </div>
        <ShelfForm
          submitLabel="Crear estante"
          onSubmit={handleSubmit}
          onCancel={() => router.push('/dashboard/shelves')}
        />
      </div>
    </RoleGuard>
  );
}
