import { useEffect, useRef, useState } from 'react';
import { animate, useInView } from 'motion/react';

export default function CountUp({
  from = 0,
  to,
  duration = 1.5,
  delay = 0,
  suffix = '',
  prefix = '',
  separator = '',
  trigger = 'view',
  startWhen = true,
  className = '',
  style
}) {
  const ref = useRef(null);
  const [value, setValue] = useState(from);
  const inView = useInView(ref, { once: true });
  const shouldStart = startWhen && (trigger === 'load' || inView);

  useEffect(() => {
    if (!shouldStart) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setValue(to);
      return undefined;
    }

    const controls = animate(from, to, {
      duration,
      delay,
      ease: 'easeOut',
      onUpdate: setValue
    });
    return () => controls.stop();
  }, [shouldStart, from, to, duration, delay]);

  const formattedValue = Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, separator);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums', ...style }} aria-label={`${prefix}${to}${suffix}`}>
      {prefix}{formattedValue}{suffix}
    </span>
  );
}
