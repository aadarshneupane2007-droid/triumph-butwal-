"use client";

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import { 
  Compass, 
  Cpu, 
  Zap, 
  ShieldCheck, 
  ArrowRight, 
  ChevronDown, 
  RotateCcw, 
  Info,
  Maximize2
} from 'lucide-react';
import Navbar from './components/Navbar';

export default function Home() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);

  // State for image preloading
  const [loaded, setLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('engine');
  const [hoveredDot, setHoveredDot] = useState(null);

  const totalFrames = 297;

  // Preloading image sequence
  useEffect(() => {
    let loadedCount = 0;
    const imgArray = [];

    const preloadImages = () => {
      for (let i = 1; i <= totalFrames; i++) {
        const img = new Image();
        img.src = `/api/frames/${i}`;
        
        img.onload = () => {
          loadedCount++;
          setLoadProgress(Math.round((loadedCount / totalFrames) * 100));
          if (loadedCount === totalFrames) {
            setTimeout(() => {
              setLoaded(true);
            }, 800);
          }
        };

        img.onerror = () => {
          // Fallback to avoid getting stuck
          loadedCount++;
          setLoadProgress(Math.round((loadedCount / totalFrames) * 100));
          if (loadedCount === totalFrames) {
            setTimeout(() => {
              setLoaded(true);
            }, 800);
          }
        };

        imgArray.push(img);
      }
      imagesRef.current = imgArray;
    };

    preloadImages();
  }, []);

  // Framer motion scroll binding
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Spring physics for smooth scroll interpolation (120 FPS target)
  const smoothScrollProgress = useSpring(scrollYProgress, {
    damping: 30,
    stiffness: 70,
    restDelta: 0.0001
  });

  // Map scroll progress to image sequence indices
  const frameIndex = useTransform(smoothScrollProgress, [0, 1], [1, totalFrames]);

  // Handle canvas drawing on frameIndex changes
  useEffect(() => {
    if (!loaded || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const drawImageProp = (img) => {
      const imgWidth = img.width;
      const imgHeight = img.height;
      
      if (!imgWidth || !imgHeight) return;

      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const imgRatio = imgWidth / imgHeight;
      const canvasRatio = canvasWidth / canvasHeight;

      let dWidth, dHeight, dx, dy;

      // Fit image into canvas container
      if (canvasRatio > imgRatio) {
        dHeight = canvasHeight * 0.72; // Leave margin at top/bottom for text overlays
        dWidth = dHeight * imgRatio;
      } else {
        dWidth = canvasWidth * 0.88;
        dHeight = dWidth / imgRatio;
      }

      dx = (canvasWidth - dWidth) / 2;
      dy = (canvasHeight - dHeight) / 2.2; // Offset upward to keep text space at bottom

      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.drawImage(img, dx, dy, dWidth, dHeight);
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      const currentIdx = Math.min(Math.max(Math.round(frameIndex.get()), 1), totalFrames);
      const img = imagesRef.current[currentIdx - 1];
      if (img) drawImageProp(img);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    // High performance frame rendering subscriber (bypasses React loop for 120fps)
    const unsubscribe = frameIndex.on("change", (latest) => {
      const idx = Math.min(Math.max(Math.round(latest), 1), totalFrames);
      const img = imagesRef.current[idx - 1];
      if (img && ctx) {
        drawImageProp(img);
      }
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      unsubscribe();
    };
  }, [loaded]);

  // Section opacity and Y offsets computed from scroll progress
  // Zone 1: Hero (0% to 15%)
  const heroOpacity = useTransform(scrollYProgress, [0, 0.1, 0.15], [1, 1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.15], [0, -60]);

  // Zone 2: Engineering Reveal (15% to 40%)
  const engOpacity = useTransform(scrollYProgress, [0.15, 0.2, 0.35, 0.4], [0, 1, 1, 0]);
  const engY = useTransform(scrollYProgress, [0.15, 0.2, 0.35, 0.4], [50, 0, 0, -50]);

  // Zone 3: Engine Specs (40% to 65%)
  const engineOpacity = useTransform(scrollYProgress, [0.4, 0.45, 0.6, 0.65], [0, 1, 1, 0]);
  const engineY = useTransform(scrollYProgress, [0.4, 0.45, 0.6, 0.65], [50, 0, 0, -50]);

  // Zone 4: Chassis & Tech (65% to 85%)
  const chassisOpacity = useTransform(scrollYProgress, [0.65, 0.7, 0.8, 0.85], [0, 1, 1, 0]);
  const chassisY = useTransform(scrollYProgress, [0.65, 0.7, 0.8, 0.85], [50, 0, 0, -50]);

  // Zone 5: Final Reassembly (85% to 100%)
  const finalOpacity = useTransform(scrollYProgress, [0.85, 0.9, 1.0], [0, 1, 1]);
  const finalY = useTransform(scrollYProgress, [0.85, 0.9], [50, 0]);

  // Technical dots metadata for engine and chassis
  const engineDots = [
    { id: 'engine-block', name: '398cc TR Engine', text: 'Liquid-cooled, DOHC single-cylinder engine producing 40PS power.', x: '52%', y: '48%' },
    { id: 'radiator', name: 'High-Flo Radiator', text: 'Curved radiator with integrated stone guard for maximum cooling off-road.', x: '42%', y: '40%' },
    { id: 'fuel-inj', name: 'Bosch Fuel Injection', text: 'Ride-by-wire throttle with calibrated fuel mapping for throttle response.', x: '58%', y: '42%' },
    { id: 'trans', name: '6-Speed Gearbox', text: 'Short-ratio transmission with slip and assist clutch for smooth downshifts.', x: '50%', y: '58%' },
  ];

  const chassisDots = [
    { id: 'forks', name: '43mm USD Forks', text: 'Upside-down Big Piston forks with 150mm travel for trail control.', x: '36%', y: '38%' },
    { id: 'monoshock', name: 'Gas-Charged RSU', text: 'Gas monoshock rear suspension unit with external piggyback reservoir.', x: '60%', y: '52%' },
    { id: 'abs', name: 'Switchable ABS', text: '300mm front disc with radial caliper and toggleable dual-channel ABS.', x: '28%', y: '62%' },
    { id: 'dash', name: 'Digital Dashboard', text: 'Hybrid LCD display providing rider telemetry, gear indicator, and clock.', x: '45%', y: '28%' },
  ];

  // Tab specifications metadata
  const specData = {
    engine: [
      { name: 'Engine Type', value: 'Liquid-cooled, 4 valves, DOHC, single-cylinder' },
      { name: 'Capacity', value: '398.15 cc' },
      { name: 'Bore x Stroke', value: '89.0 mm x 64.0 mm' },
      { name: 'Max Power', value: '40 PS (39.5 bhp) @ 8,000 rpm' },
      { name: 'Max Torque', value: '37.5 Nm @ 6,500 rpm' },
      { name: 'Fuel System', value: 'Bosch electronic fuel injection with electronic throttle control' },
      { name: 'Clutch', value: 'Wet, multi-plate slip & assist, cable operated' },
      { name: 'Gearbox', value: '6-speed manual' },
    ],
    chassis: [
      { name: 'Frame Type', value: 'Hybrid steel perimeter, bolt-on rear subframe' },
      { name: 'Swingarm', value: 'Twin-sided, cast aluminium alloy' },
      { name: 'Front Wheel', value: 'Cast aluminium alloy 10-spoke, 19 x 2.5 in' },
      { name: 'Rear Wheel', value: 'Cast aluminium alloy 10-spoke, 17 x 3.5 in' },
      { name: 'Front Suspension', value: '43mm upside down Big Piston forks. 150mm wheel travel' },
      { name: 'Rear Suspension', value: 'Gas-charged monoshock RSU with external reservoir, preload adjustable. 150mm travel' },
    ],
    brakes: [
      { name: 'Front Brake', value: '300mm fixed disc, four-piston radial caliper, ABS' },
      { name: 'Rear Brake', value: '230mm fixed disc, floating caliper, ABS' },
      { name: 'ABS System', value: 'Dual-channel ABS (Switchable for off-road use)' },
      { name: 'Traction Control', value: 'Switchable Traction Control' },
    ],
    dimensions: [
      { name: 'Seat Height', value: '835 mm' },
      { name: 'Wheelbase', value: '1,418 mm' },
      { name: 'Rake / Trail', value: '25.6 º / 108 mm' },
      { name: 'Fuel Capacity', value: '13.0 L' },
      { name: 'Wet Weight', value: '179 kg' },
    ],
  };

  return (
    <div className="relative bg-charcoal min-h-screen font-sans selection:bg-triumph-gold selection:text-black">
      {/* Loading Screen Overlay */}
      <AnimatePresence>
        {!loaded && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-charcoal"
          >
            <div className="relative w-64 h-64 flex items-center justify-center">
              {/* Circular progress bar */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="rgba(255,255,255,0.03)"
                  strokeWidth="2"
                  fill="transparent"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="#C89B3C"
                  strokeWidth="2"
                  fill="transparent"
                  strokeDasharray="264"
                  strokeDashoffset={264 - (264 * loadProgress) / 100}
                  transition={{ ease: "easeOut" }}
                />
              </svg>
              {/* Absolute percentage counter */}
              <div className="absolute flex flex-col items-center justify-center">
                <span className="font-sans text-5xl font-light tracking-tighter text-white">
                  {loadProgress}%
                </span>
                <span className="text-[10px] tracking-[0.3em] uppercase text-triumph-silver font-semibold mt-1">
                  Initializing Engine
                </span>
              </div>
            </div>
            {/* Editorial Footer for loading */}
            <div className="absolute bottom-12 text-center">
              <p className="text-[11px] uppercase tracking-[0.25em] text-white/40 font-medium mb-1">
                Triumph Motorcycles
              </p>
              <h2 className="text-sm font-semibold tracking-widest text-triumph-gold uppercase">
                Scrambler 400 X
              </h2>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Navbar />

      {/* Main Scrollytelling Section */}
      <div ref={containerRef} className="relative h-[450vh] w-full">
        {/* Sticky Canvas & Layout Wrapper */}
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          {/* Subtle Ambient Radial Lighting */}
          <div className="absolute inset-0 ambient-glow pointer-events-none z-0" />
          {/* Tech Grid Pattern */}
          <div className="absolute inset-0 tech-grid pointer-events-none opacity-[0.12] z-0" />

          {/* HTML5 Canvas image drawer */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full object-contain z-10 select-none pointer-events-none"
          />

          {/* SCROLL INTERACTIVE TEXT OVERLAYS */}
          
          {/* Zone 1: Hero (0% - 15%) */}
          <motion.div
            style={{ opacity: heroOpacity, y: heroY }}
            className="absolute inset-0 flex flex-col justify-between items-center px-6 py-24 md:py-32 z-20 pointer-events-none text-center"
          >
            {/* Background branding text */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-6xl -z-10 select-none opacity-[0.02]">
              <h1 className="text-[14vw] font-bold tracking-[0.1em] uppercase text-white font-sans">
                SCRAMBLER
              </h1>
            </div>

            <div className="mt-16 md:mt-24">
              <h2 className="text-xs uppercase tracking-[0.35em] text-triumph-gold font-bold mb-2">
                Modern Classic Legend
              </h2>
              <h1 className="text-4xl md:text-7xl font-bold tracking-editorial text-gradient-silver uppercase">
                Scrambler 400 X
              </h1>
            </div>

            <div className="flex flex-col items-center max-w-xl">
              <p className="text-base md:text-xl font-light text-white/80 tracking-wide mb-3">
                Built for every road. Ready for every adventure.
              </p>
              <p className="text-[11px] md:text-xs text-white/50 leading-relaxed max-w-md tracking-wider">
                British engineering meets modern capability, delivering confidence on every journey.
              </p>
              <div className="flex items-center gap-1.5 text-triumph-gold text-xs uppercase tracking-widest font-semibold mt-12 select-none animate-bounce">
                <span>Scroll to explode</span>
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </motion.div>

          {/* Zone 2: Engineering Reveal (15% - 40%) */}
          <motion.div
            style={{ opacity: engOpacity, y: engY }}
            className="absolute inset-x-0 bottom-12 md:bottom-20 z-20 pointer-events-none px-6"
          >
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
              <div className="max-w-md">
                <span className="text-[10px] tracking-[0.3em] uppercase text-triumph-gold font-bold mb-1 block">
                  01 / Separation
                </span>
                <h2 className="text-2xl md:text-4xl font-semibold tracking-editorial text-white uppercase">
                  Engineered With Purpose
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl border-t border-white/10 pt-6">
                <div>
                  <h4 className="text-[11px] uppercase tracking-widest text-triumph-silver font-semibold mb-1">
                    Design Integrity
                  </h4>
                  <p className="text-xs text-white/60 leading-relaxed tracking-wide">
                    Every single component is decoupled for balance, durability, and real-world utility.
                  </p>
                </div>
                <div>
                  <h4 className="text-[11px] uppercase tracking-widest text-triumph-silver font-semibold mb-1">
                    Steel Hybrid Frame
                  </h4>
                  <p className="text-xs text-white/60 leading-relaxed tracking-wide">
                    Provides maximum rider feedback and agility across mountain passes and rocky tracks.
                  </p>
                </div>
                <div>
                  <h4 className="text-[11px] uppercase tracking-widest text-triumph-silver font-semibold mb-1">
                    Suspension Clearance
                  </h4>
                  <p className="text-xs text-white/60 leading-relaxed tracking-wide">
                    Delivers travel to absorb unpredictable trail terrain without sacrificing road stability.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Zone 3: Engine Spec & Technical Pointers (40% - 65%) */}
          <motion.div
            style={{ opacity: engineOpacity, y: engineY }}
            className="absolute inset-0 z-20 px-6 py-24 flex flex-col justify-between"
          >
            {/* Section Header */}
            <div className="max-w-7xl mx-auto w-full flex justify-between items-start pointer-events-none">
              <div className="max-w-md">
                <span className="text-[10px] tracking-[0.3em] uppercase text-triumph-gold font-bold mb-1 block">
                  02 / Powertrain
                </span>
                <h2 className="text-2xl md:text-5xl font-semibold tracking-editorial text-white uppercase">
                  Power That Inspires
                </h2>
                <p className="text-xs text-white/50 max-w-xs mt-2 tracking-wide leading-relaxed">
                  The all-new 398cc TR-series engine is engineered with class-leading performance.
                </p>
              </div>
              <div className="hidden lg:block glass-card p-5 rounded-xl max-w-xs pointer-events-auto">
                <div className="flex items-center gap-2 mb-3 text-triumph-gold">
                  <Cpu className="w-4 h-4" />
                  <span className="text-[10px] uppercase font-bold tracking-widest">TR Engine Spec</span>
                </div>
                <ul className="text-[11px] space-y-2 text-white/70">
                  <li className="flex justify-between border-b border-white/5 pb-1">
                    <span>Power Output</span>
                    <span className="font-semibold text-white">40 PS @ 8,000 RPM</span>
                  </li>
                  <li className="flex justify-between border-b border-white/5 pb-1">
                    <span>Peak Torque</span>
                    <span className="font-semibold text-white">37.5 Nm @ 6,500 RPM</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Valve Train</span>
                    <span className="font-semibold text-white">DOHC, 4 Valves</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Hoverable Spec Dots Overlay */}
            <div className="absolute inset-0 pointer-events-none">
              {engineDots.map((dot) => (
                <div
                  key={dot.id}
                  className="absolute pointer-events-auto hidden md:block"
                  style={{ left: dot.x, top: dot.y }}
                >
                  <div 
                    className="relative flex items-center justify-center cursor-pointer group"
                    onMouseEnter={() => setHoveredDot(dot.id)}
                    onMouseLeave={() => setHoveredDot(null)}
                  >
                    {/* Ring Pulse */}
                    <div className="absolute w-8 h-8 rounded-full border border-triumph-gold/40 tech-dot-pulse bg-triumph-gold/10" />
                    {/* Center Dot */}
                    <div className="w-3.5 h-3.5 rounded-full bg-triumph-gold border border-white shadow-xl transition-transform duration-300 group-hover:scale-125 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-black" />
                    </div>

                    {/* Tooltip Glass Card */}
                    <AnimatePresence>
                      {hoveredDot === dot.id && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-56 glass-card p-4 rounded-xl z-30 pointer-events-none text-left"
                        >
                          <h4 className="text-[11px] font-bold uppercase tracking-widest text-triumph-gold mb-1">
                            {dot.name}
                          </h4>
                          <p className="text-[10px] text-white/70 leading-relaxed font-light">
                            {dot.text}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ))}
            </div>

            {/* Supporting Copy footer */}
            <div className="max-w-7xl mx-auto w-full pointer-events-none">
              <div className="max-w-xl text-left md:text-right ml-auto border-r border-triumph-gold/30 pr-5">
                <p className="text-sm text-white/70 font-light tracking-wide leading-relaxed">
                  "Smooth power delivery and responsive throttle control are paired with a rich, distinctive scrambler exhaust note."
                </p>
              </div>
            </div>
          </motion.div>

          {/* Zone 4: Chassis & Technology (65% - 85%) */}
          <motion.div
            style={{ opacity: chassisOpacity, y: chassisY }}
            className="absolute inset-0 z-20 px-6 py-24 flex flex-col justify-between"
          >
            {/* Section Header */}
            <div className="max-w-7xl mx-auto w-full flex justify-between items-start pointer-events-none">
              <div className="max-w-md">
                <span className="text-[10px] tracking-[0.3em] uppercase text-triumph-gold font-bold mb-1 block">
                  03 / Handling
                </span>
                <h2 className="text-2xl md:text-5xl font-semibold tracking-editorial text-white uppercase">
                  Adventure. Refined.
                </h2>
                <p className="text-xs text-white/50 max-w-xs mt-2 tracking-wide leading-relaxed">
                  Premium chassis design gives an immersive riding stance with control on mixed terrains.
                </p>
              </div>
              <div className="hidden lg:block glass-card p-5 rounded-xl max-w-xs pointer-events-auto">
                <div className="flex items-center gap-2 mb-3 text-triumph-gold">
                  <ShieldCheck className="w-4.5 h-4.5" />
                  <span className="text-[10px] uppercase font-bold tracking-widest">Active Safety</span>
                </div>
                <ul className="text-[11px] space-y-2 text-white/70">
                  <li className="flex justify-between border-b border-white/5 pb-1">
                    <span>ABS</span>
                    <span className="font-semibold text-white">Switchable Dual-Channel</span>
                  </li>
                  <li className="flex justify-between border-b border-white/5 pb-1">
                    <span>Traction Control</span>
                    <span className="font-semibold text-white">Switchable Bosch TTC</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Throttle Type</span>
                    <span className="font-semibold text-white">Ride-By-Wire</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Hoverable Spec Dots Overlay */}
            <div className="absolute inset-0 pointer-events-none">
              {chassisDots.map((dot) => (
                <div
                  key={dot.id}
                  className="absolute pointer-events-auto hidden md:block"
                  style={{ left: dot.x, top: dot.y }}
                >
                  <div 
                    className="relative flex items-center justify-center cursor-pointer group"
                    onMouseEnter={() => setHoveredDot(dot.id)}
                    onMouseLeave={() => setHoveredDot(null)}
                  >
                    {/* Ring Pulse */}
                    <div className="absolute w-8 h-8 rounded-full border border-triumph-silver/40 tech-dot-pulse bg-white/5" />
                    {/* Center Dot */}
                    <div className="w-3.5 h-3.5 rounded-full bg-white border border-triumph-gold shadow-xl transition-transform duration-300 group-hover:scale-125 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-black" />
                    </div>

                    {/* Tooltip Glass Card */}
                    <AnimatePresence>
                      {hoveredDot === dot.id && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-56 glass-card p-4 rounded-xl z-30 pointer-events-none text-left"
                        >
                          <h4 className="text-[11px] font-bold uppercase tracking-widest text-triumph-silver mb-1">
                            {dot.name}
                          </h4>
                          <p className="text-[10px] text-white/70 leading-relaxed font-light">
                            {dot.text}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ))}
            </div>

            {/* Supporting Copy footer */}
            <div className="max-w-7xl mx-auto w-full pointer-events-none">
              <div className="max-w-xl text-left border-l border-triumph-gold/30 pl-5">
                <p className="text-sm text-white/70 font-light tracking-wide leading-relaxed">
                  "Premium suspension absorbs trail shock while the ergonomic handlebar profile delivers control standing up or sitting down."
                </p>
              </div>
            </div>
          </motion.div>

          {/* Zone 5: Reassembly and CTA (85% - 100%) */}
          <motion.div
            style={{ opacity: finalOpacity, y: finalY }}
            className="absolute inset-0 flex flex-col justify-between items-center px-6 py-24 md:py-32 z-20 pointer-events-none text-center"
          >
            <div className="mt-16 md:mt-24">
              <h2 className="text-xs uppercase tracking-[0.35em] text-triumph-gold font-bold mb-2">
                The Adventure Begins
              </h2>
              <h1 className="text-4xl md:text-7xl font-bold tracking-editorial text-white uppercase">
                SCRAMBLER 400 X
              </h1>
              <p className="text-sm md:text-lg text-white/60 tracking-widest uppercase mt-2">
                Built for riders who refuse limits.
              </p>
            </div>

            <div className="flex flex-col items-center gap-6 pointer-events-auto">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                {/* Primary Gold CTA */}
                <a
                  href="#explore"
                  className="flex items-center justify-center gap-3 px-8 py-4 bg-triumph-gold text-black rounded-full font-semibold uppercase tracking-widest text-xs transition-all duration-300 hover:bg-white hover:shadow-xl hover:shadow-triumph-gold/10"
                >
                  <span>Explore Scrambler</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                {/* Secondary Spec Outline */}
                <a
                  href="#specifications"
                  className="flex items-center justify-center gap-2 px-8 py-4 border border-white/20 hover:border-triumph-gold text-white rounded-full font-semibold uppercase tracking-widest text-xs transition-all duration-300 bg-white/5 hover:bg-white/10"
                >
                  <span>View Specifications</span>
                </a>
              </div>

              <div className="flex items-center gap-1.5 text-white/40 text-[10px] uppercase tracking-widest font-semibold mt-4">
                <span>Scroll to details</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Specifications Details Section */}
      <section id="specifications" className="relative min-h-screen bg-charcoal-secondary border-t border-white/5 z-30 px-6 py-24 md:py-32">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <h2 className="text-xs uppercase tracking-[0.35em] text-triumph-gold font-bold mb-3">
              TECHNICAL BRIEF
            </h2>
            <h1 className="text-3xl md:text-5xl font-semibold tracking-editorial text-white uppercase">
              SPECIFICATIONS
            </h1>
            <p className="text-xs text-white/50 tracking-wider mt-3 max-w-lg mx-auto">
              Uncompromising craftsmanship engineered into every tolerance. Examine the raw specifications of the Triumph Scrambler 400 X.
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 border-b border-white/5 pb-8 mb-12">
            {[
              { id: 'engine', name: 'Engine & Gearbox', icon: Cpu },
              { id: 'chassis', name: 'Chassis & Suspension', icon: Compass },
              { id: 'brakes', name: 'Brakes & Wheels', icon: ShieldCheck },
              { id: 'dimensions', name: 'Dimensions & Weights', icon: Info },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-full uppercase tracking-widest text-[10px] font-bold border transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'bg-triumph-gold border-triumph-gold text-black shadow-lg shadow-triumph-gold/10'
                      : 'border-white/10 text-white/60 hover:text-white hover:border-white/20 bg-charcoal/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>

          {/* Tab content specs grid */}
          <div className="glass-card rounded-2xl p-6 md:p-10">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6"
            >
              {specData[activeTab].map((spec, index) => (
                <div 
                  key={index}
                  className="flex flex-col border-b border-white/5 pb-4 group hover:border-white/10 transition-colors"
                >
                  <span className="text-[10px] uppercase font-bold tracking-widest text-triumph-silver group-hover:text-triumph-gold transition-colors">
                    {spec.name}
                  </span>
                  <span className="text-sm text-white/80 font-light mt-1.5 leading-relaxed">
                    {spec.value}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Editorial Grid Gallery Section */}
      <section id="gallery" className="relative min-h-screen bg-charcoal border-t border-white/5 z-30 px-6 py-24 md:py-32">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-4">
            <div>
              <h2 className="text-xs uppercase tracking-[0.35em] text-triumph-gold font-bold mb-3">
                BUILT FOR THE WILD
              </h2>
              <h1 className="text-3xl md:text-5xl font-semibold tracking-editorial text-gradient-silver uppercase">
                SCRAMBLER CHARACTER
              </h1>
            </div>
            <p className="text-xs text-white/50 max-w-sm tracking-wider leading-relaxed md:text-right">
              Designed in Hinckley, United Kingdom. Crafted for riders who demand premium performance and authentic heritage.
            </p>
          </div>

          {/* Luxury Gallery Layout */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Column 1: Action Shot */}
            <div className="md:col-span-8 flex flex-col gap-6">
              <div className="glass-card rounded-2xl overflow-hidden glass-card-hover group relative h-[500px]">
                <img
                  src="/api/gallery/action"
                  alt="Triumph Scrambler 400 X Action Shot"
                  className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-transparent opacity-60 pointer-events-none" />
                <div className="absolute bottom-6 left-6 md:bottom-8 md:left-8">
                  <span className="px-3 py-1 bg-triumph-gold text-black text-[9px] font-bold uppercase tracking-widest rounded-full">
                    ADVENTURE ROAD
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold uppercase text-white mt-3 tracking-editorial">
                    Conquer Any Terrain
                  </h3>
                  <p className="text-xs text-white/70 max-w-md mt-1 font-light leading-relaxed">
                    Designed to adapt seamlessly, from smooth daily commutes to rugged gravel mountain passes.
                  </p>
                </div>
              </div>
            </div>

            {/* Column 2: Quote & Short Spec */}
            <div className="md:col-span-4 flex flex-col gap-6">
              {/* Quote Card */}
              <div className="glass-card rounded-2xl p-8 flex flex-col justify-between flex-grow bg-charcoal-secondary relative overflow-hidden h-[240px]">
                <div className="absolute top-0 right-0 w-32 h-32 bg-triumph-gold/5 rounded-full blur-2xl pointer-events-none" />
                <span className="text-[32px] text-triumph-gold font-serif leading-none select-none">“</span>
                <p className="text-sm text-white/80 font-light leading-relaxed tracking-wide z-10">
                  British engineering meets modern capability, delivering confidence on every journey. This is pure scrambler attitude.
                </p>
                <div className="mt-6">
                  <h4 className="text-[10px] uppercase font-bold tracking-widest text-white">
                    Triumph Design Team
                  </h4>
                  <span className="text-[9px] uppercase tracking-widest text-triumph-silver font-semibold">
                    Hinckley, Leicestershire
                  </span>
                </div>
              </div>

              {/* Small Detail Highlight */}
              <div className="glass-card rounded-2xl p-8 bg-charcoal-secondary h-[240px] flex flex-col justify-between">
                <div className="flex items-center justify-between text-triumph-silver border-b border-white/5 pb-3">
                  <span className="text-[10px] uppercase font-bold tracking-widest">Heritage Spec</span>
                  <Compass className="w-4 h-4" />
                </div>
                <div className="space-y-4">
                  <div>
                    <h5 className="text-[10px] uppercase font-semibold text-triumph-gold tracking-widest">
                      Scrambler Ergonomics
                    </h5>
                    <p className="text-[11px] text-white/60 font-light leading-relaxed mt-1">
                      Designed with a wide handlebar stance and high-grip pegs to give control standing up off-road.
                    </p>
                  </div>
                  <div>
                    <h5 className="text-[10px] uppercase font-semibold text-triumph-gold tracking-widest">
                      Steel Protection
                    </h5>
                    <p className="text-[11px] text-white/60 font-light leading-relaxed mt-1">
                      Standard aluminum skid plate and steel headlight grill protect key parts on trails.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 3: Full Width Studio Shot & Specs */}
            <div className="md:col-span-12">
              <div className="glass-card rounded-2xl overflow-hidden glass-card-hover group relative h-[500px]">
                <img
                  src="/api/gallery/detail"
                  alt="Triumph Scrambler 400 X Suspension Detail"
                  className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-transparent opacity-60 pointer-events-none" />
                <div className="absolute bottom-6 left-6 md:bottom-8 md:left-8">
                  <span className="px-3 py-1 bg-white text-black text-[9px] font-bold uppercase tracking-widest rounded-full">
                    ENGINEERING FOCUS
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold uppercase text-white mt-3 tracking-editorial">
                    Crafted to Perform
                  </h3>
                  <p className="text-xs text-white/70 max-w-lg mt-1 font-light leading-relaxed">
                    Close-up detailing highlighting the gold anodized upside-down forks, combined with Brembo-developed ByBre brake calipers and switchable ABS.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Premium Luxury Footer */}
      <footer className="relative bg-charcoal-secondary border-t border-white/5 z-30 py-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Main Footer Links */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <svg className="w-6 h-6 text-white" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4">
                  <path d="M50 12 L88 72 L12 72 Z" />
                  <path d="M50 25 L50 62" strokeWidth="6" />
                  <path d="M32 32 L68 32" strokeWidth="6" />
                </svg>
                <span className="font-sans font-bold tracking-[0.3em] text-xs uppercase text-white">
                  Triumph
                </span>
              </div>
              <p className="text-xs text-white/40 leading-relaxed max-w-sm tracking-wide">
                Triumph Motorcycles © {new Date().getFullYear()}. All Rights Reserved. Images shown are for demonstration and represent the Scrambler 400 X luxury experience.
              </p>
            </div>
            
            <div>
              <h4 className="text-[10px] uppercase font-bold tracking-widest text-white mb-4">
                Models
              </h4>
              <ul className="text-[10px] space-y-2 text-white/55 font-semibold">
                <li><a href="#" className="hover:text-triumph-gold transition-colors">Scrambler 400 X</a></li>
                <li><a href="#" className="hover:text-triumph-gold transition-colors">Speed 400</a></li>
                <li><a href="#" className="hover:text-triumph-gold transition-colors">Tiger 900</a></li>
                <li><a href="#" className="hover:text-triumph-gold transition-colors">Scrambler 1200</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] uppercase font-bold tracking-widest text-white mb-4">
                Engineering
              </h4>
              <ul className="text-[10px] space-y-2 text-white/55 font-semibold">
                <li><a href="#" className="hover:text-triumph-gold transition-colors">TR-Series Engine</a></li>
                <li><a href="#" className="hover:text-triumph-gold transition-colors">Chassis Architecture</a></li>
                <li><a href="#" className="hover:text-triumph-gold transition-colors">Active Safety Tech</a></li>
                <li><a href="#" className="hover:text-triumph-gold transition-colors">Performance Tuning</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] uppercase font-bold tracking-widest text-white mb-4">
                Experience
              </h4>
              <ul className="text-[10px] space-y-2 text-white/55 font-semibold">
                <li><a href="#" className="hover:text-triumph-gold transition-colors">Book a Test Ride</a></li>
                <li><a href="#" className="hover:text-triumph-gold transition-colors">Find a Dealer</a></li>
                <li><a href="#" className="hover:text-triumph-gold transition-colors">Online Configurator</a></li>
                <li><a href="#" className="hover:text-triumph-gold transition-colors">Triumph Owner Club</a></li>
              </ul>
            </div>
          </div>

          {/* Copyright & Sign off */}
          <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-white/30 tracking-widest font-semibold">
            <span className="uppercase">Hinckley, Leicestershire, England</span>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors">PRIVACY POLICY</a>
              <a href="#" className="hover:text-white transition-colors">COOKIES</a>
              <a href="#" className="hover:text-white transition-colors">TERMS OF USE</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
