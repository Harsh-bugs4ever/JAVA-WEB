import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Sidebar from "./components/Sidebar.jsx";
import TimerBar from "./components/TimerBar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import StudyLog from "./pages/StudyLog.jsx";
import Analytics from "./pages/Analytics.jsx";
import Roadmap from "./pages/Roadmap.jsx";
import ModuleDetail from "./pages/ModuleDetail.jsx";
import Mcq from "./pages/Mcq.jsx";
import Prerequisites from "./pages/Prerequisites.jsx";
import Tasks from "./pages/Tasks.jsx";
import Settings from "./pages/Settings.jsx";

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { document.querySelector("main")?.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="layout">
      <Sidebar />
      <main>
        <div className="topbar"><TimerBar /></div>
        <div className="page" key={pathname}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/study" element={<StudyLog />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/roadmap/:id" element={<ModuleDetail />} />
            <Route path="/mcq" element={<Mcq />} />
            <Route path="/prerequisites" element={<Prerequisites />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
