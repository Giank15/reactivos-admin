'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { IconArrowLeft } from '@tabler/icons-react';
import { useManager, useUpdateManager } from '@/hooks/useManagers';
import { ManagerForm } from '@/components/managers/ManagerForm';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { CreateManagerDto, UpdateManagerDto } from '@/types/manager.types';
import styles from '@/styles/FormPage.module.css';

export default function EditManagerPage() {
  const router = useRouter();
  const params = useParams();
  const id = String(params.id);

  const { data, isLoading, error } = useManager(id);
  const updateMut = useUpdateManager();

  const handleSubmit = async (formData: CreateManagerDto | UpdateManagerDto) => {
    await updateMut.mutateAsync({ id, data: formData });
    router.push('/dashboard/managers');
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'managers', action: 'update' }}>
      <div className={styles.page}>
        <Link href="/dashboard/managers" className={styles.backLink}>
          <IconArrowLeft size={16} stroke={1.5} />
          Volver a encargad@s
        </Link>
        <div className={styles.titleGroup}>
          <h1 className={styles.heading}>Editar encargad@</h1>
          <p className={styles.subtitle}>
            Actualiza la información de encargad@.
          </p>
        </div>

        {isLoading ? (
          <div className={styles.state}>Cargando encargad@...</div>
        ) : error || !data?.data ? (
          <div className={`${styles.state} ${styles.stateError}`}>
            No se pudo cargar encargad@.
          </div>
        ) : (
          <ManagerForm
            toEdit={data.data}
            submitLabel="Guardar cambios"
            onSubmit={handleSubmit}
            onCancel={() => router.push('/dashboard/managers')}
          />
        )}
      </div>
    </RoleGuard>
  );
}
