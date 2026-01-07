import Aurora from "./AuroraHelper";

export default function Hero() {
  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Aurora Background */}
      <div className="absolute inset-0 z-0">
        <Aurora
          colorStops={["#000000", "#0a3d1f", "#1a5f3d"]}
          blend={0.6}
          amplitude={1.5}
          speed={0.8}
        />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 flex items-center justify-center h-full">
        <div className="text-center px-8">
          
        
          
        </div>
      </div>
    </div>
  );
}
