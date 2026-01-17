import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * GuestRoute - Wrapper component for routes that should ONLY be accessible by guests (unauthenticated users)
 *
 * Usage:
 * <Route path="/auth" element={<GuestRoute><AuthPage /></GuestRoute>} />
 */
export default function GuestRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-white text-xl">Loading...</div>
            </div>
        );
    }

    // If user is already logged in, redirect them to home
    if (user) {
        return <Navigate to="/home" replace />;
    }

    return children;
}
