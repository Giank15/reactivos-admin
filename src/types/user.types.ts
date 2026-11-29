// ============================================================================
// Roles & permissions — unchanged (vienen de /roles, no del JWT)
// ============================================================================

export interface Permission {
  resource: string;
  actions: string[];
}

export interface Role {
  _id: string;
  name: string;
  description?: string;
  permissions: Permission[];
  isSystem?: boolean;
  userCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PermissionModule {
  id: string;
  label: string;
  description: string;
}

export interface PermissionActionMeta {
  id: string;
  label: string;
}

export interface ModulesCatalog {
  modules: PermissionModule[];
  actions: PermissionActionMeta[];
}

// ============================================================================
// Users — from /users endpoints, role populated by the backend
// ============================================================================

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role; // users module todavía hace .populate('role')
  isActive: boolean;
  requiresPasswordChange?: boolean;
  clientId?: string | null;
  createdAt: string;
}

// ============================================================================
// Auth session — from /auth/login, /auth/refresh, /auth/me
// role is the role NAME (string), not a populated Role object
// ============================================================================

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string; // ← cambio: era Role, ahora string
  roleDetail: Role;
  requiresPasswordChange?: boolean;
}

// ============================================================================
// DTOs — role es el _id del rol, sin cambios
// ============================================================================

export interface CreateUserDto {
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  role?: string;
}

export interface UpdateUserDto {
  firstName?: string;
  lastName?: string;
  role?: string;
  isActive?: boolean;
  clientId?: string;
}