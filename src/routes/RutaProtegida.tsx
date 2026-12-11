import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { usarAutenticacion } from '../context/ContextoAutenticacion';

interface PropiedadesRutaProtegida {
    rolRequerido?: 'administrador' | 'invitado';
}

export default function RutaProtegida({
    rolRequerido
}: PropiedadesRutaProtegida) {

    const { usuario, cargando } = usarAutenticacion();
    const location = useLocation();

    if (cargando) {
        return (
            <main className="ruta-verificando">
                <p>Verificando permisos de acceso...</p>
            </main>
        );
    }

    if (!usuario) {
        return (
            <Navigate
                to="/iniciar-sesion"
                state={{ desde: location }}
                replace
            />
        );
    }

    if (
        rolRequerido === 'administrador' &&
        usuario.rol !== 'administrador'
    ) {
        return <Navigate to="/propiedades" replace />;
    }

    if (
        rolRequerido === 'invitado' &&
        usuario.rol !== 'invitado' &&
        usuario.rol !== 'administrador'
    ) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
