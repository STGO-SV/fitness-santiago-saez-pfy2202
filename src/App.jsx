import { HashRouter, Route, Routes } from 'react-router'
import LayoutPrincipal from './components/layout/LayoutPrincipal.jsx'
import PlanProvider from './context/PlanProvider.jsx'
import CatalogoEntrenamientos from './pages/CatalogoEntrenamientos.jsx'
import DetalleEntrenamiento from './pages/DetalleEntrenamiento.jsx'
import Inicio from './pages/Inicio.jsx'
import MiPlan from './pages/MiPlan.jsx'
import PaginaInformativa from './pages/PaginaInformativa.jsx'

export default function App() {
  return (
    <HashRouter>
      <PlanProvider>
        <Routes>
          <Route element={<LayoutPrincipal />}>
            <Route index element={<Inicio />} />
            <Route path="entrenamientos" element={<CatalogoEntrenamientos />} />
            <Route
              path="entrenamientos/:id"
              element={<DetalleEntrenamiento />}
            />
            <Route path="mi-plan" element={<MiPlan />} />
            <Route
              path="*"
              element={
                <PaginaInformativa
                  titulo="Página no encontrada"
                  mensaje="Comprueba la dirección o vuelve al inicio para seguir explorando."
                />
              }
            />
          </Route>
        </Routes>
      </PlanProvider>
    </HashRouter>
  )
}
