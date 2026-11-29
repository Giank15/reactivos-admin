export const formatDate = (d: string) => {
    return new Date(d).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

export const getRoleBadgeClass = (role: any) => {
    const roleName = typeof role === 'object' && role !== null ? role.name : role;
    switch (roleName) {
        case 'ADMIN': return 'badge-admin';
        case 'EDITOR': return 'badge-editor';
        default: return 'badge-user';
    }
};
