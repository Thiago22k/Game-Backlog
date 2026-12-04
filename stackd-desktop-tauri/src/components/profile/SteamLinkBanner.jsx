import { X, Download } from 'lucide-react';
import SteamIcon from '../../assets/steam-icon.svg?react';

/**
 * Banner para recomendar vincular Steam en el perfil propio.
 * Es solo presentación: el estado viene de useSteamLinkPrompt (ver ProfileLayout).
 */
const SteamLinkBanner = ({ prompt }) => {
  const mode = prompt?.bannerMode;
  if (!mode) return null;

  const isImport = mode === 'import';
  const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';

  return (
    <div className="relative overflow-hidden rounded-2xl bg-surface-card p-5 pr-12 mb-6 shadow-md shadow-black/30 flex flex-col sm:flex-row sm:items-center gap-4">
      {/* Resplandor sutil de marca Steam */}
      <div
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background:
            'radial-gradient(45% 120% at 0% 50%, rgba(0, 173, 238, 0.10) 0%, transparent 75%)',
        }}
      />

      <div className="relative z-10 p-3 bg-surface-deep rounded-xl shrink-0 self-start sm:self-auto">
        <SteamIcon className="w-6 h-6 fill-[#00adee]" />
      </div>

      <div className="relative z-10 min-w-0 flex-1">
        <span className="inline-block mb-1 text-[10px] font-black uppercase tracking-widest text-[#00adee]">
          {isImport ? 'Steam Connected' : 'Steam Integration'}
        </span>

        {isImport ? (
          <>
            <h3 className="text-base sm:text-lg font-black tracking-tight text-ink-primary">
              Steam linked! Bring your games over
            </h3>
            <p className="mt-0.5 text-xs sm:text-sm text-ink-secondary leading-relaxed">
              Import your Steam library to add your games and playtime to your profile.
            </p>
          </>
        ) : (
          <>
            <h3 className="text-base sm:text-lg font-black tracking-tight text-ink-primary">
              Link your Steam account
            </h3>
            <p className="mt-0.5 text-xs sm:text-sm text-ink-secondary leading-relaxed">
              Import your library and playtime in a few clicks instead of adding games one by one.
            </p>
          </>
        )}
      </div>

      <div className="relative z-10 flex items-center shrink-0">
        {isImport ? (
          <button
            type="button"
            onClick={prompt.openImport}
            className={`inline-flex items-center justify-center gap-2 bg-[#171a21] hover:bg-[#1f242e] text-ink-primary ring-1 ring-[#00adee]/30 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${focusClasses}`}
          >
            <Download size={14} className="text-[#00adee]" />
            Import library
          </button>
        ) : (
          <button
            type="button"
            onClick={prompt.startLink}
            disabled={prompt.isWaiting}
            className={`inline-flex items-center justify-center gap-2 bg-[#171a21] hover:bg-[#1f242e] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 text-ink-primary ring-1 ring-[#00adee]/30 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${focusClasses}`}
          >
            <SteamIcon className="w-3.5 h-3.5 fill-[#00adee]" />
            {prompt.isWaiting ? 'Waiting for Steam...' : 'Link Steam'}
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={prompt.dismissBanner}
        aria-label="Dismiss"
        title={isImport ? 'Dismiss' : "Don't show again"}
        className={`absolute top-3 right-3 z-10 p-1.5 rounded-xl text-ink-muted hover:text-ink-primary hover:bg-surface-deep transition-colors cursor-pointer ${focusClasses}`}
      >
        <X size={15} />
      </button>
    </div>
  );
};

export default SteamLinkBanner;