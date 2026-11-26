import { formatReleaseDate } from '../../utils/formatters';

const GameStats = ({ game }) => {
  return (
    <div className="rounded-2xl bg-surface-card p-6">
      <h3 className="mb-4 text-lg font-semibold text-ink-primary">Información</h3>

      <div className="space-y-3">
        {/* Fecha de lanzamiento */}
        <div>
          <p className="text-sm font-medium text-ink-secondary">Lanzamiento</p>
          <p className="text-ink-primary">
            {game.first_release_date
              ? formatReleaseDate(game.first_release_date)
              : 'Fecha desconocida'}
          </p>
        </div>

        {/* Plataformas */}
        <div>
          <p className="text-sm font-medium text-ink-secondary">Plataformas</p>
          {game.platforms && game.platforms.length > 0 ? (
            <div className="mt-1 flex flex-wrap gap-2">
              {game.platforms.slice(0, 5).map((platform) => (
                <span
                  key={platform.id}
                  className="inline-block rounded bg-surface-elevated px-2 py-1 text-sm text-ink-secondary"
                >
                  {platform.name}
                </span>
              ))}
              {game.platforms.length > 5 && (
                <span className="self-center text-sm text-ink-muted">
                  +{game.platforms.length - 5} más
                </span>
              )}
            </div>
          ) : (
            <p className="text-sm text-ink-muted">No disponible</p>
          )}
        </div>

        {/* Géneros */}
        <div>
          <p className="text-sm font-medium text-ink-secondary">Géneros</p>
          {game.genres && game.genres.length > 0 ? (
            <div className="mt-1 flex flex-wrap gap-2">
              {game.genres.map((genre) => (
                <span
                  key={genre.id}
                  className="inline-block rounded bg-action-subtle px-2 py-1 text-sm font-medium text-action"
                >
                  {genre.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-muted">No disponible</p>
          )}
        </div>

        {/* Desarrollador */}
        <div>
          <p className="text-sm font-medium text-ink-secondary">Desarrollador</p>
          <p className="text-ink-primary">
            {game.involved_companies && game.involved_companies.length > 0
              ? game.involved_companies
                .filter((ic) => ic.developer)
                .map((ic) => ic.company.name)
                .join(', ') || 'Desconocido'
              : 'Desconocido'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default GameStats;