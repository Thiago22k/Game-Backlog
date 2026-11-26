import { X, AlertTriangle } from 'lucide-react';

/**
 * Reusable confirmation modal.
 * 
 * @param {boolean} isOpen - Whether the modal is visible.
 * @param {string} title - Modal title.
 * @param {string} message - Modal message/body.
 * @param {string} confirmLabel - Text for the confirm button.
 * @param {string} cancelLabel - Text for the cancel button.
 * @param {function} onConfirm - Callback when confirmed.
 * @param {function} onCancel - Callback when cancelled or closed.
 * @param {string} variant - 'default' or 'danger'. Default uses yellow, danger uses red.
 * @param {boolean} isLoading - Whether the confirm action is in progress.
 */
const ConfirmModal = ({
    isOpen,
    title,
    message,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    onConfirm,
    onCancel,
    variant = 'default',
    isLoading = false
}) => {
    if (!isOpen) return null;

    const isDanger = variant === 'danger';

    return (
        <div
            onClick={() => !isLoading && onCancel()}
            className="fixed inset-0 z-[500] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="animate-in fade-in zoom-in relative w-full max-w-md scale-110 rounded-xl border border-line bg-surface-elevated p-6 shadow-2xl shadow-black/70 duration-200"
            >
                <button
                    type="button"
                    onClick={onCancel}
                    aria-label="Close"
                    className="absolute right-4 top-4 cursor-pointer rounded-lg p-1 text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={isLoading}
                >
                    <X size={20} />
                </button>

                <div className="mb-4 flex items-center gap-3">
                    <div
                        className={`rounded-lg p-2 ${isDanger ? 'bg-rose-500/20' : 'bg-selection-bg'
                            }`}
                    >
                        <AlertTriangle
                            className={isDanger ? 'text-rose-400' : 'text-selection'}
                            size={24}
                        />
                    </div>
                    <h3 className="text-xl font-bold text-ink-primary">{title}</h3>
                </div>

                <p className="mb-8 leading-relaxed text-ink-secondary">{message}</p>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isLoading}
                        className="flex-1 cursor-pointer rounded-lg bg-surface-card px-4 py-2.5 font-semibold text-ink-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isLoading}
                        className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-70 ${isDanger
                                ? 'bg-rose-500 text-ink-primary hover:bg-rose-600'
                                : 'bg-action text-action-ink hover:bg-action-hover active:bg-action-active'
                            }`}
                    >
                        {isLoading ? (
                            <>
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                Processing...
                            </>
                        ) : (
                            confirmLabel
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
