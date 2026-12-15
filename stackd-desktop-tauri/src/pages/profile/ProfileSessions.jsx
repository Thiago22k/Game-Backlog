import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import axios from '../../api/axios';

const STATUS_META = {
    playing: {
        label: 'PLAYING',
        dot: 'bg-sky-400',
        text: 'text-sky-400',
        chipBg: 'bg-sky-400/15',
    },
    completed: {
        label: 'COMPLETED',
        dot: 'bg-emerald-400',
        text: 'text-emerald-400',
        chipBg: 'bg-emerald-400/15',
    },
    backlog: {
        label: 'BACKLOG',
        dot: 'bg-purple-400',
        text: 'text-purple-400',
        chipBg: 'bg-purple-400/15',
    },
    wishlist: {
        label: 'WISHLIST',
        dot: 'bg-cyan-400',
        text: 'text-cyan-400',
        chipBg: 'bg-cyan-400/15',
    },
    dropped: {
        label: 'DROPPED',
        dot: 'bg-rose-400',
        text: 'text-rose-400',
        chipBg: 'bg-rose-400/15',
    },
};

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function formatHours(minutes) {
    const hrs = minutes / 60;
    if (hrs === 0) return '0 h';
    if (hrs < 0.1) return `${minutes} m`;
    return `${Number.isInteger(hrs) ? hrs : hrs.toFixed(1)} h`;
}

function formatStatHours(minutes) {
    const hrs = minutes / 60;
    return Number.isInteger(hrs) ? String(hrs) : hrs.toFixed(1);
}

function getInitials(name = '') {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('') || 'GM';
}

const GameCover = ({ src, title }) => {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <div className="w-11 h-[58px] shrink-0 rounded-lg bg-surface-elevated border border-line flex items-center justify-center text-xs font-extrabold text-ink-primary shadow-md">
                {getInitials(title)}
            </div>
        );
    }

    return (
        <div className="w-11 h-[58px] shrink-0 rounded-lg overflow-hidden bg-surface-elevated shadow-md shadow-black/40">
            <img
                src={src}
                alt={title}
                loading="lazy"
                onError={() => setFailed(true)}
                className="w-full h-full object-cover block"
            />
        </div>
    );
};

const ProfileSessions = () => {
    const { username } = useParams();
    const today = useMemo(() => new Date(), []);

    const [viewDate, setViewDate] = useState(() => ({
        year: today.getFullYear(),
        month: today.getMonth() + 1, // 1..12
    }));
    const [selectedDay, setSelectedDay] = useState(() => today.getDate());
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    const timeZone = useMemo(
        () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        []
    );

    useEffect(() => {
        if (!username) return;
        let cancelled = false;
        setLoading(true);

        axios
            .get(`/games/user/${username}/sessions`, {
                params: {
                    year: viewDate.year,
                    month: viewDate.month,
                    tz: timeZone,
                },
            })
            .then((res) => {
                if (!cancelled) {
                    setSessions(res.data?.sessions || []);
                }
            })
            .catch((err) => {
                console.error('Error fetching play sessions:', err);
                if (!cancelled) setSessions([]);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [username, viewDate.year, viewDate.month, timeZone]);

    // Agrupar sesiones por día del mes (1..31) en la zona horaria local
    const { byDay, stats } = useMemo(() => {
        const grouped = {};
        let totalMinutes = 0;
        const minutesByGame = new Map();

        sessions.forEach((s) => {
            const d = new Date(s.started_at);
            const dayNum = d.getDate();
            if (!grouped[dayNum]) grouped[dayNum] = [];
            grouped[dayNum].push(s);

            totalMinutes += s.duration_minutes;
            const prev = minutesByGame.get(s.igdb_game_id) || {
                name: s.game_name,
                minutes: 0,
            };
            prev.minutes += s.duration_minutes;
            minutesByGame.set(s.igdb_game_id, prev);
        });

        let mostPlayed = '—';
        let maxMins = 0;
        minutesByGame.forEach((val) => {
            if (val.minutes > maxMins) {
                maxMins = val.minutes;
                mostPlayed = val.name;
            }
        });

        return {
            byDay: grouped,
            stats: {
                totalSessions: sessions.length,
                totalMinutes,
                activeDays: Object.keys(grouped).length,
                mostPlayed,
            },
        };
    }, [sessions]);

    // Construcción de las 42 celdas (Lunes a Domingo)
    const calendarCells = useMemo(() => {
        const firstOfMonth = new Date(viewDate.year, viewDate.month - 1, 1);
        const startOffset = (firstOfMonth.getDay() + 6) % 7; // Lunes = 0
        const daysInMonth = new Date(viewDate.year, viewDate.month, 0).getDate();
        const daysInPrevMonth = new Date(viewDate.year, viewDate.month - 1, 0).getDate();

        const cells = [];
        for (let i = 0; i < 42; i++) {
            const day = i - startOffset + 1;
            if (day < 1) {
                cells.push({ day: daysInPrevMonth + day, out: true });
            } else if (day > daysInMonth) {
                cells.push({ day: day - daysInMonth, out: true });
            } else {
                cells.push({ day, out: false });
            }
        }
        return cells;
    }, [viewDate.year, viewDate.month]);

    const handlePrevMonth = () => {
        setViewDate((prev) => {
            const month = prev.month === 1 ? 12 : prev.month - 1;
            const year = prev.month === 1 ? prev.year - 1 : prev.year;
            return { year, month };
        });
        setSelectedDay(1);
    };

    const handleNextMonth = () => {
        setViewDate((prev) => {
            const month = prev.month === 12 ? 1 : prev.month + 1;
            const year = prev.month === 12 ? prev.year + 1 : prev.year;
            return { year, month };
        });
        setSelectedDay(1);
    };

    const monthTitle = useMemo(() => {
        const label = new Date(viewDate.year, viewDate.month - 1, 1).toLocaleDateString(
            'es-ES',
            { month: 'long', year: 'numeric' }
        );
        return label.charAt(0).toUpperCase() + label.slice(1);
    }, [viewDate.year, viewDate.month]);

    const selectedDayLabel = useMemo(() => {
        const safeDay = Math.min(
            selectedDay,
            new Date(viewDate.year, viewDate.month, 0).getDate()
        );
        const d = new Date(viewDate.year, viewDate.month - 1, safeDay);
        const weekday = d.toLocaleDateString('es-ES', { weekday: 'long' });
        const shortMonth = d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
        return `${weekday.charAt(0).toUpperCase() + weekday.slice(1)}, ${safeDay} ${shortMonth}`;
    }, [viewDate.year, viewDate.month, selectedDay]);

    const selectedSessions = byDay[selectedDay] || [];
    const selectedTotalMinutes = selectedSessions.reduce(
        (acc, s) => acc + s.duration_minutes,
        0
    );

    return (
        <div className="space-y-5">
            {/* Tarjetas superiores de métricas */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Resumen del mes">
                <div className="bg-surface-elevated rounded-2xl p-5 shadow-md shadow-black/20">
                    <div className="text-[11px] font-extrabold tracking-[1.5px] uppercase text-selection">
                        Sessions
                    </div>
                    <div className="text-4xl font-extrabold text-ink-primary mt-1.5 tabular-nums">
                        {loading ? '—' : stats.totalSessions}
                    </div>
                </div>

                <div className="bg-surface-card rounded-2xl p-5">
                    <div className="text-[11px] font-extrabold tracking-[1.5px] uppercase text-ink-muted">
                        Hours played
                    </div>
                    <div className="text-4xl font-extrabold text-ink-primary mt-1.5 tabular-nums">
                        {loading ? '—' : formatStatHours(stats.totalMinutes)}
                    </div>
                </div>

                <div className="bg-surface-card rounded-2xl p-5">
                    <div className="text-[11px] font-extrabold tracking-[1.5px] uppercase text-ink-muted">
                        Active days
                    </div>
                    <div className="text-4xl font-extrabold text-ink-primary mt-1.5 tabular-nums">
                        {loading ? '—' : stats.activeDays}
                    </div>
                </div>

                <div className="bg-surface-card rounded-2xl p-5 min-w-0">
                    <div className="text-[11px] font-extrabold tracking-[1.5px] uppercase text-ink-muted">
                        Most played
                    </div>
                    <div
                        title={stats.mostPlayed}
                        className="text-xl font-extrabold text-ink-primary mt-3.5 truncate"
                    >
                        {loading ? '—' : stats.mostPlayed}
                    </div>
                </div>
            </section>

            {/* Calendario + Panel lateral */}
            <div className="flex flex-col xl:flex-row gap-5 items-start">
                <section className="w-full xl:flex-1 bg-surface-card rounded-2xl p-5 sm:p-6 space-y-4 min-w-0">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-ink-primary">{monthTitle}</h2>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handlePrevMonth}
                                aria-label="Mes anterior"
                                className="w-9 h-9 rounded-xl bg-surface-deep hover:bg-surface-hover flex items-center justify-center text-ink-secondary hover:text-ink-primary transition-colors cursor-pointer"
                            >
                                <ChevronLeft size={16} strokeWidth={2.5} />
                            </button>
                            <button
                                type="button"
                                onClick={handleNextMonth}
                                aria-label="Mes siguiente"
                                className="w-9 h-9 rounded-xl bg-surface-deep hover:bg-surface-hover flex items-center justify-center text-ink-secondary hover:text-ink-primary transition-colors cursor-pointer"
                            >
                                <ChevronRight size={16} strokeWidth={2.5} />
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto custom-scrollbar">
                        <div className="min-w-[560px]">
                            <div className="grid grid-cols-7 gap-2 mb-2 px-1 text-[11px] font-extrabold tracking-[1.5px] uppercase text-ink-muted">
                                {WEEKDAYS.map((d) => (
                                    <div key={d}>{d}</div>
                                ))}
                            </div>

                            <div className="grid grid-cols-7 gap-2">
                                {calendarCells.map((cell, idx) => {
                                    const list = cell.out ? [] : byDay[cell.day] || [];
                                    const isSelected = !cell.out && selectedDay === cell.day;
                                    const dayMins = list.reduce(
                                        (acc, s) => acc + s.duration_minutes,
                                        0
                                    );

                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            disabled={cell.out}
                                            tabIndex={cell.out ? -1 : 0}
                                            onClick={() => !cell.out && setSelectedDay(cell.day)}
                                            className={`min-h-[100px] p-2.5 rounded-xl text-left flex flex-col items-start gap-1.5 border transition-colors ${cell.out
                                                    ? 'bg-surface-deep/50 border-transparent opacity-40 cursor-default'
                                                    : isSelected
                                                        ? 'bg-surface-elevated border-selection cursor-pointer'
                                                        : 'bg-surface-canvas border-transparent hover:border-line-strong cursor-pointer'
                                                }`}
                                        >
                                            <div className="flex items-baseline justify-between w-full">
                                                <span className="text-sm font-bold text-ink-primary">
                                                    {cell.day}
                                                </span>
                                                {dayMins > 0 && (
                                                    <span className="text-[11px] font-bold text-ink-muted tabular-nums">
                                                        {formatHours(dayMins)}
                                                    </span>
                                                )}
                                            </div>

                                            {list.slice(0, 2).map((s) => {
                                                const meta =
                                                    STATUS_META[s.status] || STATUS_META.playing;
                                                return (
                                                    <span
                                                        key={s.id}
                                                        className={`flex items-center gap-1.5 w-full px-2 py-1 rounded-lg text-[11px] font-semibold text-ink-primary ${meta.chipBg}`}
                                                    >
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dot}`}
                                                        />
                                                        <span className="truncate">{s.game_name}</span>
                                                    </span>
                                                );
                                            })}

                                            {list.length > 2 && (
                                                <span className="text-[11px] font-bold text-ink-muted">
                                                    +{list.length - 2} more
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Leyenda de estados */}
                    <div className="flex flex-wrap gap-5 bg-surface-deep rounded-xl px-4 py-3.5 text-xs font-bold text-ink-primary">
                        {(['playing', 'completed', 'backlog', 'wishlist']).map((key) => (
                            <span key={key} className="flex items-center gap-2">
                                <i className={`w-2 h-2 rounded-full ${STATUS_META[key].dot}`} />
                                {key.charAt(0).toUpperCase() + key.slice(1)}
                            </span>
                        ))}
                    </div>
                </section>

                {/* Panel lateral: detalle del día seleccionado */}
                <aside className="w-full xl:w-[360px] shrink-0 bg-surface-card rounded-2xl p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <div className="text-[11px] font-extrabold tracking-[1.5px] uppercase text-selection">
                                Selected day
                            </div>
                            <h3 className="text-xl font-extrabold text-ink-primary mt-1">
                                {selectedDayLabel}
                            </h3>
                        </div>
                        <div className="px-3 py-1.5 rounded-full bg-surface-deep text-xs font-bold text-ink-secondary whitespace-nowrap tabular-nums">
                            {formatHours(selectedTotalMinutes)}
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        {selectedSessions.length === 0 ? (
                            <div className="bg-surface-deep rounded-xl py-7 px-4 text-center text-sm font-semibold text-ink-muted">
                                No sessions logged this day
                            </div>
                        ) : (
                            selectedSessions.map((s) => {
                                const meta = STATUS_META[s.status] || STATUS_META.playing;
                                return (
                                    <Link
                                        key={s.id}
                                        to={`/game/${s.game_slug}`}
                                        className="flex items-center gap-3.5 bg-surface-deep hover:bg-surface-hover rounded-xl p-3.5 transition-colors"
                                    >
                                        <GameCover src={s.cover_url} title={s.game_name} />
                                        <div className="min-w-0 flex-1">
                                            <b className="block text-[15px] font-bold text-ink-primary truncate">
                                                {s.game_name}
                                            </b>
                                            <div
                                                className={`flex items-center gap-2 mt-1.5 text-[11px] font-extrabold tracking-[1.2px] ${meta.text}`}
                                            >
                                                <span
                                                    className={`w-1.5 h-1.5 rounded-full ${meta.dot}`}
                                                />
                                                {meta.label}
                                            </div>
                                        </div>
                                        <div className="text-sm font-bold text-ink-secondary tabular-nums">
                                            {formatHours(s.duration_minutes)}
                                        </div>
                                    </Link>
                                );
                            })
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default ProfileSessions;