import React from 'react';
import { motion } from 'framer-motion';

export default function ResponsiveGrid({ 
  children, 
  cols = { base: 1, sm: 2, md: 3, lg: 4 },
  gap = 4,
  animate = true
}) {
  const colsClass = {
    base: `grid-cols-${cols.base}`,
    sm: `sm:grid-cols-${cols.sm}`,
    md: `md:grid-cols-${cols.md}`,
    lg: `lg:grid-cols-${cols.lg}`
  };

  const gapClass = `gap-${gap}`;

  const containerClass = `grid ${colsClass.base} ${colsClass.sm} ${colsClass.md} ${colsClass.lg} ${gapClass}`;

  if (!animate) {
    return <div className={containerClass}>{children}</div>;
  }

  return (
    <motion.div
      className={containerClass}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ staggerChildren: 0.1 }}
    >
      {React.Children.map(children, (child, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}