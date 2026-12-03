import { ReactNode } from 'react';
import {
  SquaresFourIcon,
  UsersIcon,
  ShieldCheckIcon,
  BuildingsIcon,
  ImagesSquareIcon,
  TagIcon,
  IdentificationBadgeIcon,
  TestTubeIcon,
  LockersIcon,
  MicroscopeIcon
} from '@phosphor-icons/react';
import { ImageIcon } from '@phosphor-icons/react/dist/ssr';

export interface MenuItem {
  key: string;
  labelKey: string;
  href: string;
  icon: ReactNode;
  /**
   * Permiso requerido para ver el ítem. Si se define, el menú lo evalúa con
   * `can(action, resource)`. Es la forma preferida.
   */
  permission?: { resource: string; action: string };
  /**
   * Fallback por nombre de rol. Si no hay `permission` ni `roles`, el ítem es
   * visible para cualquier usuario autenticado.
   */
  roles?: string[];
}

export interface MenuSection {
  titleKey: string; // Used for translation key or fallback text
  items: MenuItem[];
}

// Configuración global de navegación del Sidebar — Elite BEM
export const NAVIGATION_CONFIG: MenuSection[] = [
  {
    titleKey: 'sidebar.sections.main',
    items: [
      {
        key: 'dashboard',
        labelKey: 'sidebar.dashboard',
        href: '/dashboard',
        icon: <SquaresFourIcon size={20} weight="regular" />,
        // Inicio: visible para cualquier usuario autenticado.
      },
    ],
  },
  {
    titleKey: 'Contenido',
    items: [
      {
        key: 'buildings',
        labelKey: 'Instalaciones',
        href: '/dashboard/buildings',
        icon: <BuildingsIcon size={20} weight="regular" />,
        permission: { resource: 'buildings', action: 'read' },
      },
      {
        key: 'gallery',
        labelKey: 'Galería',
        href: '/dashboard/gallery',
        icon: <ImageIcon size={20} weight="regular" />,
        permission: { resource: 'gallery', action: 'read' },
      },
      {
        key: 'gallery-labels',
        labelKey: 'Etiquetas galería',
        href: '/dashboard/gallery-labels',
        icon: <TagIcon size={20} weight="regular" />,
        permission: { resource: 'gallery-labels', action: 'read' },
      },
      {
        key: 'managers',
        labelKey: 'Encargad@s',
        href: '/dashboard/managers',
        icon: <IdentificationBadgeIcon size={20} weight="regular" />,
        permission: { resource: 'managers', action: 'read' },
      },
      {
        key: 'reagents',
        labelKey: 'Reactivos',
        href: '/dashboard/reagents',
        icon: <TestTubeIcon size={20} weight="regular" />,
        permission: { resource: 'reagents', action: 'read' },
      },
      {
        key: 'shelves',
        labelKey: 'Estantes',
        href: '/dashboard/shelves',
        icon: <LockersIcon size={20} weight="regular" />,
        permission: { resource: 'shelves', action: 'read' },
      },
      {
        key: 'tools',
        labelKey: 'Instrumentos',
        href: '/dashboard/tools',
        icon: <MicroscopeIcon size={20} weight="regular" />,
        permission: { resource: 'tools', action: 'read' },
      },
    ],
  },
  {
    titleKey: 'sidebar.sections.admin',
    items: [
      {
        key: 'users',
        labelKey: 'sidebar.users',
        href: '/dashboard/users',
        icon: <UsersIcon size={20} weight="regular" />,
        permission: { resource: 'users', action: 'read' },
      },
      {
        key: 'roles',
        labelKey: 'Roles y Permisos',
        href: '/dashboard/roles',
        icon: <ShieldCheckIcon size={20} weight="regular" />,
        permission: { resource: 'roles', action: 'read' },
      },
    ],
  },
];

/** Evalúa si el usuario puede ver un ítem del menú. */
export function canAccessMenuItem(
  item: MenuItem,
  ctx: {
    can: (action: string, resource: string) => boolean;
    hasRole: (...roles: string[]) => boolean;
  },
): boolean {
  if (item.permission) {
    return ctx.can(item.permission.action, item.permission.resource);
  }
  if (item.roles && item.roles.length > 0) {
    return item.roles.some((r) => ctx.hasRole(r));
  }
  return true;
}
