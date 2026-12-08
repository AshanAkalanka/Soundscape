export const Visualizer = ({ isPlaying }) => {
  // Generate 40 bars for the visualizer
  const bars = Array.from({ length: 50 }).map((_, i) => {
    // We want a symmetric-ish spectrum, taller in the middle
    const position = i / 50; // 0 to 1
    const middleDistance = Math.abs(position - 0.5) * 2; // 0 at middle, 1 at edges
    const baseHeight = Math.max(15, 100 - middleDistance * 100); // 100% middle, 15% edges
    
    // Stable variation keeps each bar consistent across renders.
    const randomDuration = 0.4 + ((i * 37) % 60) / 100;
    const randomDelay = -((i * 17) % 200) / 100;
    const heightRandom = ((i * 29) % 41) - 20;
    
    return {
      id: i,
      height: `${Math.max(10, Math.min(100, baseHeight + heightRandom))}%`,
      animationDuration: `${randomDuration}s`,
      animationDelay: `${randomDelay}s`,
    };
  });

  return (
    <div className="absolute bottom-0 left-0 w-full h-[45vh] md:h-[35vh] pointer-events-none flex items-end justify-center gap-[2px] sm:gap-1 opacity-[0.15] px-4 sm:px-12 pb-32 z-0 mix-blend-overlay">
      {bars.map((bar) => (
        <div
          key={bar.id}
          className="w-full max-w-[12px] bg-white rounded-t-full origin-bottom"
          style={{
            height: bar.height,
            animation: isPlaying ? `bounce-bar ${bar.animationDuration} ease-in-out infinite alternate ${bar.animationDelay}` : 'none',
            transform: isPlaying ? undefined : 'scaleY(0.1)',
            transition: 'transform 0.5s ease-out',
          }}
        />
      ))}
    </div>
  );
};
