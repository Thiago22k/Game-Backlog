import { Download } from 'lucide-react';
import SteamIcon from '../../assets/steam-icon.svg?react';

/**
 * Invitación a vincular/importar Steam dentro del estado vacío de la pestaña de juegos
 * (solo perfil propio). Es solo presentación: el estado viene de useSteamLinkPrompt.
 */
const SteamEmptyPrompt = ({ prompt }) => {
  const mode = prompt?.emptyMode;
  if (!mode) return null;

  const isImport = mode === 'import';

  return (
    <div className="max-w-md mx-auto bg-surface-card border border-[#00adee]/30 rounded-lg p-5 mb-5">
      <div className="inline-flex p-3 bg-[#00adee]/15 rounded-lg mb-3">
        <SteamIcon className="w-6 h-6 fill-[#00adee]" />
      </div>

      <h3 className="text-ink-primary font-semibold mb-1">
        {isImport ? 'Steam linked! Fill your collection' : 'Already play on Steam?'}
      </h3>
      <p className="text-sm text-ink-secondary mb-4">
        {isImport
          ? 'Import your Steam library to add your games and playtime in one go.'
          : 'Link your account and import your library, playtime included, instead of adding games one by one.'}
      </p>

      {isImport ? (
        <button
          type="button"
          onClick={prompt.openImport}
          className="inline-flex items-center justify-center gap-2 bg-[#171a21] hover:bg-[#1f242e] text-ink-primary border border-[#00adee]/30 px-5 py-2 rounded-lg font-semibold text-sm transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <Download size={16} className="text-[#00adee]" />
          Import library
        </button>
      ) : (
        <button
          type="button"
          onClick={prompt.startLink}
          disabled={prompt.isWaiting}
          className="bg-[#171a21] hover:bg-[#1f242e] disabled:opacity-60 disabled:cursor-not-allowed text-ink-primary border border-[#00adee]/30 px-5 py-2 rounded-lg font-semibold text-sm transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          {prompt.isWaiting ? 'Waiting for Steam...' : 'Link Steam'}
        </button>
      )}
    </div>
  );
};

export default SteamEmptyPrompt;
