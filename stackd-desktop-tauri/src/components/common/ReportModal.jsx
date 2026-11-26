import React, { useState } from 'react';
import { X, Flag } from 'lucide-react';
import CustomSelect from './CustomSelect';

/**
 * Reusable Report Modal
 * 
 * @param {boolean} isOpen - Whether the modal is visible.
 * @param {string} title - Modal title (e.g., 'Report Collection').
 * @param {string} type - 'collection' | 'comment' | 'review' | 'reply'.
 * @param {Array} options - List of { value, label } for the report reason.
 * @param {function} onSubmit - Callback when the report is submitted (passes { reason, details }).
 * @param {function} onClose - Callback when the modal is closed.
 * @param {boolean} isSubmitting - Whether the submission is in progress.
 */
const ReportModal = ({
    isOpen,
    title,
    type = 'content',
    options = [],
    onSubmit,
    onClose,
    isSubmitting = false
}) => {
    const [reason, setReason] = useState('');
    const [details, setDetails] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!reason) return;
        onSubmit({ reason, details });
    };

    const handleClose = () => {
        setReason('');
        setDetails('');
        onClose();
    };

    return (
        <div
            onClick={() => !isSubmitting && handleClose()}
            className="fixed inset-0 z-[500] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="animate-in fade-in zoom-in relative w-full max-w-lg rounded-xl border border-line bg-surface-elevated p-6 shadow-2xl shadow-black/70 duration-200"
            >
                <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close"
                    className="absolute right-4 top-4 cursor-pointer rounded-lg p-1 text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={isSubmitting}
                >
                    <X size={20} />
                </button>

                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-rose-500/15 p-2">
                        <Flag size={20} className="text-rose-400" />
                    </div>
                    <h3 className="text-xl font-bold text-ink-primary">
                        {title || `Report ${type.charAt(0).toUpperCase() + type.slice(1)}`}
                    </h3>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-ink-secondary">
                            Reason
                        </label>
                        <CustomSelect
                            options={[{ value: '', label: 'Select a reason...' }, ...options]}
                            value={reason}
                            onChange={setReason}
                            containerClassName="w-full"
                            className="w-full border border-line bg-surface-card py-2.5"
                            disabled={isSubmitting}
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-ink-secondary">
                            Additional Details (Optional)
                        </label>
                        <textarea
                            value={details}
                            onChange={(e) => setDetails(e.target.value)}
                            placeholder="Provide any extra context..."
                            className="min-h-[120px] w-full resize-none rounded-lg border border-line bg-surface-card px-4 py-3 text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={isSubmitting}
                        />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="flex-1 cursor-pointer rounded-lg border border-line bg-surface-card px-4 py-3 font-semibold text-ink-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || !reason}
                            className="flex-[2] cursor-pointer rounded-lg bg-rose-500 px-4 py-3 font-semibold text-ink-primary shadow-lg shadow-rose-500/20 transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSubmitting ? 'Sending Report...' : 'Submit Report'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ReportModal;
