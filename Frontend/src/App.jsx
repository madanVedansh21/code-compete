import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import AuthCallback from "./pages/AuthCallback.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import FriendsPage from "./pages/FriendsPage.jsx";
import UserProfile from "./pages/UserProfile.jsx";
import LeaderBoard from "./pages/LeaderBoard.jsx";
import HistoryPage from "./pages/HistoryPage.jsx";
import CodingArena from "./components/duel-related/CodingArena.jsx";
import MatchEnded from "./components/duel-related/MatchEnded.jsx";
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/friends"
          element={
            <ProtectedRoute>
              <FriendsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/:fullName"
          element={
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/leaderboard"
          element={
            <ProtectedRoute>
              <LeaderBoard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <HistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/coding-arena"
          element={
            <ProtectedRoute>
              <CodingArena />
            </ProtectedRoute>
          }
        />
        <Route
          path="/match-ended"
          element={
            <ProtectedRoute>
              <MatchEnded />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/oauth-success" element={<AuthCallback />} />
      </Routes>
    </Router>
  );
}

export default App;
