'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IconArrowLeft } from '@tabler/icons-react';
import { useCreateBuilding } from '@/hooks/useBuildings';
import { BuildingForm } from '@/components/buildings/BuildingForm';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { CreateBuildingDto, UpdateBuildingDto } from '@/types/building.types';
import styles from '@/styles/FormPage.module.css';

export default function NewBuildingPage() {
  const router = useRouter();
  const createMut = useCreateBuilding();

  const handleSubmit = async (data: CreateBuildingDto | UpdateBuildingDto) => {
    await createMut.mutateAsync(data as CreateBuildingDto);
    router.push('/dashboard/buildings');
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'buildings', action: 'create' }}>
      <div className={styles.page}>
        <Link href="/dashboard/buildings" className={styles.backLink}>
          <IconArrowLeft size={16} stroke={1.5} />
          Volver a instalaciones
        </Link>
        <div className={styles.titleGroup}>
          <h1 className={styles.heading}>Nueva instalación</h1>
          <p className={styles.subtitle}>
            Completa los datos de nueva instalación.
          </p>
        </div>
        <BuildingForm
          submitLabel="Crear instalación"
          onSubmit={handleSubmit}
          onCancel={() => router.push('/dashboard/buildings')}
        />
      </div>
    </RoleGuard>
  );
}
