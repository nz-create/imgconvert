import { Navigate } from 'react-router-dom';

/**
 * 旧版路由重定向：历史路径统一回落到操作页（转换工作台）。
 */
export default function LegacyRedirect() {
  return <Navigate to="/convert" replace />;
}

/**
 * 旧版单工具路径（/image-convert）重定向到操作页。
 */
export function ImageConvertLegacyRedirect() {
  return <Navigate to="/convert" replace />;
}
