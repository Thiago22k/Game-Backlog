import { X, ShieldAlert, CheckCircle, XCircle, Trash2, Ban, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const ReportDetailModal = ({ report, isOpen, onClose, onUpdateStatus, onTakeAction }) => {
    if (!isOpen || !report) return null;

    const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';
    const linkActionClasses = `text-action hover:text-action-hover hover:underline rounded-sm transition-colors ${focusClasses}`;
    const externalLinkClasses = `flex items-center text-xs text-ink-secondary hover:text-ink-primary rounded-sm transition-colors ${focusClasses}`;
    const destructiveButtonClasses = `flex items-center gap-2 px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg transition-colors font-medium text-sm cursor-pointer ${focusClasses}`;

    const renderReportDetails = () => {
        switch (report.type) {
            case 'review':
                return (
                    <div className="bg-surface-card p-4 rounded-xl border border-line-subtle mb-6">
                        <h4 className="text-sm font-semibold text-ink-secondary uppercase tracking-wider mb-3">Review Details</h4>
                        <div className="flex flex-col space-y-3 font-medium text-ink-primary">
                            <div className="flex items-center justify-between">
                                <div>
                                    <span className="text-ink-muted text-sm">Target: </span>
                                    Review by <Link to={`/profile/${report.reported_username}`} className={linkActionClasses} onClick={onClose}>{report.reported_username}</Link>
                                </div>
                                <Link
                                    to={report.game_slug ? `/game/${report.game_slug}` : `/profile/${report.reported_username}`}
                                    className={externalLinkClasses}
                                    onClick={onClose}
                                >
                                    View Review <ExternalLink size={12} className="ml-1" />
                                </Link>
                            </div>
                            <div>
                                <span className="text-ink-muted text-sm">Review Content: </span>
                                <div className="p-3 bg-surface-deep border border-line rounded-lg text-ink-secondary font-normal italic mt-1 leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto custom-scrollbar">
                                    "{report.review_content}"
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'comment':
                return (
                    <div className="bg-surface-card p-4 rounded-xl border border-line-subtle mb-6">
                        <h4 className="text-sm font-semibold text-ink-secondary uppercase tracking-wider mb-3">Comment / Reply Details</h4>
                        <div className="flex flex-col space-y-3 font-medium text-ink-primary">
                            <div className="flex items-center justify-between">
                                <div>
                                    <span className="text-ink-muted text-sm">Target: </span>
                                    Reply by <Link to={`/profile/${report.reported_username}`} className={linkActionClasses} onClick={onClose}>{report.reported_username}</Link>
                                </div>
                                <Link
                                    to={report.game_slug ? `/game/${report.game_slug}` : `/profile/${report.reported_username}`}
                                    className={externalLinkClasses}
                                    onClick={onClose}
                                >
                                    View Review <ExternalLink size={12} className="ml-1" />
                                </Link>
                            </div>
                            <div>
                                <span className="text-ink-muted text-sm">Comment Content: </span>
                                <div className="p-3 bg-surface-deep border border-line rounded-lg text-ink-secondary font-normal italic mt-1 leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto custom-scrollbar">
                                    "{report.comment_content}"
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'collection_comment':
                return (
                    <div className="bg-surface-card p-4 rounded-xl border border-line-subtle mb-6 font-medium text-ink-primary">
                        <h4 className="text-sm font-semibold text-ink-secondary uppercase tracking-wider mb-3">Collection Comment Details</h4>
                        <div className="flex flex-col space-y-3">
                            <div className="flex items-center justify-between">
                                <div>
                                    <span className="text-ink-muted text-sm">Collection: </span>
                                    <span className="text-ink-secondary">{report.collection_title}</span>
                                </div>
                                <Link
                                    to={`/collections/${report.collection_id}`}
                                    className={externalLinkClasses}
                                    onClick={onClose}
                                >
                                    View Collection <ExternalLink size={12} className="ml-1" />
                                </Link>
                            </div>
                            <div>
                                <span className="text-ink-muted text-sm">Author: </span>
                                <Link to={`/profile/${report.reported_username}`} className={linkActionClasses} onClick={onClose}>{report.reported_username}</Link>
                            </div>
                            <div>
                                <span className="text-ink-muted text-sm">Comment: </span>
                                <div className="p-3 bg-surface-deep border border-line rounded-lg text-ink-secondary font-normal italic mt-1 leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto custom-scrollbar">
                                    "{report.comment_content}"
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'profile':
                return (
                    <div className="bg-surface-card p-4 rounded-xl border border-line-subtle mb-6 font-medium text-ink-primary">
                        <h4 className="text-sm font-semibold text-ink-secondary uppercase tracking-wider mb-3">Profile Details</h4>
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-ink-muted text-sm">User: </span>
                                <Link to={`/profile/${report.reported_username}`} className={linkActionClasses} onClick={onClose}>
                                    @{report.reported_username}
                                </Link>
                            </div>
                            <Link
                                to={`/profile/${report.reported_username}`}
                                className={externalLinkClasses}
                                onClick={onClose}
                            >
                                View Profile <ExternalLink size={12} className="ml-1" />
                            </Link>
                        </div>
                    </div>
                );
            case 'collection':
                return (
                    <div className="bg-surface-card p-4 rounded-xl border border-line-subtle mb-6 font-medium text-ink-primary flex flex-col space-y-3">
                        <h4 className="text-sm font-semibold text-ink-secondary uppercase tracking-wider mb-1">Collection Details</h4>
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-ink-muted text-sm">Title: </span>
                                <Link to={`/collections/${report.collection_id}`} className={linkActionClasses} onClick={onClose}>
                                    {report.collection_title}
                                </Link>
                            </div>
                            <Link
                                to={`/collections/${report.collection_id}`}
                                className={externalLinkClasses}
                                onClick={onClose}
                            >
                                View Collection <ExternalLink size={12} className="ml-1" />
                            </Link>
                        </div>
                        <div>
                            <span className="text-ink-muted text-sm">Creator: </span>
                            <Link to={`/profile/${report.reported_username}`} className={linkActionClasses} onClick={onClose}>
                                @{report.reported_username}
                            </Link>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <div className="bg-surface-elevated border border-line rounded-2xl p-6 md:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar shadow-2xl shadow-black/70 relative">
                <button
                    onClick={onClose}
                    aria-label="Close modal"
                    className={`absolute top-4 right-4 text-ink-secondary hover:text-ink-primary hover:bg-surface-hover transition-colors bg-surface-card p-1 rounded-full border border-line cursor-pointer ${focusClasses}`}
                >
                    <X size={24} />
                </button>

                <div className="flex items-center gap-3 mb-6">
                    <ShieldAlert className={`w-8 h-8 
                        ${report.type === 'review' ? 'text-status-info' :
                            report.type === 'comment' ? 'text-cyan-400' :
                                report.type === 'collection_comment' ? 'text-teal-400' :
                                    report.type === 'profile' ? 'text-purple-400' : 'text-status-success'}`
                    } />
                    <div>
                        <h2 className="text-2xl font-bold text-ink-primary capitalize">{report.type} Report</h2>
                        <p className="text-sm text-ink-secondary">ID: {report.id} • Submitted {new Date(report.created_at).toLocaleDateString()}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="bg-surface-card p-4 rounded-xl border border-line-subtle">
                        <h4 className="text-sm font-semibold text-ink-muted uppercase tracking-wider mb-2">Reporter</h4>
                        <p className="text-ink-primary font-medium">@{report.reporter_username}</p>
                    </div>
                    <div className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20">
                        <h4 className="text-sm font-semibold text-rose-400/80 uppercase tracking-wider mb-2">Reason</h4>
                        <p className="text-rose-400 font-medium">{report.reason}</p>
                    </div>
                </div>

                {report.details && (
                    <div className="bg-surface-card p-4 rounded-xl border border-line-subtle mb-6">
                        <h4 className="text-sm font-semibold text-ink-muted uppercase tracking-wider mb-2">Additional Details</h4>
                        <p className="text-ink-secondary leading-relaxed">{report.details}</p>
                    </div>
                )}

                {renderReportDetails()}

                <div className="border-t border-line-subtle pt-6 flex flex-col gap-4">
                    <h4 className="text-sm font-semibold text-ink-secondary uppercase tracking-wider">Moderation Actions</h4>

                    {/* Status Updates */}
                    <div className="flex flex-wrap gap-3 mb-2">
                        <button
                            onClick={() => onUpdateStatus(report.id, report.type, 'resolved')}
                            className={`flex items-center gap-2 px-4 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-status-success border border-emerald-500/25 rounded-lg transition-colors font-medium text-sm cursor-pointer ${focusClasses}`}
                        >
                            <CheckCircle size={18} />
                            Mark as Resolved
                        </button>
                        <button
                            onClick={() => onUpdateStatus(report.id, report.type, 'dismissed')}
                            className={`flex items-center gap-2 px-4 py-2 bg-surface-card hover:bg-surface-hover text-ink-secondary hover:text-ink-primary border border-line rounded-lg transition-colors font-medium text-sm cursor-pointer ${focusClasses}`}
                        >
                            <XCircle size={18} />
                            Dismiss Report
                        </button>
                    </div>

                    {/* Enforcement Actions */}
                    <div className="flex flex-wrap gap-3">
                        {report.type === 'review' && (
                            <button
                                onClick={() => onTakeAction('delete_review', report)}
                                className={destructiveButtonClasses}
                            >
                                <Trash2 size={18} />
                                Delete Review
                            </button>
                        )}
                        {report.type === 'comment' && (
                            <button
                                onClick={() => onTakeAction('delete_comment', report)}
                                className={destructiveButtonClasses}
                            >
                                <Trash2 size={18} />
                                Delete Comment
                            </button>
                        )}
                        {report.type === 'collection_comment' && (
                            <button
                                onClick={() => onTakeAction('delete_collection_comment', report)}
                                className={destructiveButtonClasses}
                            >
                                <Trash2 size={18} />
                                Delete Comment
                            </button>
                        )}
                        {report.type === 'collection' && (
                            <button
                                onClick={() => onTakeAction('delete_collection', report)}
                                className={destructiveButtonClasses}
                            >
                                <Trash2 size={18} />
                                Delete Collection
                            </button>
                        )}
                        <button
                            onClick={() => onTakeAction('ban_user', report)}
                            className={`flex items-center gap-2 px-4 py-2 bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 rounded-lg transition-colors font-medium text-sm cursor-pointer ${focusClasses}`}
                        >
                            <Ban size={18} />
                            Ban User
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportDetailModal;