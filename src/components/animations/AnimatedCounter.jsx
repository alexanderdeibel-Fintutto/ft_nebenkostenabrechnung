import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function AnimatedCounter({ value, prefix = '', suffix = '', duration = 2 }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTime = null;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      setDisplayValue(Math.floor(value * progress));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      className="font-bold text-3xl"
    >
      {prefix}{displayValue.toLocaleString()}{suffix}
    </motion.div>
  );
}