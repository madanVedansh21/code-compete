export default function Navbar() {
  return (
    <nav className="fixed top-6 left-1/2 -translate-x-1/2 w-[95%] max-w-7xl z-50">
      <div className="px-8 py-3">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex items-center transition-opacity duration-300 group-hover/nav:opacity-100">
            <a href="/" className="flex items-center h-20">
              <img
                src="/logo.png"
                alt="CodeDuel Logo"
                className="h-30 w-auto object-contain"
              />
            </a>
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
            <button
              className="nav-link relative px-6 py-3 text-base font-medium text-white/90 transition-all duration-300 rounded-2xl overflow-hidden
                hover:backdrop-blur-2xl hover:bg-white/10 hover:border hover:border-white/20 hover:text-white hover:scale-110
                peer peer-hover:opacity-40 outline-2 outline-white"
            >
              Login
            </button>
            <button
              className="nav-link relative px-6 py-3 text-base font-medium text-white/90 transition-all duration-300 rounded-2xl overflow-hidden
                hover:backdrop-blur-2xl hover:bg-white/10 hover:border hover:border-white/20 hover:text-white hover:scale-110
                peer peer-hover:opacity-40 outline-2 outline-white"
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
