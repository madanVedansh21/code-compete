import Hero from "./components/Hero";
import Navbar from "./components/navbar";

function App() {
  return (
    <>
      <div className="min-h-screen bg-linear-to-b from-black to-[#0a3d1f]">
        <Navbar />
        <Hero />
      </div>
    </>
  );
}

export default App;
