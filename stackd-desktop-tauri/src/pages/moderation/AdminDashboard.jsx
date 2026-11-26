import { useState, useEffect } from 'react';
import { Shield, Search, Filter, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import usePageTitle from '../../hooks/usePageTitle';
import axios from '../../api/axios';
import toast from 'react-hot-toast';
import ReportDetailModal from '../../components/moderation/ReportDetailModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import UserManagementTab from '../../components/moderation/UserManagementTab';

const AdminDashboard = () => {
    usePageTitle('Admin Dashboard');

    const [activeTab, setActiveTab] = useState('reports'); // 'reports' or 'users'

    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, review, comment, profile, collection
    const [searchTerm, setSearchTerm] = useState('');

    // Modal State
    const [selectedReport, setSelectedReport] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Confirm Modal State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { },
        variant: 'default',
        isLoading: false
    });

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/moderation/reports');
            setReports(res.data);
        } catch (error) {
            toast.error('Failed to load pending reports');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id, type, status) => {
        try {
            await axios.patch(`/moderation/reports/${type}/${id}/status`, { status });
            toast.success('Report status updated');
            fetchReports();
        } catch (error) {
            console.error('Error updating status:', error);
            toast.error('Failed to update report status');
        }
    };

    const handleTakeAction = (action, reportData) => {
        let title = 'Confirm Action';
        let message = `Are you sure you want to execute: ${action}? This cannot be undone.`;
        let variant = 'danger';

        if (action.includes('delete')) {
            title = 'Delete Content';
            message = 'Are you sure you want to delete this content? This action cannot be undone and will permanently remove the content from the platform.';
        } else if (action === 'ban_user') {
            title = 'Ban User';
            message = 'Are you sure you want to ban this user? They will lose access to their account and all their content will be hidden.';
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
                    await axios.post(`/moderation/reports/${reportData.id}/action`, {
                        action,
                        reportData
                    });
                    toast.success(`Action '${action}' executed successfully.`);
                    setIsModalOpen(false);
                    fetchReports();
                } catch (error) {
                    console.error('Error taking action:', error);
                    toast.error(error.response?.data?.error || 'Failed to execute action');
                } finally {
                    setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }));
                }
            }
        });
    };

    const filteredReports = reports.filter(r => {
        const matchFilter = filter === 'all' || r.type === filter;
        const matchSearch = r.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.reporter_username?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchFilter && matchSearch;
    });

    const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';

    return (
        <div className="min-h-screen bg-surface-canvas flex flex-col">
            <Navbar />

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-ink-primary flex items-center gap-3">
                        <Shield className="text-selection w-8 h-8" />
                        Moderation Dashboard
                    </h1>
                    <p className="text-ink-secondary mt-2">Manage user reports and community guidelines</p>
                </div>

                <div className="flex overflow-x-auto scrollbar-hide border-b border-line-subtle mb-8 -mx-4 px-4 sm:mx-0 sm:px-0">
                    <button
                        type="button"
                        onClick={() => setActiveTab('reports')}
                        className={`whitespace-nowrap flex-shrink-0 px-6 py-3 font-medium text-sm transition-colors border-b-2 cursor-pointer ${focusClasses} ${activeTab === 'reports'
                            ? 'border-selection text-selection'
                            : 'border-transparent text-ink-secondary hover:text-ink-primary hover:border-line-strong'
                            }`}
                    >
                        Pending Reports
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('users')}
                        className={`whitespace-nowrap flex-shrink-0 px-6 py-3 font-medium text-sm transition-colors border-b-2 cursor-pointer ${focusClasses} ${activeTab === 'users'
                            ? 'border-selection text-selection'
                            : 'border-transparent text-ink-secondary hover:text-ink-primary hover:border-line-strong'
                            }`}
                    >
                        User Management
                    </button>
                </div>

                {activeTab === 'reports' && (
                    <>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                            <div className="flex overflow-x-auto scrollbar-hide bg-surface-card p-1 rounded-lg border border-line-subtle w-full -mx-4 px-4 sm:mx-0 sm:px-0 sm:w-auto">
                                {['all', 'review', 'comment', 'profile', 'collection', 'collection_comment'].map(f => (
                                    <button
                                        key={f}
                                        type="button"
                                        onClick={() => setFilter(f)}
                                        className={`whitespace-nowrap flex-shrink-0 px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${focusClasses} ${filter === f
                                            ? 'bg-selection text-selection-ink shadow'
                                            : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-hover'
                                            }`}
                                    >
                                        {f.charAt(0).toUpperCase() + f.slice(1)} ({reports.filter(r => f === 'all' || r.type === f).length})
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="bg-surface-card border border-line-subtle rounded-xl overflow-hidden shadow-xl shadow-black/40">
                            <div className="p-4 border-b border-line-subtle flex items-center bg-surface-elevated">
                                <div className="relative flex-1 max-w-md">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted w-4 h-4" />
                                    <input
                                        type="text"
                                        placeholder="Search by reason or reporter..."
                                        value={searchTerm}
                                        onChange={e => setSearchTerm(e.target.value)}
                                        className={`w-full bg-surface-deep border border-line hover:border-line-strong rounded-lg pl-10 pr-4 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-selection transition-colors ${focusClasses}`}
                                    />
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm text-ink-secondary">
                                    <thead className="text-xs uppercase bg-surface-elevated text-ink-secondary border-b border-line-subtle">
                                        <tr>
                                            <th className="px-6 py-4 font-semibold">Type</th>
                                            <th className="px-6 py-4 font-semibold">Reported Entity</th>
                                            <th className="px-6 py-4 font-semibold">Reporter</th>
                                            <th className="px-6 py-4 font-semibold">Reason</th>
                                            <th className="px-6 py-4 font-semibold text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan="5" className="px-6 py-12 text-center">
                                                    <div className="flex flex-col items-center justify-center">
                                                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-selection mb-4"></div>
                                                        <p className="text-ink-secondary">Loading reports...</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : filteredReports.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="px-6 py-12 text-center">
                                                    <div className="flex flex-col items-center justify-center text-ink-muted">
                                                        <CheckCircle className="w-12 h-12 mb-4 opacity-50" />
                                                        <p className="text-lg font-medium text-ink-secondary">All caught up!</p>
                                                        <p className="mt-1">No pending reports found for this filter.</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredReports.map(report => (
                                                <tr key={`${report.type}-${report.id}`} className="border-b border-line-subtle hover:bg-surface-hover transition-colors group cursor-pointer" onClick={() => { setSelectedReport(report); setIsModalOpen(true); }}>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${report.type === 'review' ? 'bg-status-info/15 text-status-info border-status-info/30' :
                                                            report.type === 'comment' ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25' :
                                                                report.type === 'collection_comment' ? 'bg-teal-500/15 text-teal-400 border-teal-500/25' :
                                                                    report.type === 'profile' ? 'bg-purple-500/15 text-purple-400 border-purple-500/25' :
                                                                        'bg-emerald-500/15 text-status-success border-emerald-500/25'
                                                            }`}>
                                                            {report.type.toUpperCase()}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 font-medium text-ink-primary">
                                                        {report.type === 'review' && (
                                                            <div className="flex flex-col">
                                                                <span>Review by {report.reported_username}</span>
                                                                <span className="text-xs text-ink-muted font-normal truncate max-w-[200px]" title={report.review_content}>
                                                                    "{report.review_content}"
                                                                </span>
                                                            </div>
                                                        )}
                                                        {report.type === 'comment' && (
                                                            <div className="flex flex-col">
                                                                <span>Reply by {report.reported_username}</span>
                                                                <span className="text-xs text-ink-muted font-normal truncate max-w-[200px]" title={report.comment_content}>
                                                                    "{report.comment_content}"
                                                                </span>
                                                            </div>
                                                        )}
                                                        {report.type === 'profile' && <span>User: {report.reported_username}</span>}
                                                        {report.type === 'collection' && (
                                                            <div className="flex flex-col">
                                                                <span className="truncate max-w-[200px]" title={report.collection_title}>{report.collection_title}</span>
                                                                <span className="text-xs text-ink-muted font-normal">by {report.reported_username}</span>
                                                            </div>
                                                        )}
                                                        {report.type === 'collection_comment' && (
                                                            <div className="flex flex-col">
                                                                <span>Reply in {report.collection_title}</span>
                                                                <span className="text-xs text-ink-muted font-normal truncate max-w-[200px]" title={report.comment_content}>
                                                                    "{report.comment_content}"
                                                                </span>
                                                                <span className="text-xs text-ink-muted font-normal">by {report.reported_username}</span>
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="text-ink-secondary">{report.reporter_username}</span>
                                                        <div className="text-xs text-ink-muted mt-1">
                                                            {new Date(report.created_at).toLocaleDateString()}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex flex-col">
                                                            <span className="font-medium text-rose-400">{report.reason}</span>
                                                            {report.details && (
                                                                <span className="text-xs text-ink-secondary mt-1 line-clamp-2" title={report.details}>
                                                                    {report.details}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUpdateStatus(report.id, report.type, 'resolved')}
                                                                className={`p-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-status-success rounded-lg transition-colors cursor-pointer ${focusClasses}`}
                                                                title="Mark as Resolved"
                                                                aria-label="Mark as Resolved"
                                                            >
                                                                <CheckCircle className="w-5 h-5" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUpdateStatus(report.id, report.type, 'dismissed')}
                                                                className={`p-1.5 bg-surface-elevated hover:bg-surface-hover text-ink-secondary hover:text-ink-primary rounded-lg transition-colors cursor-pointer ${focusClasses}`}
                                                                title="Dismiss Report"
                                                                aria-label="Dismiss Report"
                                                            >
                                                                <XCircle className="w-5 h-5" />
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
                    </>
                )}

                {activeTab === 'users' && (
                    <UserManagementTab />
                )}
            </main>

            <ReportDetailModal
                isOpen={isModalOpen}
                report={selectedReport}
                onClose={() => { setIsModalOpen(false); setSelectedReport(null); }}
                onUpdateStatus={(id, type, status) => {
                    handleUpdateStatus(id, type, status);
                    setIsModalOpen(false);
                }}
                onTakeAction={(action, reportData) => {
                    handleTakeAction(action, reportData);
                }}
            />

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.title}
                message={confirmModal.message}
                variant={confirmModal.variant}
                isLoading={confirmModal.isLoading}
                onConfirm={confirmModal.onConfirm}
                onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
            />

            <Footer />
        </div>
    );
};

export default AdminDashboard;
