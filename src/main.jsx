import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { DataProvider } from './context/DataContext'
import AppLayout from './layouts/AppLayout'
import Dashboard from './pages/Dashboard'
import Listing from './pages/Listing'
import Onboarding from './pages/Onboarding'
import Modules from './pages/Modules'
import './index.css'
createRoot(document.getElementById('root')).render(
  <DataProvider><BrowserRouter><Routes><Route element={<AppLayout />}>
    <Route index element={<Dashboard />} />
    {['clients','employees'].flatMap(k => [
      <Route key={k} path={k} element={<Listing key={k} kind={k} />} />,
      <Route key={k + 'new'} path={k + '/new'} element={<Onboarding key={k} kind={k} />} />,
    ])}
    <Route path="m/:name" element={<Modules />} />
    <Route path="*" element={<p className="card">Page not found.</p>} />
  </Route></Routes></BrowserRouter></DataProvider>
)
