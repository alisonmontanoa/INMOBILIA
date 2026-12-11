import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
    Search,
    SlidersHorizontal,
    MapPin,
    BedDouble,
    Bath,
    Ruler,
    ArrowUpRight,
    ArrowRight,
    RefreshCw,
    X,
    House,
    Building2,
    Trees,
    ChevronDown
} from 'lucide-react';
import { obtenerPropiedades } from '../services/propiedades';
import type { Propiedad } from '../types/Propiedad';
import '../styles/propiedades.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';

export default function Propiedades() {
    const [parametrosBusqueda, setParametrosBusqueda] = useSearchParams();
    const tipoDesdeUrl = parametrosBusqueda.get('tipo');
    const tiposValidos = ['casa', 'departamento', 'terreno'];
    const tipoInicial = tiposValidos.includes(tipoDesdeUrl || '')
        ? tipoDesdeUrl!
        : 'todos';
    const [propiedades, setPropiedades] = useState<Propiedad[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [busqueda, setBusqueda] = useState('');
    const [tipoPropiedad, setTipoPropiedad] = useState(tipoInicial);
    const [tipoOperacion, setTipoOperacion] = useState('todos');
    const [estado, setEstado] = useState('disponible');

    useEffect(() => {
        const nuevoTipo = tiposValidos.includes(tipoDesdeUrl || '')
            ? tipoDesdeUrl!
            : 'todos';

        setTipoPropiedad(nuevoTipo);
    }, [tipoDesdeUrl]);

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

    useEffect(() => {
        cargarPropiedades();
    }, []);

    const propiedadesFiltradas = useMemo(() => {
        return propiedades.filter((propiedad) => {
            const texto = busqueda.toLowerCase().trim();

            const coincideBusqueda =
                propiedad.titulo.toLowerCase().includes(texto) ||
                propiedad.ubicacion.toLowerCase().includes(texto);

            const coincideTipo =
                tipoPropiedad === 'todos' ||
                propiedad.tipo_propiedad === tipoPropiedad;

            const coincideOperacion =
                tipoOperacion === 'todos' ||
                propiedad.tipo_operacion === tipoOperacion;

            const coincideEstado =
                estado === 'todos' ||
                propiedad.estado === estado;

            return (
                coincideBusqueda &&
                coincideTipo &&
                coincideOperacion &&
                coincideEstado
            );
        });
    }, [propiedades, busqueda, tipoPropiedad, tipoOperacion, estado]);

    function limpiarFiltros() {
        setBusqueda('');
        setTipoPropiedad('todos');
        setTipoOperacion('todos');
        setEstado('disponible');
    }

    function formatearPrecio(propiedad: Propiedad) {
        return new Intl.NumberFormat('es-BO', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(propiedad.precio);
    }

    function capitalizar(texto: string) {
        return texto.charAt(0).toUpperCase() + texto.slice(1);
    }

    return (
    <>
            <SEO
                titulo="Catálogo de propiedades"
                descripcion="Consulta el catálogo de propiedades disponibles en INMOBILIA."
                noIndex={true}
            />
        <main className="catalogo-premium">

            {/* NAVEGACIÓN PRINCIPAL */}
            <Navbar />

            {/* HERO */}
            <section className="catalogo-hero">
                <div className="catalogo-hero-fondo"></div>

                <div className="catalogo-hero-contenido">
                    <span className="catalogo-etiqueta">
                        <span></span>
                        ESPACIOS PARA VIVIR MEJOR
                    </span>

                    <h1>
                        Encuentra un lugar
                        <br />
                        <em>que se sienta como hogar.</em>
                    </h1>

                    <p>
                        Descubre propiedades seleccionadas para vivir,
                        invertir o comenzar una nueva etapa.
                    </p>

                    <a href="#catalogo" className="catalogo-hero-boton">
                        Explorar propiedades
                        <ArrowUpRight size={18} />
                    </a>
                </div>

                <div className="catalogo-hero-numero">
                    <strong>01</strong>
                    <span>/ EXPLORAR</span>
                </div>
            </section>

            {/* INTRODUCCIÓN */}
            <section className="catalogo-introduccion">
                <div>
                    <span className="catalogo-subtitulo">
                        NUESTRA COLECCIÓN
                    </span>

                    <h2>
                        Propiedades que
                        <br />
                        inspiran nuevas historias.
                    </h2>
                </div>

                <p>
                    Explora nuestra selección de casas, departamentos
                    y terrenos. Encuentra opciones para comprar o
                    alquilar de acuerdo con lo que estás buscando.
                </p>
            </section>

            {/* CATÁLOGO */}
            <section className="catalogo-principal" id="catalogo">

                <div className="catalogo-titulo-seccion">
                    <div>
                        <span className="catalogo-subtitulo">
                            ENCUENTRA TU ESPACIO
                        </span>

                        <h2>Explorar propiedades</h2>
                    </div>

                    <button
                        className="catalogo-actualizar"
                        type="button"
                        onClick={cargarPropiedades}
                        disabled={cargando}
                    >
                        <RefreshCw
                            size={16}
                            className={cargando ? 'icono-girando' : ''}
                        />
                        Actualizar
                    </button>
                </div>

                {/* FILTROS */}
                <div className="catalogo-filtros">

                    <div className="filtros-encabezado">
                        <div>
                            <SlidersHorizontal size={18} />
                            <strong>Filtrar propiedades</strong>
                        </div>

                        <button
                            type="button"
                            onClick={limpiarFiltros}
                        >
                            <X size={15} />
                            Limpiar filtros
                        </button>
                    </div>

                    <div className="filtros-campos">

                        <div className="filtro-busqueda">
                            <label htmlFor="busqueda">
                                Buscar propiedad
                            </label>

                            <div className="campo-busqueda">
                                <Search size={19} />

                                <input
                                    id="busqueda"
                                    type="search"
                                    placeholder="Título o ubicación..."
                                    value={busqueda}
                                    onChange={(evento) =>
                                        setBusqueda(evento.target.value)
                                    }
                                />
                            </div>
                        </div>

                        <div className="filtro-campo">
                            <label htmlFor="tipoPropiedad">
                                Tipo de propiedad
                            </label>

                            <div className="campo-select">
                                <select
                                    id="tipoPropiedad"
                                    value={tipoPropiedad}
                                    onChange={(evento) => {
                                        const nuevoTipo = evento.target.value;

                                        setTipoPropiedad(nuevoTipo);

                                        const nuevosParametros = new URLSearchParams(parametrosBusqueda);

                                        if (nuevoTipo === 'todos') {
                                            nuevosParametros.delete('tipo');
                                        } else {
                                            nuevosParametros.set('tipo', nuevoTipo);
                                        }

                                        setParametrosBusqueda(nuevosParametros, { replace: true });
                                    }}
                                >
                                    <option value="todos">Todos los tipos</option>
                                    <option value="casa">Casas</option>
                                    <option value="departamento">Departamentos</option>
                                    <option value="terreno">Terrenos</option>
                                </select>

                                <ChevronDown size={16} />
                            </div>
                        </div>

                        <div className="filtro-campo">
                            <label htmlFor="tipoOperacion">
                                Operación
                            </label>

                            <div className="campo-select">
                                <select
                                    id="tipoOperacion"
                                    value={tipoOperacion}
                                    onChange={(evento) =>
                                        setTipoOperacion(evento.target.value)
                                    }
                                >
                                    <option value="todos">Todas</option>
                                    <option value="venta">Comprar</option>
                                    <option value="alquiler">Alquilar</option>
                                </select>

                                <ChevronDown size={16} />
                            </div>
                        </div>

                        <div className="filtro-campo">
                            <label htmlFor="estado">
                                Estado
                            </label>

                            <div className="campo-select">
                                <select
                                    id="estado"
                                    value={estado}
                                    onChange={(evento) =>
                                        setEstado(evento.target.value)
                                    }
                                >
                                    <option value="disponible">Disponible</option>
                                    <option value="vendido">Vendido</option>
                                    <option value="alquilado">Alquilado</option>
                                    <option value="todos">Todos los estados</option>
                                </select>

                                <ChevronDown size={16} />
                            </div>
                        </div>

                    </div>
                </div>

                {/* RESULTADOS */}
                <div className="catalogo-resultados">
                    <div>
                        <span className="catalogo-subtitulo">
                            RESULTADOS DE BÚSQUEDA
                        </span>

                        <h3>
                            {propiedadesFiltradas.length} propiedades
                            <span> encontradas</span>
                        </h3>
                    </div>

                    <span className="catalogo-orden">
                        Colección INMOBILIA
                    </span>
                </div>

                {cargando && (
                    <div className="catalogo-mensaje">
                        <RefreshCw className="icono-girando" size={27} />
                        <h3>Cargando propiedades</h3>
                        <p>Estamos preparando nuestra colección para ti.</p>
                    </div>
                )}

                {error && (
                    <div className="catalogo-error" role="alert">
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={cargarPropiedades}
                        >
                            Intentar nuevamente
                        </button>
                    </div>
                )}

                {!cargando && !error && propiedadesFiltradas.length === 0 && (
                    <div className="catalogo-vacio">
                        <Search size={34} />

                        <h3>No encontramos propiedades</h3>

                        <p>
                            Intenta cambiar los filtros o utilizar
                            otras palabras para tu búsqueda.
                        </p>

                        <button
                            type="button"
                            onClick={limpiarFiltros}
                        >
                            Limpiar búsqueda
                        </button>
                    </div>
                )}

                {/* TARJETAS */}
                {!cargando && !error && propiedadesFiltradas.length > 0 && (
                    <div className="propiedades-grid">

                        {propiedadesFiltradas.map((propiedad) => (
                            <article
                                className="propiedad-card"
                                key={propiedad.id}
                            >
                                <div className="propiedad-imagen">

                                    {propiedad.imagen_url ? (
                                        <img
                                            src={propiedad.imagen_url}
                                            alt={`Fotografía de ${propiedad.titulo}`}
                                            loading="lazy"
                                        />
                                    ) : (
                                        <div className="propiedad-sin-imagen">
                                            <House size={45} />
                                            <span>Imagen no disponible</span>
                                        </div>
                                    )}

                                    <span className="propiedad-operacion">
                                        {propiedad.tipo_operacion === 'venta'
                                            ? 'EN VENTA'
                                            : 'EN ALQUILER'}
                                    </span>

                                    <span
                                        className={`propiedad-estado estado-${propiedad.estado}`}
                                    >
                                        {capitalizar(propiedad.estado)}
                                    </span>
                                </div>

                                <div className="propiedad-contenido">

                                    <span className="propiedad-categoria">
                                        {propiedad.tipo_propiedad === 'casa' && (
                                            <House size={14} />
                                        )}

                                        {propiedad.tipo_propiedad === 'departamento' && (
                                            <Building2 size={14} />
                                        )}

                                        {propiedad.tipo_propiedad === 'terreno' && (
                                            <Trees size={14} />
                                        )}

                                        {capitalizar(propiedad.tipo_propiedad)}
                                    </span>

                                    <h3>{propiedad.titulo}</h3>

                                    <p className="propiedad-ubicacion">
                                        <MapPin size={15} />
                                        {propiedad.ubicacion}
                                    </p>

                                    <div className="propiedad-caracteristicas">
                                        <span>
                                            <BedDouble size={17} />
                                            {propiedad.dormitorios} dorm.
                                        </span>

                                        <span>
                                            <Bath size={17} />
                                            {propiedad.banos} baños
                                        </span>

                                        <span>
                                            <Ruler size={17} />
                                            {propiedad.superficie_m2} m²
                                        </span>
                                    </div>

                                    <div className="propiedad-pie">
                                        <div className="propiedad-precio">
                                            <small>PRECIO</small>

                                            <strong>
                                                {propiedad.moneda === 'BOB'
                                                    ? 'Bs '
                                                    : 'US$ '}
                                                {formatearPrecio(propiedad)}
                                            </strong>
                                        </div>

                                        <Link
                                            to={`/propiedades/${propiedad.id}`}
                                            className="propiedad-ver"
                                            aria-label={`Ver detalles de ${propiedad.titulo}`}
                                        >
                                            <ArrowUpRight size={21} />
                                        </Link>
                                    </div>

                                </div>
                            </article>
                        ))}

                    </div>
                )}

            </section>

            {/* CIERRE */}
            <section className="catalogo-cierre">
                <div>
                    <span>INMOBILIA · REAL ESTATE</span>

                    <h2>
                        Tu próximo capítulo
                        <br />
                        comienza aquí.
                    </h2>
                </div>

                <Link to="/#contacto">
                    Contáctanos
                    <ArrowRight size={18} />
                </Link>
            </section>

            {/* PIE DE PÁGINA */}
            <Footer />

        </main>
    </>
    );
}
