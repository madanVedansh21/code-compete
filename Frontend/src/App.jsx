import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage.jsx";

function App() {
  return (
    <Router>
      <Routes>
        {
          <Route path="/" element={<LandingPage />} />
          /*<Route path="/projects" element={<Projects />} />
        <Route path="/events" element={<Events />} />
        <Route path="/team" element={<Team />} />
        <Route path="/communities" element={<Communities />} />
         */
        }
      </Routes>
    </Router>
  );
}

export default App;
