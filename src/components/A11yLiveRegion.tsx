import { createContext, useCallback, useContext, useState, memo, type ReactNode } from 'react';

// EXPORTS: A11yLiveRegion, useA11yAnnounce, A11yAnnounceContext

interface A11yAnnounceContextValue {
  announce: (message: string, politeness?: 'polite' | 'assertive') => void;
}

const A11yAnnounceContext = createContext<A11yAnnounceContextValue | null>(null);

export function useA11yAnnounce(): A11yAnnounceContextValue {
  const ctx = useContext(A11yAnnounceContext);
  if (!ctx) {
    // 兜底：没有 Provider 时返回空实现，避免运行时报错
    return { announce: () => {} };
  }
  return ctx;
}

interface A11yLiveRegionProps {
  children: ReactNode;
}

/**
 * 全局 ARIA live region 提供者
 * - 提供 announce() 方法，动态内容变化时调用以播报给屏幕阅读器
 * - 渲染两个 visually-hidden 的 live region（polite 和 assertive）
 * - 通过 key 强制替换内容，确保屏幕阅读器重新朗读
 */
function A11yLiveRegion({ children }: A11yLiveRegionProps) {
  const [politeMsg, setPoliteMsg] = useState('');
  const [assertiveMsg, setAssertiveMsg] = useState('');

  const announce = useCallback((message: string, politeness: 'polite' | 'assertive' = 'polite') => {
    if (politeness === 'assertive') {
      setAssertiveMsg(message);
    } else {
      setPoliteMsg(message);
    }
  }, []);

  return (
    <A11yAnnounceContext.Provider value={{ announce }}>
      {children}
      {/* 屏幕阅读器专用播报区域，视觉上完全隐藏但保留可访问性 */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        <span key={politeMsg}>{politeMsg}</span>
      </div>
      <div aria-live="assertive" aria-atomic="true" className="sr-only">
        <span key={assertiveMsg}>{assertiveMsg}</span>
      </div>
    </A11yAnnounceContext.Provider>
  );
}

export default memo(A11yLiveRegion);
