import { Routes, Route } from "react-router-dom";
import A11yLiveRegion from "@/components/A11yLiveRegion";
import { I18nProvider } from "@/i18n/I18nContext";
import { Layout } from "@/components/Layout";
import LandingPage from "@/pages/LandingPage/LandingPage";
import ConvertPage from "@/pages/ConvertPage/ConvertPage";
import LegacyRedirect, {
  ImageConvertLegacyRedirect,
} from "@/components/LegacyRedirect";
import NotFoundPage from "@/pages/NotFoundPage/NotFoundPage";

export default function App() {
  return (
    <I18nProvider>
      <A11yLiveRegion>
        <Routes>
          <Route element={<Layout />}>
            {/* 介绍页 */}
            <Route index element={<LandingPage />} />
            {/* 操作页：纯转换工作台 */}
            <Route path="convert" element={<ConvertPage />} />

            {/* 兼容旧路由：统一重定向到操作页 */}
            <Route path="tools/*" element={<LegacyRedirect />} />
            <Route path="image-convert" element={<ImageConvertLegacyRedirect />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </A11yLiveRegion>
    </I18nProvider>
  );
}
