export default function Navbar() {
  return (
    <nav className="fixed top-6 left-1/2 -translate-x-1/2 w-[95%] max-w-7xl z-50">
      <div className="px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center transition-opacity duration-300 group-hover/nav:opacity-100">
            <div className="text-2xl font-bold text-white">
              <span className="text-green-500">Your</span>Logo
            </div>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-3 group/nav">
            <a
              href="#home"
              className="nav-link relative px-6 py-3 text-base font-medium text-white/90 transition-all duration-300 rounded-2xl overflow-hidden
                hover:backdrop-blur-2xl hover:bg-white/10 hover:border hover:border-white/20 hover:text-white hover:scale-110
                peer peer-hover:opacity-40"
            >
              Home
            </a>
            <a
              href="#features"
              className="nav-link relative px-6 py-3 text-base font-medium text-white/90 transition-all duration-300 rounded-2xl overflow-hidden
                hover:backdrop-blur-2xl hover:bg-white/10 hover:border hover:border-white/20 hover:text-white hover:scale-110
                peer peer-hover:opacity-40"
            >
              Features
            </a>
            <a
              href="#about"
              className="nav-link relative px-6 py-3 text-base font-medium text-white/90 transition-all duration-300 rounded-2xl overflow-hidden
                hover:backdrop-blur-2xl hover:bg-white/10 hover:border hover:border-white/20 hover:text-white hover:scale-110
                peer peer-hover:opacity-40"
            >
              About
            </a>
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center gap-4 transition-opacity duration-300 group-hover/nav:opacity-100">
            <button className="text-white/90 hover:text-white px-5 py-2 rounded-xl font-medium transition-all duration-300 hover:backdrop-blur-xl hover:bg-white/5">
              Login
            </button>
            <button className="bg-linear-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white px-6 py-2 rounded-xl font-medium transition-all duration-300 hover:scale-105 shadow-lg shadow-green-500/20">
              Sign Up
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
