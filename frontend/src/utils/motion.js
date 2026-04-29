/**
 * Utilidad para leer tokens de movimiento desde las variables CSS.
 * Esto asegura una única fuente de verdad (tokens.css).
 */

const getCSSToken = (name, fallback) => {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
};

/**
 * Convierte un valor de tiempo CSS (ej: '200ms' o '0.2s') a segundos numéricos para Framer Motion.
 */
const parseCSSTime = (cssTime) => {
  if (!cssTime) return 0.2;
  if (cssTime.endsWith('ms')) {
    return parseFloat(cssTime) / 1000;
  }
  return parseFloat(cssTime);
};

export const motionTokens = {
  get duration() {
    return {
      fast: parseCSSTime(getCSSToken('--motion-fast', '120ms')),
      base: parseCSSTime(getCSSToken('--motion-base', '200ms')),
      slow: parseCSSTime(getCSSToken('--motion-slow', '320ms')),
    };
  },
  get ease() {
    // Nota: Framer motion acepta strings como "easeOut" o arrays para cubic-bezier
    // Como leer un cubic-bezier desde CSS y parsearlo a array es complejo, 
    // usamos los valores canónicos definidos en el sistema de diseño.
    return {
      out: [0.22, 1, 0.36, 1],
      in: [0.4, 0, 1, 1],
      spring: [0.34, 1.56, 0.64, 1],
    };
  }
};

/**
 * Retorna una transición simplificada si se prefiere movimiento reducido.
 * Según RNF-3.2, animaciones > 120ms deben colapsar a fades simples.
 */
export const transitionWithA11y = (shouldReduceMotion, variant = 'base') => {
  const duration = motionTokens.duration[variant];
  
  if (shouldReduceMotion) {
    return {
      duration: Math.min(duration, 0.1), // Forzar a < 120ms
      ease: 'linear'
    };
  }

  return {
    duration,
    ease: motionTokens.ease.out
  };
};
