import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Compass, AlertCircle } from 'lucide-react';
import usePageTitle from '../hooks/usePageTitle';
import bgImage from '../assets/404_bg.jpg';

const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';

const NotFound = () => {
    const navigate = useNavigate();
    usePageTitle('Page Not Found');

    const title = "Page Not Found";
    const description = "We searched for this page in your backlog, but it's buried under 400 other games you promised to play. We'll probably never find it.";

    return (
        <div className="min-h-screen bg-surface-canvas flex flex-col relative overflow-hidden">
            {/* Background Image with Overlay */}
            <div
                className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: `url(${bgImage})`,
                    filter: 'brightness(0.2)'
                }}
            />

            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center z-10 relative">
                <div className="mb-8">
                    <AlertCircle className="w-32 h-32 text-selection opacity-90" strokeWidth={1.5} />
                </div>

                <h1 className="text-6xl md:text-8xl font-black text-ink-primary mb-4 tracking-tight">
                    404
                </h1>

                <h2 className="text-2xl md:text-3xl font-bold text-ink-secondary mb-6">
                    {title}
                </h2>

                <p className="text-ink-muted max-w-md text-lg mb-10">
                    {description}
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className={`flex items-center justify-center gap-2 px-8 py-4 bg-action hover:bg-action-hover active:bg-action-active text-action-ink font-bold rounded-xl hover:scale-105 transition-all shadow-lg shadow-black/50 cursor-pointer ${focusClasses}`}
                    >
                        <Home size={20} />
                        Return Home
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/explore')}
                        className={`flex items-center justify-center gap-2 px-8 py-4 bg-surface-elevated/85 hover:bg-surface-hover text-ink-primary font-bold rounded-xl border border-line hover:border-line-strong backdrop-blur-md transition-all cursor-pointer ${focusClasses}`}
                    >
                        <Compass size={20} />
                        Explore Games
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NotFound;