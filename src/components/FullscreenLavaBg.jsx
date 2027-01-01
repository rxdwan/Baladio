// src/components/FullscreenLavaBg.jsx
// Organic Ambient Lava Orbs background with continuous orbital lava-lamp motion,
// soft radial gradient falloff, and extracted album art colors.
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

export default function FullscreenLavaBg({ primary = '80,40,120', secondary = '20,10,50' }) {
  const orbs = useMemo(() => [
    {
      key: 'lava-0',
      color: primary,
      opacity: 0.78,
      size: '125vmax',
      top: '-32%',
      left: '-28%',
      blur: 90,
      xs: ['0%', '18%', '8%', '-12%', '0%'],
      ys: ['0%', '12%', '24%', '8%', '0%'],
      scaleX: [1, 1.12, 0.94, 1.06, 1],
      scaleY: [1, 0.92, 1.1, 0.96, 1],
      rotate: [0, 35, 70, 30, 0],
      dur: 24,
    },
    {
      key: 'lava-1',
      color: secondary,
      opacity: 0.72,
      size: '118vmax',
      top: '12%',
      left: '14%',
      blur: 100,
      xs: ['0%', '-16%', '-24%', '-6%', '0%'],
      ys: ['0%', '-18%', '8%', '14%', '0%'],
      scaleX: [1, 0.94, 1.12, 0.98, 1],
      scaleY: [1, 1.1, 0.92, 1.06, 1],
      rotate: [0, -40, -85, -35, 0],
      dur: 29,
    },
    {
      key: 'lava-2',
      color: primary,
      opacity: 0.52,
      size: '92vmax',
      top: '42%',
      left: '-18%',
      blur: 80,
      xs: ['0%', '22%', '14%', '-8%', '0%'],
      ys: ['0%', '-20%', '-10%', '12%', '0%'],
      scaleX: [1, 1.15, 0.95, 1.05, 1],
      scaleY: [1, 0.9, 1.14, 0.98, 1],
      rotate: [0, 45, 95, 40, 0],
      dur: 21,
    },
    {
      key: 'lava-3',
      color: secondary,
      opacity: 0.45,
      size: '84vmax',
      top: '-18%',
      left: '44%',
      blur: 80,
      xs: ['0%', '-18%', '10%', '-10%', '0%'],
      ys: ['0%', '18%', '6%', '-12%', '0%'],
      scaleX: [1, 0.92, 1.1, 1.02, 1],
      scaleY: [1, 1.12, 0.94, 1.04, 1],
      rotate: [0, -30, -65, -25, 0],
      dur: 26,
    },
  ], [primary, secondary]);

  return (
    <div className="fs-bg" id="fs-bg">
      {orbs.map((orb) => (
        <motion.div
          key={orb.key}
          className="fs-orb"
          style={{
            width: orb.size,
            aspectRatio: '1',
            top: orb.top,
            left: orb.left,
            background: `radial-gradient(circle at 42% 42%, rgba(${orb.color}, ${orb.opacity}) 0%, rgba(${orb.color}, ${orb.opacity * 0.45}) 46%, rgba(${orb.color}, 0) 76%)`,
            filter: `blur(${orb.blur}px)`,
          }}
          animate={{
            x: orb.xs,
            y: orb.ys,
            scaleX: orb.scaleX,
            scaleY: orb.scaleY,
            rotate: orb.rotate,
          }}
          transition={{
            duration: orb.dur,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}
