// src/components/ScrollProgress.jsx
import { motion, useScroll, useSpring } from 'framer-motion';

export function ScrollProgress() {
  // Track window scroll progress (works across all routes)
  const { scrollYProgress } = useScroll();

  // Add spring animation for smooth scrolling
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 18,
    mass: 0.5,
  });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-1 bg-white origin-left z-60 shadow-lg shadow-white/50 pointer-events-none"
      style={{ scaleX }}
    />
  );
}
