import { Link } from 'react-router-dom';
import {
    Building2,
    Users,
    MessageSquare,
    House,
    LogOut,
    ArrowRight,
    LayoutDashboard,
    ShieldCheck,
    ExternalLink
} from 'lucide-react';

import { usarAutenticacion } from '../context/ContextoAutenticacion';
import '../styles/administrador.css';
import SEO from '../components/SEO';

export default function PanelAdministrador() {
    const { usuario, cerrarSesion } = usarAutenticacion();

    async function manejarCerrarSesion() {
        await cerrarSesion();
    }

    const nombreAdministrador =
        usuario?.nombre_completo?.trim() || 'Administrador';

    const iniciales = nombreAdministrador
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((palabra) => palabra.charAt(0).toUpperCase())
        .join('');

    return (
        <>
            <SEO
                titulo="Panel de administración"
                descripcion="Accede al panel de administración de INMOBILIA para gestionar propiedades, usuarios y consultas."
                noIndex={true}
            />

        <main className="panel-admin-premium">

            <header className="panel-admin-header">
                <Link to="/" className="panel-admin-logo">
                    <Building2 size={27} strokeWidth={1.6} />

                    <span>
                        INMOBILIA
                        <small>GESTIÓN INMOBILIARIA</small>
                    </span>
                </Link>

                <div className="panel-admin-header-derecha">
                    <Link
                        to="/"
                        className="panel-admin-ver-sitio"
                    >
                        <ExternalLink size={15} />
                        Ver sitio web
                    </Link>

                    <button
                        type="button"
                        onClick={manejarCerrarSesion}
                        className="panel-admin-salir"
                    >
                        <LogOut size={16} />
                        Cerrar sesión
                    </button>
                </div>
            </header>

            <section className="panel-admin-contenido">

                <div className="panel-admin-superior">
                    <div>
                        <span className="panel-admin-etiqueta">
                            <LayoutDashboard size={14} />
                            ESPACIO DE ADMINISTRACIÓN
                        </span>

                        <h1>Panel de administración</h1>

                        <p className="panel-admin-descripcion">
                            Gestiona las propiedades, usuarios y consultas
                            de tu plataforma desde un solo lugar.
                        </p>
                    </div>

                    <div className="panel-admin-perfil">
                        <div className="panel-admin-avatar">
                            {iniciales}
                        </div>

                        <div>
                            <span>SESIÓN ACTIVA</span>
                            <strong>{nombreAdministrador}</strong>
                            <small>
                                <ShieldCheck size={13} />
                                Administrador
                            </small>
                        </div>
                    </div>
                </div>

                <div className="panel-admin-separador" />

                <div className="panel-admin-modulos-titulo">
                    <div>
                        <span>HERRAMIENTAS</span>
                        <h2>Administración de la plataforma</h2>
                    </div>

                    <p>Selecciona un módulo para continuar.</p>
                </div>

                <div className="panel-admin-grid">

                    <Link
                        to="/gestion-propiedades"
                        className="panel-admin-card panel-admin-card-propiedades"
                    >
                        <div className="panel-admin-card-superior">
                            <span className="panel-admin-card-icono">
                                <House size={25} strokeWidth={1.6} />
                            </span>

                            <span className="panel-admin-card-numero">
                                01
                            </span>
                        </div>

                        <div className="panel-admin-card-contenido">
                            <span className="panel-admin-card-categoria">
                                INVENTARIO INMOBILIARIO
                            </span>

                            <h2>Gestionar propiedades</h2>

                            <p>
                                Registra nuevas propiedades, modifica sus
                                características y administra las publicaciones
                                disponibles en INMOBILIA.
                            </p>
                        </div>

                        <span className="panel-admin-card-enlace">
                            Administrar propiedades
                            <ArrowRight size={17} />
                        </span>
                    </Link>

                    <Link
                        to="/gestion-usuarios"
                        className="panel-admin-card panel-admin-card-usuarios"
                    >
                        <div className="panel-admin-card-superior">
                            <span className="panel-admin-card-icono">
                                <Users size={25} strokeWidth={1.6} />
                            </span>

                            <span className="panel-admin-card-numero">
                                02
                            </span>
                        </div>

                        <div className="panel-admin-card-contenido">
                            <span className="panel-admin-card-categoria">
                                CONTROL DE ACCESOS
                            </span>

                            <h2>Gestionar usuarios</h2>

                            <p>
                                Consulta las cuentas registradas, revisa
                                la información de los usuarios y administra
                                sus permisos dentro de la plataforma.
                            </p>
                        </div>

                        <span className="panel-admin-card-enlace">
                            Administrar usuarios
                            <ArrowRight size={17} />
                        </span>
                    </Link>

                    <Link
                        to="/gestion-consultas"
                        className="panel-admin-card panel-admin-card-consultas"
                    >
                        <div className="panel-admin-card-superior">
                            <span className="panel-admin-card-icono">
                                <MessageSquare size={25} strokeWidth={1.6} />
                            </span>

                            <span className="panel-admin-card-numero">
                                03
                            </span>
                        </div>

                        <div className="panel-admin-card-contenido">
                            <span className="panel-admin-card-categoria">
                                ATENCIÓN AL CLIENTE
                            </span>

                            <h2>Consultas recibidas</h2>

                            <p>
                                Revisa los mensajes de los interesados,
                                consulta sus datos de contacto y actualiza
                                el estado de cada solicitud.
                            </p>
                        </div>

                        <span className="panel-admin-card-enlace">
                            Revisar consultas
                            <ArrowRight size={17} />
                        </span>
                    </Link>

                </div>

                <div className="panel-admin-acceso-publico">
                    <div className="panel-admin-acceso-icono">
                        <Building2 size={22} />
                    </div>

                    <div>
                        <strong>Vista pública de INMOBILIA</strong>
                        <p>
                            Consulta cómo se visualiza la plataforma
                            para los visitantes.
                        </p>
                    </div>

                    <Link to="/propiedades">
                        Explorar propiedades
                        <ArrowRight size={16} />
                    </Link>
                </div>

            </section>

            <footer className="panel-admin-footer">
                <span>INMOBILIA</span>
                <p>© 2026 · Plataforma de gestión inmobiliaria</p>
                <small>Panel administrativo</small>
            </footer>

        </main>
    </>        
    );
}
