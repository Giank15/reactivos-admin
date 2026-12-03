'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { IconArrowLeft } from '@tabler/icons-react';
import { useShelf, useUpdateShelf } from '@/hooks/useShelves';
import { ShelfForm } from '@/components/shelves/ShelfForm';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { CreateShelfDto, UpdateShelfDto } from '@/types/shelf.types';
import styles from '@/styles/FormPage.module.css';

export default function EditShelfPage() {
  const router = useRouter();
  const params = useParams();
  const id = String(params.id);

  const { data, isLoading, error } = useShelf(id);
  const updateMut = useUpdateShelf();

  const handleSubmit = async (formData: CreateShelfDto | UpdateShelfDto) => {
    await updateMut.mutateAsync({ id, data: formData });
    router.push('/dashboard/Shelfs');
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'shelves', action: 'update' }}>
      <div className={styles.page}>
        <Link href="/dashboard/shelves" className={styles.backLink}>
          <IconArrowLeft size={16} stroke={1.5} />
          Volver a estantes
        </Link>
        <div className={styles.titleGroup}>
          <h1 className={styles.heading}>Editar estante</h1>
          <p className={styles.subtitle}>
            Actualiza la información de estante.
          </p>
        </div>

        {isLoading ? (
          <div className={styles.state}>Cargando estante...</div>
        ) : error || !data?.data ? (
          <div className={`${styles.state} ${styles.stateError}`}>
            No se pudo cargar estante.
          </div>
        ) : (
          <ShelfForm
            toEdit={data.data}
            submitLabel="Guardar cambios"
            onSubmit={handleSubmit}
            onCancel={() => router.push('/dashboard/shelves')}
          />
        )}
      </div>
    </RoleGuard>
  );
}
