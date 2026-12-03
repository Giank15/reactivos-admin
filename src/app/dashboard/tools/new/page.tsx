'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IconArrowLeft } from '@tabler/icons-react';
import { useCreateTool } from '@/hooks/useTools';
import { ToolForm } from '@/components/tools/ToolForm';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { CreateToolDto, UpdateToolDto } from '@/types/tool.types';
import styles from '@/styles/FormPage.module.css';

export default function NewToolPage() {
  const router = useRouter();
  const createMut = useCreateTool();

  const handleSubmit = async (data: CreateToolDto | UpdateToolDto) => {
    await createMut.mutateAsync(data as CreateToolDto);
    router.push('/dashboard/tools');
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'tools', action: 'create' }}>
      <div className={styles.page}>
        <Link href="/dashboard/tools" className={styles.backLink}>
          <IconArrowLeft size={16} stroke={1.5} />
          Volver a instrumentos
        </Link>
        <div className={styles.titleGroup}>
          <h1 className={styles.heading}>Nuevo instrumento</h1>
          <p className={styles.subtitle}>
            Completa los datos de nuevo instrumento.
          </p>
        </div>
        <ToolForm
          submitLabel="Crear instrumento"
          onSubmit={handleSubmit}
          onCancel={() => router.push('/dashboard/tools')}
        />
      </div>
    </RoleGuard>
  );
}
