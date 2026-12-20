import React, { useCallback, useEffect, useState } from 'react';
import { User, ViewType } from '../../../types';
import { createUser, deleteUser, listUsers, updateUser } from '../../../services/users';
import { UserFormState, getSettingsErrorMessage } from './settingsTypes';
import { appAlert, confirmDialog } from '../../../shared/ui/ConfirmDialog';

const emptyUserForm: UserFormState = {
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'Member',
    permissions: [],
};

interface UseSettingsUsersParams {
    activeTab: string;
    users: User[];
    setUsers: React.Dispatch<React.SetStateAction<User[]>>;
    currentUser: User | null;
    isSaving: boolean;
    setIsSaving: React.Dispatch<React.SetStateAction<boolean>>;
}

export function useSettingsUsers({
    activeTab,
    users,
    setUsers,
    currentUser,
    isSaving,
    setIsSaving,
}: UseSettingsUsersParams) {
    const [isLoadingUsers, setIsLoadingUsers] = useState(false);
    const [usersLoadAttempted, setUsersLoadAttempted] = useState(false);
    const [usersLoadError, setUsersLoadError] = useState('');
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [userModalMode, setUserModalMode] = useState<'add' | 'edit'>('add');
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [detailUser, setDetailUser] = useState<User | null>(null);
    const [userForm, setUserForm] = useState<UserFormState>(emptyUserForm);
    const [userFormError, setUserFormError] = useState('');
    const [showUserPassword, setShowUserPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const loadManagedUsers = useCallback(async () => {
        if (currentUser?.role !== 'Admin') return;
        setUsersLoadAttempted(true);
        setIsLoadingUsers(true);
        setUsersLoadError('');
        try {
            setUsers(await listUsers());
        } catch (error: unknown) {
            console.error('[Settings] Failed to load users:', error);
            setUsersLoadError(getSettingsErrorMessage(error, 'Gagal memuat daftar pengguna.'));
        } finally {
            setIsLoadingUsers(false);
        }
    }, [currentUser?.role, setUsers]);

    useEffect(() => {
        if (activeTab === 'users' && currentUser?.role === 'Admin' && !usersLoadAttempted) {
            void loadManagedUsers();
        }
    }, [activeTab, currentUser?.role, usersLoadAttempted, loadManagedUsers]);

    const handleOpenUserModal = (mode: 'add' | 'edit', user: User | null = null) => {
        setUserModalMode(mode);
        setSelectedUser(user);
        setShowUserPassword(false);
        setShowConfirmPassword(false);
        if (mode === 'edit' && user) {
            setUserForm({
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                password: '',
                confirmPassword: '',
                permissions: user.permissions || [],
            });
        } else {
            setUserForm(emptyUserForm);
        }
        setUserFormError('');
        setIsUserModalOpen(true);
    };

    const handleCloseUserModal = () => {
        setIsUserModalOpen(false);
        setSelectedUser(null);
        setUserForm(emptyUserForm);
        setUserFormError('');
        setShowUserPassword(false);
        setShowConfirmPassword(false);
    };

    const handleUserFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setUserForm(prev => ({
            ...prev,
            [name]: name === 'role' ? (value as User['role']) : value,
        }));
    };

    const handlePermissionsChange = (view: ViewType, checked: boolean) => {
        setUserForm(prev => {
            const currentPermissions = new Set(prev.permissions);
            if (checked) currentPermissions.add(view);
            else currentPermissions.delete(view);
            return { ...prev, permissions: Array.from(currentPermissions) };
        });
    };

    const handleUserFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isSaving) return;
        setUserFormError('');

        const newPassword = userForm.password.trim();
        const confirmPassword = userForm.confirmPassword.trim();

        if (newPassword && newPassword !== confirmPassword) {
            setUserFormError('Konfirmasi kata sandi tidak cocok.');
            return;
        }
        if (newPassword && newPassword.length < 6) {
            setUserFormError('Kata sandi baru minimal 6 karakter.');
            return;
        }

        setIsSaving(true);
        try {
            if (userModalMode === 'add') {
                if (!userForm.email || !newPassword || !userForm.fullName) {
                    setUserFormError('Nama, email, dan kata sandi wajib diisi.');
                    return;
                }
                if (users.some(u => u.email === userForm.email)) {
                    setUserFormError('Email sudah digunakan di dalam vendor ini.');
                    return;
                }
                if (!currentUser) {
                    setUserFormError('Tidak dapat membuat pengguna: sesi tidak valid.');
                    return;
                }

                const created = await createUser({
                    fullName: userForm.fullName,
                    email: userForm.email,
                    password: newPassword,
                    role: userForm.role,
                    permissions: userForm.role === 'Member' ? userForm.permissions : undefined,
                });
                setUsers(prev => [...prev, created]);
            } else if (userModalMode === 'edit' && selectedUser) {
                if (users.some(u => u.email === userForm.email && u.id !== selectedUser.id)) {
                    setUserFormError('Email sudah digunakan oleh pengguna lain.');
                    return;
                }

                const updateData: Partial<Omit<User, 'id'>> = {
                    fullName: userForm.fullName,
                    email: userForm.email,
                    role: userForm.role,
                    permissions: userForm.role === 'Member' ? userForm.permissions : undefined,
                };
                if (newPassword) updateData.password = newPassword;
                const updated = await updateUser(selectedUser.id, updateData);
                setUsers(prev => prev.map(u => u.id === selectedUser.id ? updated : u));
            }
            handleCloseUserModal();
        } catch (err: unknown) {
            console.error('[Settings] User operation failed:', err);
            setUserFormError(getSettingsErrorMessage(err, 'Gagal menyimpan pengguna.'));
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (userId === currentUser?.id) {
            appAlert('Anda tidak dapat menghapus akun Anda sendiri.');
            return;
        }
        if (await confirmDialog('Apakah Anda yakin ingin menghapus pengguna ini?')) {
            try {
                await deleteUser(userId);
                setUsers(prev => prev.filter(u => u.id !== userId));
            } catch (err: unknown) {
                console.error('[Settings] Delete user failed:', err);
                appAlert('Gagal menghapus pengguna: ' + getSettingsErrorMessage(err, 'Coba lagi.'));
            }
        }
    };

    const retryLoadUsers = () => setUsersLoadAttempted(false);

    return {
        isLoadingUsers,
        usersLoadError,
        retryLoadUsers,
        isUserModalOpen,
        userModalMode,
        detailUser,
        setDetailUser,
        userForm,
        userFormError,
        showUserPassword,
        setShowUserPassword,
        showConfirmPassword,
        setShowConfirmPassword,
        handleOpenUserModal,
        handleCloseUserModal,
        handleUserFormChange,
        handlePermissionsChange,
        handleUserFormSubmit,
        handleDeleteUser,
    };
}
