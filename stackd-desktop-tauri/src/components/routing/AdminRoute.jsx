import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert } from 'lucide-react';
import Navbar from '../layout/Navbar';
import Footer from '../layout/Footer';

const AdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen bg-surface-canvas flex flex-col">
                <Navbar />
                <div className="flex-1 flex justify-center items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-selection"></div>
                </div>
                <Footer />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    }

    if (user.role !== 'admin') {
        return (
            <div className="min-h-screen bg-surface-canvas flex flex-col">
                <Navbar />
                <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center py-12">
                    <div className="bg-surface-card border border-line-subtle rounded-2xl p-8 max-w-md w-full text-center shadow-xl shadow-black/40">
                        <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <ShieldAlert className="w-8 h-8 text-rose-400" />
                        </div>
                        <h2 className="text-2xl font-bold text-ink-primary mb-2">Access Denied</h2>
                        <p className="text-ink-secondary mb-6 leading-relaxed">
                            You must be an administrator to view this page. If you believe this is a mistake, please contact support.
                        </p>
                        <button
                            type="button"
                            onClick={() => window.location.href = '/'}
                            className="w-full py-3 bg-surface-elevated hover:bg-surface-hover text-ink-primary rounded-lg font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                        >
                            Return Home
                        </button>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return children;
};

export default AdminRoute;
