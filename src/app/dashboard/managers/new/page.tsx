'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IconArrowLeft } from '@tabler/icons-react';
import { useCreateManager } from '@/hooks/useManagers';
import { ManagerForm } from '@/components/managers/ManagerForm';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { CreateManagerDto, UpdateManagerDto } from '@/types/manager.types';
import styles from '@/styles/FormPage.module.css';

export default function NewManagerPage() {
  const router = useRouter();
  const createMut = useCreateManager();

  const handleSubmit = async (data: CreateManagerDto | UpdateManagerDto) => {
    await createMut.mutateAsync(data as CreateManagerDto);
    router.push('/dashboard/managers');
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'managers', action: 'create' }}>
      <div className={styles.page}>
        <Link href="/dashboard/managers" className={styles.backLink}>
          <IconArrowLeft size={16} stroke={1.5} />
          Volver a encargad@s
        </Link>
        <div className={styles.titleGroup}>
          <h1 className={styles.heading}>Nuev@ encargad@</h1>
          <p className={styles.subtitle}>
            Completa los datos del nuev@ encargad@.
          </p>
        </div>
        <ManagerForm
          submitLabel="Crear encargad@"
          onSubmit={handleSubmit}
          onCancel={() => router.push('/dashboard/managers')}
        />
      </div>
    </RoleGuard>
  );
}
