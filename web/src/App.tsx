import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppProvider } from "./context";
import { NavBar } from "./components/NavBar";
import { DayPage } from "./pages/DayPage";
import { PlanPage } from "./pages/PlanPage";
import { LibraryPage } from "./pages/LibraryPage";
import { ProgressPage } from "./pages/ProgressPage";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/" element={<DayPage />} />
          <Route path="/day/:day" element={<DayPage />} />
          <Route path="/plan" element={<PlanPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/progress" element={<ProgressPage />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
