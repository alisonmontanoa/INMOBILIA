import { useEffect } from 'react';
import {
    BrowserRouter,
    Routes,
    Route,
    useLocation
} from 'react-router-dom';

import Inicio from '../pages/Inicio';
import IniciarSesion from '../pages/IniciarSesion';
import Propiedades from '../pages/Propiedades';
import DetallePropiedad from '../pages/DetallePropiedad';
import PanelAdministrador from '../pages/PanelAdministrador';
import GestionPropiedades from '../pages/GestionPropiedades';
import GestionUsuarios from '../pages/GestionUsuarios';
import GestionConsultas from '../pages/GestionConsultas';
import RegistroUsuario from '../pages/RegistroUsuario';
import NoEncontrado from '../pages/NoEncontrado';

import RutaProtegida from './RutaProtegida';

function RestaurarDesplazamiento() {
    const location = useLocation();

    useEffect(() => {
        if (location.hash) return;

        window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'instant'
        });
    }, [location.pathname, location.search, location.hash]);

    return null;
}

export default function Enrutador() {
    return (
        <BrowserRouter>
            <RestaurarDesplazamiento />

            <Routes>

                {/* PÁGINAS PÚBLICAS */}
                <Route path="/" element={<Inicio />} />

                <Route
                    path="/iniciar-sesion"
                    element={<IniciarSesion />}
                />

                <Route
                    path="/registro"
                    element={<RegistroUsuario />}
                />

                {/* CATÁLOGO: INVITADO Y ADMINISTRADOR */}
                <Route element={<RutaProtegida rolRequerido="invitado" />}>
                    <Route
                        path="/propiedades"
                        element={<Propiedades />}
                    />

                    <Route
                        path="/propiedades/:id"
                        element={<DetallePropiedad />}
                    />
                </Route>

                {/* ADMINISTRACIÓN: SOLO ADMINISTRADOR */}
                <Route element={<RutaProtegida rolRequerido="administrador" />}>
                    <Route
                        path="/panel-administrador"
                        element={<PanelAdministrador />}
                    />

                    <Route
                        path="/gestion-propiedades"
                        element={<GestionPropiedades />}
                    />

                    <Route
                        path="/gestion-usuarios"
                        element={<GestionUsuarios />}
                    />

                    <Route
                        path="/gestion-consultas"
                        element={<GestionConsultas />}
                    />
                </Route>

                {/* PÁGINA 404 */}
                <Route path="*" element={<NoEncontrado />} />

            </Routes>
        </BrowserRouter>
    );
}
