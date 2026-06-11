import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import AnalyticsTracker from './AnalyticsTracker';
import ScrollToTop from "./helper/ScrollToTop";
import theme from './theme/theme';
import PublicRoute from './components/PublicRoute';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/login/index';
import RegisterPage from './pages/registro/index';

import TerminosCondiciones from './pages/terminos-condiciones';
import NotFoundPage from '@pages/NotFoundPage';

import PropietarioDashboard from './pages/propietarios/PropietarioDashboard';
import EditarPerfilPropietario from './pages/propietarios/EditarPerfil';
import ValuacionesPage from './pages/propietarios/ValuacionesPage';
import CrearTerreno from './pages/propietarios/terrenos/Crearterreno';
import EditarTerreno from './pages/propietarios/terrenos/EditarTerreno';
import DetalleTerreno from './pages/propietarios/terrenos/components/Terrenodetallepage';
import ValuadoresGrid from './pages/propietarios/valuaciones/ValuadoresGrid';
import ValuacionRapida from './pages/propietarios/valuaciones/ValuacionRapida';
import ConciergeMenuPage from './pages/propietarios/concierge/ConciergeMenuPage';

import ValuadorDashboard from './pages/valuadores/Valuadordashboard';
import EditarPerfilValuador from './pages/valuadores/Editarperfilvaluador';
import ValuacionDetalle from './pages/valuadores/ValuacionDetalle';

import AdminDashboard from './pages/administrador/index';
import TerrenoPublicoPage from './pages/compartir/terreno/Terrenopublicopage';
import TeamPage from './pages/public/TeamPage';
// import CompradorDashboard from './pages/comprador/CompradorDashboard';
import ProveedorDashboard from './pages/provedor/ProveedorDashboard';

const queryClient = new QueryClient();

export default function App() {
	return (
		<QueryClientProvider client={queryClient}>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				<BrowserRouter>
					<AnalyticsTracker />
					<ScrollToTop />
					
					<Routes>
						{/* Públicas */}
						<Route path="/" element={<LandingPage />} />
						<Route path="/team" element={<TeamPage />} />
						<Route path="/login" element={
							<PublicRoute>
								<LoginPage />
							</PublicRoute>
						} />

						<Route path="/registro" element={
							<PublicRoute>
								<RegisterPage />
							</PublicRoute>
						} />

						<Route path="/compartir/terreno/:token/publico" element={
							<TerrenoPublicoPage />
						} />

						{/* Propietario */}
						<Route path="/propietario" element={
							<ProtectedRoute allowedRoles={['propietario']}>
								<PropietarioDashboard />
							</ProtectedRoute>
						} />
						<Route path="/propietario/editar-perfil" element={
							<ProtectedRoute allowedRoles={['propietario']}>
								<EditarPerfilPropietario />
							</ProtectedRoute>
						} />
						<Route path="/propietario/valuaciones" element={
							<ProtectedRoute allowedRoles={['propietario']}>
								<ValuacionesPage />
							</ProtectedRoute>
						} />
						<Route path="/propietario/registro-terreno" element={
							<ProtectedRoute allowedRoles={['propietario']}>
								<CrearTerreno />
							</ProtectedRoute>
						} />
						<Route path="/propietario/editar-terreno/:id" element={
							<ProtectedRoute allowedRoles={['propietario']}>
								<EditarTerreno />
							</ProtectedRoute>
						} />
						<Route path="/propietario/terreno/:id" element={
							<ProtectedRoute allowedRoles={['propietario']}>
								<DetalleTerreno />
							</ProtectedRoute>
						} />
						<Route path="/propietario/terreno/:idTerreno/evaluo/valuadores" element={
							<ProtectedRoute allowedRoles={['propietario']}>
								<ValuadoresGrid />
							</ProtectedRoute>
						} />
						<Route path="/propietario/terreno/:idTerreno/evaluo/rapida" element={
							<ProtectedRoute allowedRoles={['propietario']}>
								<ValuacionRapida />
							</ProtectedRoute>
						} />

						<Route path="/propietario/terreno/:id/concierge" element={
							<ProtectedRoute allowedRoles={['propietario']}>
								<ConciergeMenuPage />
							</ProtectedRoute>
						} />

						{/* Valuador */}
						<Route path="/valuador/*" element={
							<ProtectedRoute allowedRoles={['valuador']}>
								<ValuadorDashboard />
							</ProtectedRoute>
						} />
						<Route path="/valuador/editar-perfil" element={
							<ProtectedRoute allowedRoles={['valuador']}>
								<EditarPerfilValuador />
							</ProtectedRoute>
						} />
						<Route path="/valuador/valuacion/:id" element={
							<ProtectedRoute allowedRoles={['valuador']}>
								<ValuacionDetalle />
							</ProtectedRoute>
						} />

						{/* Comprador */}
						{/* <Route path="/comprador/*" element={
							<ProtectedRoute allowedRoles={['comprador']}>
								<CompradorDashboard />
							</ProtectedRoute>
						} /> */}

						{/* Proveedor */}
						<Route path="/proveedor" element={
							<ProtectedRoute allowedRoles={['proveedor']}>
								<ProveedorDashboard />
							</ProtectedRoute>
						} />

						{/* Admin */}
						<Route path="/administrador/*" element={
							<ProtectedRoute allowedRoles={['administrador']}>
								<AdminDashboard />
							</ProtectedRoute> 
						} />

						{/* Página de Terminos y condiciones */}
						<Route path="/terminos-y-condiciones" element={<TerminosCondiciones />} />

						{/* Catch-all para rutas no definidas */}
						<Route path="*" element={<NotFoundPage />} />
					</Routes>
				</BrowserRouter>
			</ThemeProvider>
		</QueryClientProvider>
	);
}