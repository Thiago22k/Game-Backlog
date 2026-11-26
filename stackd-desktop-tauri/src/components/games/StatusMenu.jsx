import { Check, Play, ShoppingCart, Trash2, HelpCircle, Archive } from 'lucide-react';

const StatusMenu = ({ currentStatus, onSelect, onClose }) => {
  const statuses = [
    {
      id: null,
      label: 'Not in Library',
      icon: HelpCircle,
      iconColor: 'bg-surface-card',
      activeBg: 'bg-surface-hover text-ink-primary',
      checkColor: 'text-ink-secondary',
    },
    {
      id: 'completed',
      label: 'Completed',
      icon: Check,
      iconColor: 'bg-emerald-600',
      activeBg: 'bg-emerald-500/20 text-emerald-300',
      checkColor: 'text-emerald-400',
    },
    {
      id: 'playing',
      label: 'Playing',
      icon: Play,
      iconColor: 'bg-blue-600',
      activeBg: 'bg-blue-500/20 text-blue-300',
      checkColor: 'text-blue-400',
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      icon: ShoppingCart,
      iconColor: 'bg-cyan-600',
      activeBg: 'bg-cyan-500/20 text-cyan-300',
      checkColor: 'text-cyan-400',
    },
    {
      id: 'backlog',
      label: 'Backlog',
      icon: Archive,
      iconColor: 'bg-purple-600',
      activeBg: 'bg-purple-500/20 text-purple-300',
      checkColor: 'text-purple-400',
    },
    {
      id: 'dropped',
      label: 'Dropped',
      icon: Trash2,
      iconColor: 'bg-red-600',
      activeBg: 'bg-red-500/20 text-red-300',
      checkColor: 'text-red-400',
    },
  ];

  return (
    <>
      {/* Overlay para cerrar al hacer click fuera */}
      <div
        className="pointer-events-auto fixed inset-0 z-40"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      />

      {/* Menu flotante sobre la tarjeta */}
      <div className="absolute left-0 top-0 z-50 mt-2 w-52 rounded-xl border border-line bg-surface-elevated p-1.5 shadow-2xl shadow-black/70 backdrop-blur-md">
        <div className="mb-1 border-b border-line-subtle px-2.5 py-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
            Estado
          </p>
        </div>

        <div className="space-y-0.5">
          {statuses.map((status) => {
            const Icon = status.icon;
            const isSelected = currentStatus === status.id;

            return (
              <button
                key={status.id || 'none'}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(status.id);
                  onClose();
                }}
                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${isSelected
                    ? `${status.activeBg} font-bold shadow-sm`
                    : 'text-ink-secondary hover:bg-surface-hover hover:text-ink-primary'
                  }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className={`shrink-0 rounded-md p-1.5 text-ink-primary shadow-sm ${status.iconColor}`}>
                    <Icon size={14} />
                  </div>
                  <span className="truncate">{status.label}</span>
                </div>

                {isSelected && (
                  <Check size={14} className={`ml-2 shrink-0 ${status.checkColor}`} />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default StatusMenu;