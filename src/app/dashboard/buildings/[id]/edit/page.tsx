'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { IconArrowLeft } from '@tabler/icons-react';
import { useBuilding, useUpdateBuilding } from '@/hooks/useBuildings';
import { BuildingForm } from '@/components/buildings/BuildingForm';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { CreateBuildingDto, UpdateBuildingDto } from '@/types/building.types';
import styles from '@/styles/FormPage.module.css';

export default function EditBuildingPage() {
  const router = useRouter();
  const params = useParams();
  const id = String(params.id);

  const { data, isLoading, error } = useBuilding(id);
  const updateMut = useUpdateBuilding();

  const handleSubmit = async (formData: CreateBuildingDto | UpdateBuildingDto) => {
    await updateMut.mutateAsync({ id, data: formData });
    router.push('/dashboard/buildings');
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'buildings', action: 'update' }}>
      <div className={styles.page}>
        <Link href="/dashboard/buildings" className={styles.backLink}>
          <IconArrowLeft size={16} stroke={1.5} />
          Volver a instalaciones
        </Link>
        <div className={styles.titleGroup}>
          <h1 className={styles.heading}>Editar instalación</h1>
          <p className={styles.subtitle}>
            Actualiza la información de instalación.
          </p>
        </div>

        {isLoading ? (
          <div className={styles.state}>Cargando instalación...</div>
        ) : error || !data?.data ? (
          <div className={`${styles.state} ${styles.stateError}`}>
            No se pudo cargar instalación.
          </div>
        ) : (
          <BuildingForm
            toEdit={data.data}
            submitLabel="Guardar cambios"
            onSubmit={handleSubmit}
            onCancel={() => router.push('/dashboard/buildings')}
          />
        )}
      </div>
    </RoleGuard>
  );
}
