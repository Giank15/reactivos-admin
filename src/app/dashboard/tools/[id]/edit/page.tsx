'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { IconArrowLeft } from '@tabler/icons-react';
import { useTool, useUpdateTool } from '@/hooks/useTools';
import { ToolForm } from '@/components/tools/ToolForm';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { CreateToolDto, UpdateToolDto } from '@/types/tool.types';
import styles from '@/styles/FormPage.module.css';

export default function EditToolPage() {
  const router = useRouter();
  const params = useParams();
  const id = String(params.id);

  const { data, isLoading, error } = useTool(id);
  const updateMut = useUpdateTool();

  const handleSubmit = async (formData: CreateToolDto | UpdateToolDto) => {
    await updateMut.mutateAsync({ id, data: formData });
    router.push('/dashboard/tools');
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'tools', action: 'update' }}>
      <div className={styles.page}>
        <Link href="/dashboard/tools" className={styles.backLink}>
          <IconArrowLeft size={16} stroke={1.5} />
          Volver a instrumentos
        </Link>
        <div className={styles.titleGroup}>
          <h1 className={styles.heading}>Editar instrumento</h1>
          <p className={styles.subtitle}>
            Actualiza la información de instrumento.
          </p>
        </div>

        {isLoading ? (
          <div className={styles.state}>Cargando instrumento...</div>
        ) : error || !data?.data ? (
          <div className={`${styles.state} ${styles.stateError}`}>
            No se pudo cargar instrumento.
          </div>
        ) : (
          <ToolForm
            toEdit={data.data}
            submitLabel="Guardar cambios"
            onSubmit={handleSubmit}
            onCancel={() => router.push('/dashboard/tools')}
          />
        )}
      </div>
    </RoleGuard>
  );
}
