import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import Overview from './pages/Overview';
import MapExplorer from './pages/MapExplorer';
import StationDetail from './pages/StationDetail';
import LiveOps from './pages/LiveOps';
import Analytics from './pages/Analytics';
import Planning from './pages/Planning';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Overview />} />
          <Route path="map" element={<MapExplorer />} />
          <Route path="stations/:id" element={<StationDetail />} />
          <Route path="ops" element={<LiveOps />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="planning" element={<Planning />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
