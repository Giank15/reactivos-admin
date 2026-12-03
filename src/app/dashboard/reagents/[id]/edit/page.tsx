'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { IconArrowLeft } from '@tabler/icons-react';
import { useReagent, useUpdateReagent } from '@/hooks/useReagents';
import { ReagentForm } from '@/components/reagents/ReagentForm';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { CreateReagentDto, UpdateReagentDto } from '@/types/reagent.types';
import styles from '@/styles/FormPage.module.css';

export default function EditReagentPage() {
  const router = useRouter();
  const params = useParams();
  const id = String(params.id);

  const { data, isLoading, error } = useReagent(id);
  const updateMut = useUpdateReagent();

  const handleSubmit = async (formData: CreateReagentDto | UpdateReagentDto) => {
    await updateMut.mutateAsync({ id, data: formData });
    router.push('/dashboard/reagents');
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'reagents', action: 'update' }}>
      <div className={styles.page}>
        <Link href="/dashboard/reagents" className={styles.backLink}>
          <IconArrowLeft size={16} stroke={1.5} />
          Volver a reactivos
        </Link>
        <div className={styles.titleGroup}>
          <h1 className={styles.heading}>Editar reactivo</h1>
          <p className={styles.subtitle}>
            Actualiza la información de reactivo.
          </p>
        </div>

        {isLoading ? (
          <div className={styles.state}>Cargando reactivo...</div>
        ) : error || !data?.data ? (
          <div className={`${styles.state} ${styles.stateError}`}>
            No se pudo cargar reactivo.
          </div>
        ) : (
          <ReagentForm
            toEdit={data.data}
            submitLabel="Guardar cambios"
            onSubmit={handleSubmit}
            onCancel={() => router.push('/dashboard/reagents')}
          />
        )}
      </div>
    </RoleGuard>
  );
}
