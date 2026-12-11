import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowLeft,
    Building2,
    Search,
    House,
    MapPin,
    Pencil,
    Trash2,
    RefreshCw,
    Plus,
    Eye
} from 'lucide-react';
import FormularioPropiedad from '../components/propiedades/FormularioPropiedad';
import {
    obtenerPropiedades,
    eliminarPropiedad
} from '../services/propiedades';
import type { Propiedad } from '../types/Propiedad';
import '../styles/administrador.css';
import SEO from '../components/SEO';

export default function GestionPropiedades() {
    const [propiedades, setPropiedades] = useState<Propiedad[]>([]);
    const [propiedadEditar, setPropiedadEditar] =
        useState<Propiedad | null>(null);

    const [busqueda, setBusqueda] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('todos');
    const [mostrarFormulario, setMostrarFormulario] = useState(false);

    const [cargando, setCargando] = useState(true);
    const [eliminando, setEliminando] = useState<number | null>(null);
    const [error, setError] = useState('');

    async function cargarPropiedades() {
        try {
            setCargando(true);
            setError('');

            const datos = await obtenerPropiedades();
            setPropiedades(datos);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'No se pudieron cargar las propiedades.'
            );
        } finally {
            setCargando(false);
        }
    }

    async function manejarEliminacion(id: number) {
        const confirmar = window.confirm(
            '¿Estás seguro de que deseas eliminar esta propiedad?'
        );

        if (!confirmar) return;

        try {
            setError('');
            setEliminando(id);

            await eliminarPropiedad(id);

            if (propiedadEditar?.id === id) {
                setPropiedadEditar(null);
                setMostrarFormulario(false);
            }

            await cargarPropiedades();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'No se pudo eliminar la propiedad.'
            );
        } finally {
            setEliminando(null);
        }
    }

    function iniciarEdicion(propiedad: Propiedad) {
        setPropiedadEditar(propiedad);
        setMostrarFormulario(true);

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    function iniciarRegistro() {
        setPropiedadEditar(null);
        setMostrarFormulario(true);

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    function finalizarFormulario() {
        cargarPropiedades();
        setPropiedadEditar(null);
        setMostrarFormulario(false);
    }

    useEffect(() => {
        cargarPropiedades();
    }, []);

    const propiedadesFiltradas = useMemo(() => {
        return propiedades.filter((propiedad) => {
            const texto = busqueda.toLowerCase();

            const coincideBusqueda =
                propiedad.titulo.toLowerCase().includes(texto) ||
                propiedad.ubicacion.toLowerCase().includes(texto);

            const coincideEstado =
                filtroEstado === 'todos' ||
                propiedad.estado === filtroEstado;

            return coincideBusqueda && coincideEstado;
        });
    }, [propiedades, busqueda, filtroEstado]);

    const disponibles = propiedades.filter(
        (p) => p.estado === 'disponible'
    ).length;

    const vendidas = propiedades.filter(
        (p) => p.estado === 'vendido'
    ).length;

    const alquiladas = propiedades.filter(
        (p) => p.estado === 'alquilado'
    ).length;

    function formatearPrecio(propiedad: Propiedad) {
        return new Intl.NumberFormat('es-BO', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }).format(propiedad.precio);
    }

    return (
        <>
            <SEO
                titulo="Gestión de propiedades"
                descripcion="Administra, publica y organiza los inmuebles de INMOBILIA desde un solo lugar."
                noIndex={true}
            />

        <main className="admin-propiedades">

            <header className="admin-modulo-header">
                <Link to="/panel-administrador" className="admin-marca">
                    <Building2 size={25} />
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
                            ADMINISTRACIÓN DE INMUEBLES
                        </span>

                        <h1>Gestión de propiedades</h1>

                        <p>
                            Administra, publica y organiza los inmuebles
                            de INMOBILIA desde un solo lugar.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="admin-boton-principal"
                        onClick={iniciarRegistro}
                    >
                        <Plus size={18} />
                        Nueva propiedad
                    </button>
                </div>

                <section className="admin-estadisticas">

                    <article>
                        <span className="admin-estadistica-icono">
                            <House size={21} />
                        </span>
                        <div>
                            <small>Total de propiedades</small>
                            <strong>{propiedades.length}</strong>
                        </div>
                    </article>

                    <article>
                        <span className="admin-estadistica-icono">
                            <Eye size={21} />
                        </span>
                        <div>
                            <small>Disponibles</small>
                            <strong>{disponibles}</strong>
                        </div>
                    </article>

                    <article>
                        <span className="admin-estadistica-icono">
                            <Building2 size={21} />
                        </span>
                        <div>
                            <small>Vendidas</small>
                            <strong>{vendidas}</strong>
                        </div>
                    </article>

                    <article>
                        <span className="admin-estadistica-icono">
                            <MapPin size={21} />
                        </span>
                        <div>
                            <small>Alquiladas</small>
                            <strong>{alquiladas}</strong>
                        </div>
                    </article>

                </section>

                {mostrarFormulario && (
                    <section className="admin-formulario-contenedor">
                        <div className="admin-formulario-encabezado">
                            <div>
                                <span>GESTIÓN INMOBILIARIA</span>
                                <h2>
                                    {propiedadEditar
                                        ? 'Editar inmueble'
                                        : 'Registrar nueva propiedad'}
                                </h2>
                                <p>
                                    Completa la información del inmueble.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="admin-boton-secundario"
                                onClick={() => {
                                    setMostrarFormulario(false);
                                    setPropiedadEditar(null);
                                }}
                            >
                                Cancelar
                            </button>
                        </div>

                        <FormularioPropiedad
                            onGuardar={finalizarFormulario}
                            propiedadEditar={propiedadEditar}
                            onCancelarEdicion={() => {
                                setPropiedadEditar(null);
                                setMostrarFormulario(false);
                            }}
                        />
                    </section>
                )}

                <section className="admin-listado-propiedades">

                    <div className="admin-listado-titulo">
                        <div>
                            <h2>Propiedades registradas</h2>
                            <p>
                                Consulta y administra los inmuebles publicados.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="admin-boton-actualizar"
                            onClick={cargarPropiedades}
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
                                placeholder="Buscar por título o ubicación..."
                                value={busqueda}
                                onChange={(evento) =>
                                    setBusqueda(evento.target.value)
                                }
                            />
                        </div>

                        <select
                            value={filtroEstado}
                            onChange={(evento) =>
                                setFiltroEstado(evento.target.value)
                            }
                            aria-label="Filtrar por estado"
                        >
                            <option value="todos">Todos los estados</option>
                            <option value="disponible">Disponible</option>
                            <option value="vendido">Vendido</option>
                            <option value="alquilado">Alquilado</option>
                        </select>

                    </div>

                    {error && (
                        <div className="admin-mensaje-error" role="alert">
                            {error}
                        </div>
                    )}

                    {cargando ? (
                        <div className="admin-estado-vacio">
                            <RefreshCw className="admin-girando" size={28} />
                            <p>Cargando propiedades...</p>
                        </div>
                    ) : propiedadesFiltradas.length === 0 ? (
                        <div className="admin-estado-vacio">
                            <House size={42} />
                            <h3>No se encontraron propiedades</h3>
                            <p>
                                Prueba con otra búsqueda o registra un nuevo inmueble.
                            </p>
                        </div>
                    ) : (
                        <div className="admin-grid-propiedades">

                            {propiedadesFiltradas.map((propiedad) => (
                                <article
                                    className="admin-propiedad-card"
                                    key={propiedad.id}
                                >
                                    <div className="admin-propiedad-imagen">
                                        {propiedad.imagen_url ? (
                                            <img
                                                src={propiedad.imagen_url}
                                                alt={propiedad.titulo}
                                            />
                                        ) : (
                                            <div className="admin-sin-imagen">
                                                <House size={38} />
                                                <span>Sin fotografía</span>
                                            </div>
                                        )}

                                        <span
                                            className={`admin-estado-badge admin-estado-${propiedad.estado}`}
                                        >
                                            {propiedad.estado}
                                        </span>
                                    </div>

                                    <div className="admin-propiedad-info">

                                        <span className="admin-propiedad-tipo">
                                            {propiedad.tipo_propiedad} · {propiedad.tipo_operacion}
                                        </span>

                                        <h3>{propiedad.titulo}</h3>

                                        <p className="admin-propiedad-ubicacion">
                                            <MapPin size={15} />
                                            {propiedad.ubicacion}
                                        </p>

                                        <strong className="admin-propiedad-precio">
                                            {propiedad.moneda} {formatearPrecio(propiedad)}
                                        </strong>

                                        <div className="admin-propiedad-acciones">

                                            <Link
                                                to={`/propiedades/${propiedad.id}`}
                                                state={{ origen: 'administracion' }}
                                            >
                                                <Eye size={16} />
                                                Ver
                                            </Link>

                                            <button
                                                type="button"
                                                className="admin-accion-editar"
                                                onClick={() =>
                                                    iniciarEdicion(propiedad)
                                                }
                                            >
                                                <Pencil size={16} />
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                className="admin-accion-eliminar"
                                                onClick={() =>
                                                    manejarEliminacion(propiedad.id)
                                                }
                                                disabled={eliminando === propiedad.id}
                                            >
                                                <Trash2 size={16} />
                                                {eliminando === propiedad.id
                                                    ? 'Eliminando'
                                                    : 'Eliminar'}
                                            </button>

                                        </div>
                                    </div>
                                </article>
                            ))}

                        </div>
                    )}

                </section>

            </section>

            <footer className="admin-modulo-footer">
                © 2026 INMOBILIA · REAL ESTATE
            </footer>

        </main>
    </>
    );
}
