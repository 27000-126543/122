import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useUserStore } from "@/store/useUserStore";
import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import VehiclePage from "@/pages/VehiclePage";
import PassengerPage from "@/pages/PassengerPage";
import CargoPage from "@/pages/CargoPage";
import HighRiskPage from "@/pages/HighRiskPage";
import EmergencyPage from "@/pages/EmergencyPage";
import StatisticsPage from "@/pages/StatisticsPage";
import AdminPage from "@/pages/AdminPage";

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isLoggedIn } = useUserStore();
  return isLoggedIn ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/vehicle"
          element={
            <PrivateRoute>
              <VehiclePage />
            </PrivateRoute>
          }
        />
        <Route
          path="/passenger"
          element={
            <PrivateRoute>
              <PassengerPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/cargo"
          element={
            <PrivateRoute>
              <CargoPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/highrisk"
          element={
            <PrivateRoute>
              <HighRiskPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/emergency"
          element={
            <PrivateRoute>
              <EmergencyPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/statistics"
          element={
            <PrivateRoute>
              <StatisticsPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <AdminPage />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
