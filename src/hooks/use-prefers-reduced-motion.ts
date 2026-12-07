// EXPORTS: usePrefersReducedMotion

import { useEffect, useState } from 'react';

/**
 * 检测用户是否开启了"减少动态效果"系统偏好
 * 尊重 prefers-reduced-motion，对前庭功能障碍用户关闭或减弱非必要动画
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => setReduced(mediaQuery.matches);
    update();

    mediaQuery.addEventListener('change', update);
    return () => mediaQuery.removeEventListener('change', update);
  }, []);

  return reduced;
}
