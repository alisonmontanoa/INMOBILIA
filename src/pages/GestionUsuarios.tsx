import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowLeft,
    Users,
    Search,
    ShieldCheck,
    UserRound,
    RefreshCw,
    Mail,
    CalendarDays,
    LockKeyhole
} from 'lucide-react';
import {
    obtenerUsuarios,
    actualizarRolUsuario
} from '../services/usuarios';
import type { Usuario } from '../types/Usuario';
import { usarAutenticacion } from '../context/ContextoAutenticacion';
import '../styles/administrador.css';
import SEO from '../components/SEO';

export default function GestionUsuarios() {
    const { usuario } = usarAutenticacion();

    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [usuarioActualizando, setUsuarioActualizando] =
        useState<string | null>(null);

    const [busqueda, setBusqueda] = useState('');
    const [filtroRol, setFiltroRol] = useState('todos');

    async function cargarUsuarios() {
        try {
            setCargando(true);
            setError('');

            const datos = await obtenerUsuarios();
            setUsuarios(datos);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'No se pudieron cargar los usuarios.'
            );
        } finally {
            setCargando(false);
        }
    }

    async function cambiarRol(
        id: string,
        nuevoRol: 'administrador' | 'invitado'
    ) {
        if (id === usuario?.id) {
            setError('No puedes cambiar tu propio rol.');
            return;
        }

        try {
            setError('');
            setMensaje('');
            setUsuarioActualizando(id);

            await actualizarRolUsuario(id, nuevoRol);

            setMensaje('Rol de usuario actualizado correctamente.');
            await cargarUsuarios();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'No se pudo actualizar el rol.'
            );
        } finally {
            setUsuarioActualizando(null);
        }
    }

    useEffect(() => {
        cargarUsuarios();
    }, []);

    const usuariosFiltrados = useMemo(() => {
        return usuarios.filter((elemento) => {
            const texto = busqueda.toLowerCase();

            const coincideBusqueda =
                (elemento.nombre_completo || '').toLowerCase().includes(texto) ||
                elemento.correo.toLowerCase().includes(texto);

            const coincideRol =
                filtroRol === 'todos' || elemento.rol === filtroRol;

            return coincideBusqueda && coincideRol;
        });
    }, [usuarios, busqueda, filtroRol]);

    const totalAdministradores = usuarios.filter(
        (elemento) => elemento.rol === 'administrador'
    ).length;

    const totalInvitados = usuarios.filter(
        (elemento) => elemento.rol === 'invitado'
    ).length;

    function formatearFecha(fecha: string) {
        if (!fecha) return 'No disponible';

        return new Date(fecha).toLocaleDateString('es-BO', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    }

    function iniciales(nombre: string) {
        return (nombre || 'U')
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((parte) => parte.charAt(0).toUpperCase())
            .join('');
    }

    return (
    <>
        <SEO
            titulo="Gestión de usuarios"
            descripcion="Administra las cuentas y los niveles de acceso de los usuarios registrados en INMOBILIA."
            noIndex={true}
        />
        <main className="admin-propiedades admin-usuarios">

            <header className="admin-modulo-header">
                <Link to="/panel-administrador" className="admin-marca">
                    <Users size={25} />
                    <span>
                        INMOBILIA
                        <small>ADMINISTRACIÓN</small>
                    </span>
                </Link>

                <Link
                    to="/panel-administrador"
                    className="admin-volver"
                >
                    <ArrowLeft size={17} />
                    Volver al panel
                </Link>
            </header>

            <section className="admin-modulo-contenido">

                <div className="admin-modulo-titulo">
                    <div>
                        <span className="admin-modulo-etiqueta">
                            CONTROL DE ACCESOS
                        </span>

                        <h1>Gestión de usuarios</h1>

                        <p>
                            Administra las cuentas y los niveles de acceso
                            de los usuarios registrados en INMOBILIA.
                        </p>
                    </div>
                </div>

                <section className="admin-estadisticas">

                    <article>
                        <span className="admin-estadistica-icono">
                            <Users size={21} />
                        </span>
                        <div>
                            <small>Usuarios registrados</small>
                            <strong>{usuarios.length}</strong>
                        </div>
                    </article>

                    <article>
                        <span className="admin-estadistica-icono">
                            <ShieldCheck size={21} />
                        </span>
                        <div>
                            <small>Administradores</small>
                            <strong>{totalAdministradores}</strong>
                        </div>
                    </article>

                    <article>
                        <span className="admin-estadistica-icono">
                            <UserRound size={21} />
                        </span>
                        <div>
                            <small>Usuarios invitados</small>
                            <strong>{totalInvitados}</strong>
                        </div>
                    </article>

                    <article>
                        <span className="admin-estadistica-icono">
                            <LockKeyhole size={21} />
                        </span>
                        <div>
                            <small>Tu sesión</small>
                            <strong className="admin-sesion-activa">
                                Activa
                            </strong>
                        </div>
                    </article>

                </section>

                <section className="admin-listado-propiedades">

                    <div className="admin-listado-titulo">
                        <div>
                            <h2>Directorio de usuarios</h2>
                            <p>
                                Consulta las cuentas y administra sus permisos.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="admin-boton-actualizar"
                            onClick={cargarUsuarios}
                            disabled={cargando}
                        >
                            <RefreshCw size={16} />
                            Actualizar
                        </button>
                    </div>

                    <div className="admin-filtros">

                        <div className="admin-buscador">
                            <Search size={19} />
                            <input
                                type="search"
                                placeholder="Buscar por nombre o correo..."
                                value={busqueda}
                                onChange={(evento) =>
                                    setBusqueda(evento.target.value)
                                }
                            />
                        </div>

                        <select
                            value={filtroRol}
                            onChange={(evento) =>
                                setFiltroRol(evento.target.value)
                            }
                            aria-label="Filtrar usuarios por rol"
                        >
                            <option value="todos">Todos los roles</option>
                            <option value="administrador">Administradores</option>
                            <option value="invitado">Invitados</option>
                        </select>

                    </div>

                    {error && (
                        <div className="admin-mensaje-error" role="alert">
                            {error}
                        </div>
                    )}

                    {mensaje && (
                        <div className="admin-usuarios-mensaje" role="status">
                            {mensaje}
                        </div>
                    )}

                    {cargando ? (
                        <div className="admin-estado-vacio">
                            <RefreshCw
                                className="admin-girando"
                                size={28}
                            />
                            <p>Cargando usuarios...</p>
                        </div>
                    ) : usuariosFiltrados.length === 0 ? (
                        <div className="admin-estado-vacio">
                            <Users size={42} />
                            <h3>No se encontraron usuarios</h3>
                            <p>
                                Prueba con otro nombre, correo o filtro.
                            </p>
                        </div>
                    ) : (
                        <div className="admin-usuarios-tabla-contenedor">
                            <table className="admin-usuarios-tabla">
                                <thead>
                                    <tr>
                                        <th>Usuario</th>
                                        <th>Correo electrónico</th>
                                        <th>Fecha de registro</th>
                                        <th>Rol y permisos</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {usuariosFiltrados.map((elemento) => (
                                        <tr key={elemento.id}>
                                            <td>
                                                <div className="admin-usuario-identidad">
                                                    <span className="admin-usuario-avatar">
                                                        {iniciales(
                                                            elemento.nombre_completo
                                                        )}
                                                    </span>

                                                    <div>
                                                        <strong>
                                                            {elemento.nombre_completo ||
                                                                'Usuario sin nombre'}
                                                        </strong>

                                                        {elemento.id === usuario?.id && (
                                                            <small>
                                                                Tu cuenta
                                                            </small>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="admin-usuario-correo">
                                                    <Mail size={15} />
                                                    {elemento.correo}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="admin-usuario-fecha">
                                                    <CalendarDays size={15} />
                                                    {formatearFecha(
                                                        elemento.fecha_creacion
                                                    )}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="admin-usuario-control-rol">
                                                    {elemento.id === usuario?.id ? (
                                                        <span className="admin-usuario-rol admin-rol-propio">
                                                            <ShieldCheck size={15} />
                                                            {elemento.rol}
                                                        </span>
                                                    ) : (
                                                        <>
                                                            <span
                                                                className={`admin-usuario-rol ${
                                                                    elemento.rol === 'administrador'
                                                                        ? 'admin-rol-administrador'
                                                                        : 'admin-rol-invitado'
                                                                }`}
                                                            >
                                                                {elemento.rol === 'administrador'
                                                                    ? <ShieldCheck size={15} />
                                                                    : <UserRound size={15} />
                                                                }
                                                                {elemento.rol}
                                                            </span>

                                                            <select
                                                                value={elemento.rol}
                                                                disabled={
                                                                    usuarioActualizando === elemento.id
                                                                }
                                                                onChange={(evento) =>
                                                                    cambiarRol(
                                                                        elemento.id,
                                                                        evento.target.value as
                                                                            | 'administrador'
                                                                            | 'invitado'
                                                                    )
                                                                }
                                                                aria-label={`Cambiar rol de ${elemento.nombre_completo}`}
                                                            >
                                                                <option value="administrador">
                                                                    Administrador
                                                                </option>
                                                                <option value="invitado">
                                                                    Invitado
                                                                </option>
                                                            </select>

                                                            {usuarioActualizando === elemento.id && (
                                                                <small>
                                                                    Actualizando...
                                                                </small>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {!cargando && usuariosFiltrados.length > 0 && (
                        <p className="admin-usuarios-total">
                            Mostrando {usuariosFiltrados.length} de {usuarios.length} usuarios
                        </p>
                    )}

                </section>

                <div className="admin-usuarios-nota">
                    <LockKeyhole size={18} />
                    <p>
                        <strong>Seguridad:</strong> tu propia cuenta no puede
                        cambiar de rol desde esta pantalla. Los cambios de
                        permisos se aplican mediante las políticas de acceso
                        configuradas en Supabase.
                    </p>
                </div>

            </section>

            <footer className="admin-modulo-footer">
                © 2026 INMOBILIA · REAL ESTATE
            </footer>

        </main>
    </>
    );
}
