import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Building2,
    ArrowLeft,
    Mail,
    Phone,
    CalendarDays,
    MessageSquare,
    Trash2,
    RefreshCw,
    Inbox,
    Search,
    Filter,
    Clock3,
    CheckCircle2,
    CircleCheck,
    ArrowUpRight
} from 'lucide-react';

import {
    obtenerConsultas,
    actualizarEstadoConsulta,
    eliminarConsulta
} from '../services/consultas';

import type { Consulta } from '../services/consultas';
import '../styles/administrador.css';
import SEO from '../components/SEO';

type FiltroConsulta = 'todas' | Consulta['estado'];

export default function GestionConsultas() {
    const [consultas, setConsultas] = useState<Consulta[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [busqueda, setBusqueda] = useState('');
    const [filtro, setFiltro] = useState<FiltroConsulta>('todas');
    const [consultaActualizando, setConsultaActualizando] = useState<string | null>(null);

    async function cargarConsultas() {
        try {
            setCargando(true);
            setError('');

            const datos = await obtenerConsultas();
            setConsultas(datos);
        } catch (error) {
            console.error(error);
            setError('No se pudieron cargar las consultas.');
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargarConsultas();
    }, []);

    async function cambiarEstado(
        id: string,
        estado: Consulta['estado']
    ) {
        try {
            setError('');
            setConsultaActualizando(id);

            await actualizarEstadoConsulta(id, estado);

            setConsultas((anteriores) =>
                anteriores.map((consulta) =>
                    consulta.id === id
                        ? { ...consulta, estado }
                        : consulta
                )
            );
        } catch (error) {
            console.error(error);
            setError('No se pudo actualizar el estado de la consulta.');
        } finally {
            setConsultaActualizando(null);
        }
    }

    async function manejarEliminar(id: string) {
        const confirmar = window.confirm(
            '¿Estás seguro de que deseas eliminar esta consulta? Esta acción no se puede deshacer.'
        );

        if (!confirmar) return;

        try {
            setError('');

            await eliminarConsulta(id);

            setConsultas((anteriores) =>
                anteriores.filter((consulta) => consulta.id !== id)
            );
        } catch (error) {
            console.error(error);
            setError('No se pudo eliminar la consulta.');
        }
    }

    function formatearFecha(fecha: string) {
        const fechaValida = new Date(fecha);

        if (Number.isNaN(fechaValida.getTime())) {
            return 'Fecha no disponible';
        }

        return new Intl.DateTimeFormat('es-BO', {
            dateStyle: 'medium',
            timeStyle: 'short'
        }).format(fechaValida);
    }

    const pendientes = consultas.filter(
        (consulta) => consulta.estado === 'pendiente'
    ).length;

    const revisadas = consultas.filter(
        (consulta) => consulta.estado === 'revisada'
    ).length;

    const respondidas = consultas.filter(
        (consulta) => consulta.estado === 'respondida'
    ).length;

    const consultasFiltradas = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();

        return consultas.filter((consulta) => {
            const coincideBusqueda =
                !texto ||
                consulta.nombre_completo.toLowerCase().includes(texto) ||
                consulta.correo.toLowerCase().includes(texto) ||
                consulta.telefono.toLowerCase().includes(texto) ||
                consulta.mensaje.toLowerCase().includes(texto);

            const coincideEstado =
                filtro === 'todas' || consulta.estado === filtro;

            return coincideBusqueda && coincideEstado;
        });
    }, [consultas, busqueda, filtro]);

    return (
        <>
            <SEO
                titulo="Gestión de consultas"
                descripcion="Administra las consultas recibidas por los usuarios en INMOBILIA."
                noIndex={true}
            />

        <main className="admin-consultas admin-consultas-premium">

            <header className="consultas-navbar">
                <Link to="/panel-administrador" className="consultas-navbar-logo">
                    <Building2 size={25} strokeWidth={1.6} />

                    <span>
                        INMOBILIA
                        <small>ADMINISTRACIÓN</small>
                    </span>
                </Link>

                <Link to="/panel-administrador" className="consultas-navbar-regresar">
                    <ArrowLeft size={16} />
                    Volver al panel
                </Link>
            </header>

            <section className="admin-consultas-header">
                <div>
                    <span className="consultas-etiqueta">
                        INMOBILIA · ADMINISTRACIÓN
                    </span>

                    <h1>Consultas recibidas</h1>

                    <p>
                        Gestiona los mensajes y solicitudes de las personas
                        interesadas en nuestras propiedades.
                    </p>
                </div>
            </section>
            
            <section className="consultas-resumen consultas-resumen-premium">

                <article>
                    <span className="consultas-resumen-icono">
                        <MessageSquare size={21} />
                    </span>

                    <div>
                        <span>Total de consultas</span>
                        <strong>{consultas.length}</strong>
                        <small>Mensajes recibidos</small>
                    </div>
                </article>

                <article>
                    <span className="consultas-resumen-icono consultas-icono-pendiente">
                        <Clock3 size={21} />
                    </span>

                    <div>
                        <span>Pendientes</span>
                        <strong>{pendientes}</strong>
                        <small>Requieren atención</small>
                    </div>
                </article>

                <article>
                    <span className="consultas-resumen-icono consultas-icono-revisada">
                        <CheckCircle2 size={21} />
                    </span>

                    <div>
                        <span>Revisadas</span>
                        <strong>{revisadas}</strong>
                        <small>Mensajes revisados</small>
                    </div>
                </article>

                <article>
                    <span className="consultas-resumen-icono consultas-icono-respondida">
                        <CircleCheck size={21} />
                    </span>

                    <div>
                        <span>Respondidas</span>
                        <strong>{respondidas}</strong>
                        <small>Atención completada</small>
                    </div>
                </article>

            </section>

            <section className="consultas-bandeja">

                <div className="consultas-lista-encabezado">
                    <div>
                        <span className="consultas-seccion-etiqueta">
                            MENSAJERÍA
                        </span>

                        <h2>Bandeja de consultas</h2>

                        <p>
                            Revisa y administra las solicitudes recibidas.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={cargarConsultas}
                        disabled={cargando}
                        className="consultas-boton-actualizar"
                    >
                        <RefreshCw
                            size={16}
                            className={cargando ? 'consultas-girando' : ''}
                        />
                        Actualizar
                    </button>
                </div>

                <div className="consultas-herramientas">

                    <div className="consultas-busqueda">
                        <Search size={17} />

                        <input
                            type="search"
                            placeholder="Buscar por nombre, correo, teléfono o mensaje..."
                            value={busqueda}
                            onChange={(evento) => setBusqueda(evento.target.value)}
                        />
                    </div>

                    <div className="consultas-filtro">
                        <Filter size={16} />

                        <select
                            value={filtro}
                            onChange={(evento) =>
                                setFiltro(evento.target.value as FiltroConsulta)
                            }
                            aria-label="Filtrar consultas por estado"
                        >
                            <option value="todas">Todos los estados</option>
                            <option value="pendiente">Pendientes</option>
                            <option value="revisada">Revisadas</option>
                            <option value="respondida">Respondidas</option>
                        </select>
                    </div>

                </div>

                {error && (
                    <div className="consultas-error" role="alert">
                        {error}
                    </div>
                )}

                {!cargando && (
                    <p className="consultas-resultados">
                        {consultasFiltradas.length} resultado(s) encontrado(s)
                    </p>
                )}

                {cargando ? (
                    <div className="consultas-vacio">
                        <RefreshCw className="consultas-girando" size={28} />
                        <p>Cargando consultas...</p>
                    </div>
                ) : consultasFiltradas.length === 0 ? (
                    <div className="consultas-vacio consultas-vacio-premium">
                        <Inbox size={42} />

                        <h3>
                            {consultas.length === 0
                                ? 'Aún no hay consultas'
                                : 'No se encontraron resultados'}
                        </h3>

                        <p>
                            {consultas.length === 0
                                ? 'Cuando un visitante complete el formulario de contacto, su mensaje aparecerá aquí.'
                                : 'Prueba con otro término de búsqueda o cambia el filtro seleccionado.'}
                        </p>

                        {(busqueda || filtro !== 'todas') && (
                            <button
                                type="button"
                                onClick={() => {
                                    setBusqueda('');
                                    setFiltro('todas');
                                }}
                            >
                                Limpiar filtros
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="consultas-lista consultas-lista-premium">

                        {consultasFiltradas.map((consulta) => (
                            <article
                                className="consulta-card consulta-card-premium"
                                key={consulta.id}
                            >

                                <div className="consulta-card-cabecera">
                                    <div className="consulta-cliente">
                                        <span className="consulta-avatar">
                                            {consulta.nombre_completo
                                                .trim()
                                                .split(/\s+/)
                                                .slice(0, 2)
                                                .map((palabra) => palabra[0]?.toUpperCase())
                                                .join('')}
                                        </span>

                                        <div>
                                            <span className="consulta-tipo">
                                                {consulta.tipo_consulta.toUpperCase()}
                                            </span>

                                            <h3>{consulta.nombre_completo}</h3>
                                        </div>
                                    </div>

                                    <span className={`consulta-estado estado-${consulta.estado}`}>
                                        {consulta.estado}
                                    </span>
                                </div>

                                <div className="consulta-datos">
                                    <span>
                                        <Mail size={15} />
                                        <a href={`mailto:${consulta.correo}`}>
                                            {consulta.correo}
                                            <ArrowUpRight size={12} />
                                        </a>
                                    </span>

                                    <span>
                                        <Phone size={15} />
                                        <a href={`tel:${consulta.telefono}`}>
                                            {consulta.telefono}
                                            <ArrowUpRight size={12} />
                                        </a>
                                    </span>

                                    <span>
                                        <CalendarDays size={15} />
                                        {formatearFecha(consulta.fecha_creacion)}
                                    </span>
                                </div>

                                <div className="consulta-mensaje">
                                    <strong>Mensaje recibido</strong>
                                    <p>{consulta.mensaje}</p>
                                </div>

                                <div className="consulta-acciones">
                                    <div className="consulta-cambiar-estado">
                                        <label htmlFor={`estado-${consulta.id}`}>
                                            Estado de la consulta
                                        </label>

                                        <select
                                            id={`estado-${consulta.id}`}
                                            value={consulta.estado}
                                            disabled={consultaActualizando === consulta.id}
                                            onChange={(evento) =>
                                                cambiarEstado(
                                                    consulta.id,
                                                    evento.target.value as Consulta['estado']
                                                )
                                            }
                                        >
                                            <option value="pendiente">Pendiente</option>
                                            <option value="revisada">Revisada</option>
                                            <option value="respondida">Respondida</option>
                                        </select>

                                        {consultaActualizando === consulta.id && (
                                            <small>Actualizando...</small>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        className="consulta-eliminar"
                                        onClick={() => manejarEliminar(consulta.id)}
                                        aria-label={`Eliminar consulta de ${consulta.nombre_completo}`}
                                    >
                                        <Trash2 size={16} />
                                        Eliminar
                                    </button>
                                </div>

                            </article>
                        ))}

                    </div>
                )}

            </section>

            <footer className="consultas-pie">
                <span>INMOBILIA</span>
                <p>Administración de mensajes y solicitudes</p>
            </footer>

        </main>
    </>
    );
}
