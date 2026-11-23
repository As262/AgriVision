import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import AppShell from './layouts/AppShell.jsx'
import Dashboard from './pages/Dashboard.jsx'
import YieldPrediction from './pages/YieldPrediction.jsx'
import History from './pages/History.jsx'
import Settings from './pages/Settings.jsx'
import Login from './pages/Login.jsx'
import Admin from './pages/Admin.jsx'
import Weather from './pages/Weather.jsx'
import Recommendations from './pages/Recommendations.jsx'
import DiseaseDetection from './pages/DiseaseDetection.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
function Protected({ admin = false, children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="center-screen" role="status">Opening your workspace…</div>
  if (!user) return <Navigate to="/login" replace />
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}
export default function App() {
  return <ThemeProvider><AuthProvider><Routes>
    <Route path="/login" element={<Login />} />
    <Route element={<Protected><AppShell /></Protected>}>
      <Route path="/" element={<Dashboard />} />
      <Route path="/yield-prediction" element={<YieldPrediction />} />
      <Route path="/disease-detection" element={<DiseaseDetection />} />
      <Route path="/history" element={<History />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/weather" element={<Weather />} />
      <Route path="/recommendations" element={<Recommendations />} />
      <Route path="/admin" element={<Protected admin><Admin /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes></AuthProvider></ThemeProvider>
}
