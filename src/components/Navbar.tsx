import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    ArrowUpRight,
    Building2,
    KeyRound,
    LogOut,
    UserRound
} from 'lucide-react';

import { usarAutenticacion } from '../context/ContextoAutenticacion';
import '../styles/navbar.css';

export default function Navbar() {
    const { usuario, cerrarSesion } = usarAutenticacion();
    const location = useLocation();

    const [cerrandoSesion, setCerrandoSesion] = useState(false);
    const [errorSesion, setErrorSesion] = useState('');

    const esInicio = location.pathname === '/';
    const esPropiedades = location.pathname === '/propiedades';

    useEffect(() => {
        if (!location.hash) return;

        const identificador = location.hash.substring(1);

        const frame = window.requestAnimationFrame(() => {
            const seccion = document.getElementById(identificador);

            if (seccion) {
                seccion.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });

        return () => {
            window.cancelAnimationFrame(frame);
        };
    }, [location.pathname, location.hash]);

    // CERRAR SESIÓN
    async function manejarCerrarSesion() {
        try {
            setCerrandoSesion(true);
            setErrorSesion('');

            await cerrarSesion();
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
            setErrorSesion('No se pudo cerrar la sesión.');
        } finally {
            setCerrandoSesion(false);
        }
    }

    return (
        <header className="inm-navbar">
            <div className="inm-navbar-contenido">

                {/* LOGOTIPO */}
                <Link to="/" className="inm-navbar-marca">
                    <span className="inm-navbar-icono">
                        <Building2 size={24} strokeWidth={1.7} />
                    </span>

                    <span className="inm-navbar-identidad">
                        <strong>INMOBILIA</strong>
                        <small>REAL ESTATE</small>
                    </span>
                </Link>

                {/* NAVEGACIÓN */}
                <nav
                    className="inm-navbar-enlaces"
                    aria-label="Navegación principal"
                >

                    <Link
                        to="/"
                        className={
                            esInicio
                                ? 'inm-enlace activo'
                                : 'inm-enlace'
                        }
                        aria-current={esInicio ? 'page' : undefined}
                    >
                        Inicio
                    </Link>

                    <Link
                        to="/propiedades"
                        className={
                            esPropiedades
                                ? 'inm-enlace activo'
                                : 'inm-enlace'
                        }
                        aria-current={esPropiedades ? 'page' : undefined}
                    >
                        Propiedades
                    </Link>

                    <Link
                        to="/#nosotros"
                        className="inm-enlace"
                    >
                        Nosotros
                    </Link>

                    <Link
                        to="/#servicios"
                        className="inm-enlace"
                    >
                        Servicios
                    </Link>

                    {usuario?.rol === 'administrador' && (
                        <Link
                            to="/panel-administrador"
                            className="inm-enlace"
                        >
                            Administración
                        </Link>
                    )}

                </nav>

                {/* ACCESO DE USUARIO */}
                <div className="inm-navbar-usuario">

                    {usuario ? (
                        <>
                            <div className="inm-navbar-perfil">
                                <UserRound size={17} />

                                <span title={usuario.nombre_completo}>
                                    {usuario.nombre_completo}
                                </span>
                            </div>

                            <button
                                type="button"
                                className="inm-navbar-salir"
                                onClick={manejarCerrarSesion}
                                disabled={cerrandoSesion}
                                title="Cerrar sesión"
                                aria-label="Cerrar sesión"
                            >
                                <LogOut size={17} />
                            </button>
                        </>
                    ) : (
                        <Link
                            to="/iniciar-sesion"
                            className="inm-navbar-cuenta"
                        >
                            <KeyRound size={16} />
                            Mi cuenta
                            <ArrowUpRight size={16} />
                        </Link>
                    )}

                </div>

            </div>

            {errorSesion && (
                <p className="inm-navbar-error" role="alert">
                    {errorSesion}
                </p>
            )}

        </header>
    );
}
