'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IconArrowLeft } from '@tabler/icons-react';
import { useCreateReagent } from '@/hooks/useReagents';
import { ReagentForm } from '@/components/reagents/ReagentForm';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { CreateReagentDto, UpdateReagentDto } from '@/types/reagent.types';
import styles from '@/styles/FormPage.module.css';

export default function NewReagentPage() {
  const router = useRouter();
  const createMut = useCreateReagent();

  const handleSubmit = async (data: CreateReagentDto | UpdateReagentDto) => {
    await createMut.mutateAsync(data as CreateReagentDto);
    router.push('/dashboard/reagents');
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'reagents', action: 'create' }}>
      <div className={styles.page}>
        <Link href="/dashboard/reagents" className={styles.backLink}>
          <IconArrowLeft size={16} stroke={1.5} />
          Volver a reactivos
        </Link>
        <div className={styles.titleGroup}>
          <h1 className={styles.heading}>Nuevo reactivo</h1>
          <p className={styles.subtitle}>
            Completa los datos de nuevo reactivo.
          </p>
        </div>
        <ReagentForm
          submitLabel="Crear reactivo"
          onSubmit={handleSubmit}
          onCancel={() => router.push('/dashboard/reagents')}
        />
      </div>
    </RoleGuard>
  );
}
