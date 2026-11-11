import { Routes, Route, Navigate } from 'react-router-dom'
import AppShell from './layouts/AppShell.jsx'
import Dashboard from './pages/Dashboard.jsx'
import YieldPrediction from './pages/YieldPrediction.jsx'
import PredictionResult from './pages/PredictionResult.jsx'
import Recommendations from './pages/Recommendations.jsx'
import Insights from './pages/Insights.jsx'
import Settings from './pages/Settings.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/yield-prediction" element={<YieldPrediction />} />
        <Route path="/prediction-result" element={<PredictionResult />} />
        <Route path="/recommendations" element={<Recommendations />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
