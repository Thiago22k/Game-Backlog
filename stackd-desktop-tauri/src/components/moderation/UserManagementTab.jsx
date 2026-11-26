import React, { useState, useEffect } from 'react';
import { Search, UserCog, Ban, CheckCircle, Shield, AlertTriangle } from 'lucide-react';
import axios from '../../api/axios';
import toast from 'react-hot-toast';
import ConfirmModal from '../common/ConfirmModal';
import { getAvatarUrl } from '../../utils/avatar';

const UserManagementTab = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('all'); // 'all', 'admin', 'user', 'banned'
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        variant: 'default',
        isLoading: false,
        onConfirm: () => { }
    });

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            fetchUsers();
        }, 500);
        return () => clearTimeout(debounceTimer);
    }, [searchTerm, filter]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const queryParams = new URLSearchParams();
            if (searchTerm) queryParams.append('q', searchTerm);

            const res = await axios.get(`/moderation/users/search?${queryParams.toString()}`);
            let fetchedUsers = res.data;

            // Apply frontend filter
            if (filter !== 'all') {
                if (filter === 'banned') {
                    fetchedUsers = fetchedUsers.filter(u => u.status === 'banned');
                } else {
                    fetchedUsers = fetchedUsers.filter(u => u.role === filter);
                }
            }

            setUsers(fetchedUsers);
        } catch (error) {
            console.error('Error fetching users:', error);
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (userId, actionType, currentValue) => {
        let title, message, variant, updatedValue, endpoint;

        if (actionType === 'role') {
            const isDemoting = currentValue === 'admin';
            updatedValue = isDemoting ? 'user' : 'admin';
            title = isDemoting ? 'Demote Admin' : 'Promote to Admin';
            message = isDemoting
                ? `Are you sure you want to demote this user to a regular 'user'? They will lose access to the Moderation Dashboard.`
                : `Are you sure you want to promote this user to 'admin'? They will gain access to the Moderation Dashboard and all admin privileges.`;
            variant = isDemoting ? 'warning' : 'default';
            endpoint = `/moderation/users/${userId}/role`;
        } else if (actionType === 'ban') {
            const isUnbanning = currentValue === 'banned';
            updatedValue = isUnbanning ? 'active' : 'banned';
            title = isUnbanning ? 'Unban User' : 'Ban User';
            message = isUnbanning
                ? `Are you sure you want to unban this user? They will regain access to their account.`
                : `Are you sure you want to ban this user? They will lose access to their account and their content will be hidden.`;
            variant = isUnbanning ? 'success' : 'danger';
            endpoint = `/moderation/users/${userId}/status`;
        } else {
            return;
        }

        setConfirmModal({
            isOpen: true,
            title,
            message,
            variant,
            isLoading: false,
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, isLoading: true }));
                try {
                    const payload = actionType === 'role' ? { role: updatedValue } : { status: updatedValue };
                    await axios.patch(endpoint, payload);
                    toast.success(`User ${actionType === 'role' ? 'role' : 'ban status'} updated successfully.`);
                    fetchUsers(); // Refresh the list
                } catch (error) {
                    console.error(`Error updating user ${actionType}:`, error);
                    toast.error(error.response?.data?.error || `Failed to update user ${actionType}`);
                } finally {
                    setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }));
                }
            }
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex bg-surface-card p-1 rounded-lg border border-line-subtle">
                    {['all', 'admin', 'user', 'banned'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${filter === f
                                ? 'bg-selection text-selection-ink shadow'
                                : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-hover'
                                }`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>

                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Search users by username or email..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full bg-surface-deep border border-line hover:border-line-strong rounded-lg pl-10 pr-4 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-selection focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus transition-colors shadow-lg shadow-black/30"
                    />
                </div>
            </div>

            <div className="bg-surface-card border border-line-subtle rounded-xl overflow-hidden shadow-xl shadow-black/40">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-ink-secondary">
                        <thead className="text-xs uppercase bg-surface-elevated text-ink-secondary border-b border-line-subtle">
                            <tr>
                                <th className="px-6 py-4 font-semibold">User</th>
                                <th className="px-6 py-4 font-semibold">Role</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && users.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-12 text-center">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-selection mb-4"></div>
                                            <p className="text-ink-secondary">Searching users...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-12 text-center">
                                        <div className="flex flex-col items-center justify-center text-ink-muted">
                                            <UserCog className="w-12 h-12 mb-4 opacity-50" />
                                            <p className="text-lg font-medium text-ink-secondary">No users found</p>
                                            <p className="mt-1 text-sm">Try adjusting your search or filters.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                users.map(user => (
                                    <tr key={user.id} className="border-b border-line-subtle hover:bg-surface-hover transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                {getAvatarUrl(user) ? (
                                                    <img
                                                        src={getAvatarUrl(user)}
                                                        alt={user.username}
                                                        className="w-10 h-10 rounded-full object-cover border border-line"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-surface-elevated flex items-center justify-center border border-line">
                                                        <span className="text-ink-secondary font-medium text-sm">
                                                            {user.username.charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                )}
                                                <div>
                                                    <div className="font-medium text-ink-primary">{user.username}</div>
                                                    <div className="text-xs text-ink-muted">{user.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full border ${user.role === 'admin'
                                                ? 'bg-action-subtle text-action border-action/30'
                                                : 'bg-surface-elevated text-ink-secondary border-line'
                                                }`}>
                                                {user.role === 'admin' && <Shield className="w-3.5 h-3.5" />}
                                                {user.role.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full border ${user.status === 'banned'
                                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                                : 'bg-emerald-500/15 text-status-success border-emerald-500/25'
                                                }`}>
                                                {user.status === 'banned' ? (
                                                    <>
                                                        <Ban className="w-3.5 h-3.5" /> BANNED
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle className="w-3.5 h-3.5" /> ACTIVE
                                                    </>
                                                )}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2 relative">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleAction(user.id, 'role', user.role)}
                                                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${user.role === 'admin'
                                                        ? 'bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 border-amber-400/40'
                                                        : 'bg-action-subtle text-action hover:bg-action/25 border-action/30'
                                                        }`}
                                                >
                                                    {user.role === 'admin' ? 'Demote' : 'Promote'}
                                                </button>

                                                <button
                                                    onClick={() => handleAction(user.id, 'ban', user.status)}
                                                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${user.status === 'banned'
                                                        ? 'bg-emerald-500/15 text-status-success hover:bg-emerald-500/25 border-emerald-500/25'
                                                        : 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border-rose-500/20'
                                                        }`}
                                                >
                                                    {user.status === 'banned' ? 'Unban' : <><Ban className="w-3.5 h-3.5" /> Ban</>}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.title}
                message={confirmModal.message}
                variant={confirmModal.variant}
                isLoading={confirmModal.isLoading}
                onConfirm={confirmModal.onConfirm}
                onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
            />
        </div>
    );
};

export default UserManagementTab;
