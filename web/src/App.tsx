import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppProvider } from "./context";
import { NavBar } from "./components/NavBar";
import { BuildPage } from "./pages/BuildPage";
import { DayPage } from "./pages/DayPage";
import { PlanPage } from "./pages/PlanPage";
import { LibraryPage } from "./pages/LibraryPage";
import { ProgressPage } from "./pages/ProgressPage";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="app">
          <NavBar />
          <main>
            <Routes>
              <Route path="/" element={<DayPage />} />
              <Route path="/day/:day" element={<DayPage />} />
              <Route path="/build" element={<BuildPage />} />
              <Route path="/plan" element={<PlanPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/progress" element={<ProgressPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
