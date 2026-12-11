import { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import {
    obtenerPropiedadPorId,
    obtenerImagenesPropiedad
} from '../services/propiedades';
import type {
    Propiedad,
    ImagenPropiedad
} from '../types/Propiedad';
import '../styles/detalle-propiedad.css';
import SEO from '../components/SEO';

export default function DetallePropiedad() {
    const { id } = useParams();
    const location = useLocation();
    const vieneDeAdministracion =
        location.state?.origen === 'administracion';
    const rutaRegreso = vieneDeAdministracion
        ? '/gestion-propiedades'
        : '/propiedades';
    const textoRegreso = vieneDeAdministracion
        ? 'Volver a gestión de propiedades'
        : 'Volver al catálogo';
    const [propiedad, setPropiedad] = useState<Propiedad | null>(null);
    const [imagenes, setImagenes] = useState<ImagenPropiedad[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [imagenActiva, setImagenActiva] = useState(0);
    const [visorAbierto, setVisorAbierto] = useState(false);

    useEffect(() => {
        async function cargarDetalle() {
            try {
                setCargando(true);
                setError('');

                const identificador = Number(id);

                if (
                    !id ||
                    !Number.isSafeInteger(identificador) ||
                    identificador <= 0
                ) {
                    throw new Error(
                        'El identificador de la propiedad no es válido.'
                    );
                }

                const datos = await obtenerPropiedadPorId(identificador);
                const fotos = await obtenerImagenesPropiedad(identificador);

                setPropiedad(datos);
                setImagenes(fotos);
                setImagenActiva(0);

            } catch (error) {
                setError(
                    error instanceof Error
                        ? error.message
                        : 'No se pudo cargar la propiedad.'
                );
            } finally {
                setCargando(false);
            }
        }

        cargarDetalle();
    }, [id]);

    const fotografias = [
        ...(propiedad?.imagen_url
            ? [propiedad.imagen_url]
            : []),
        ...imagenes
            .map((imagen) => imagen.imagen_url)
            .filter((url) => url && url !== propiedad?.imagen_url)
    ];

    function mostrarImagenAnterior() {
        setImagenActiva((actual) =>
            actual === 0 ? fotografias.length - 1 : actual - 1
        );
    }

    function mostrarImagenSiguiente() {
        setImagenActiva((actual) =>
            actual === fotografias.length - 1 ? 0 : actual + 1
        );
    }

    if (cargando) {
        return (
            <main className="detalle-cargando">
                <div className="detalle-spinner" />
                <p>Cargando información de la propiedad...</p>
            </main>
        );
    }

    if (error || !propiedad) {
        return (
            <main className="detalle-error">
                <h1>Detalle de propiedad</h1>
                <p role="alert">
                    {error || 'Propiedad no encontrada.'}
                </p>
                <Link to={rutaRegreso} className="detalle-volver">
                    {textoRegreso}
                </Link>
            </main>
        );
    }

    return (
        <>
        <SEO
            titulo="Detalle de propiedad"
            descripcion="Consulta las características, imágenes y detalles de una propiedad en INMOBILIA."
            noIndex={true}
        />
    
        <main className="detalle-pagina">
            <div className="detalle-contenedor">

                <Link to={rutaRegreso} className="detalle-regresar">
                    <span aria-hidden="true">←</span>
                    {textoRegreso}
                </Link>

                <div className="detalle-encabezado">
                    <div>
                        <span className="detalle-etiqueta">
                            INMOBILIA / PROPIEDADES
                        </span>

                        <h1>{propiedad.titulo}</h1>

                        <p className="detalle-ubicacion">
                            <span aria-hidden="true">⌖</span>
                            {propiedad.ubicacion}
                        </p>
                    </div>

                    <span className={`detalle-estado estado-${propiedad.estado}`}>
                        {propiedad.estado}
                    </span>
                </div>

                <section className="detalle-galeria" aria-label="Galería de fotografías">

                    {fotografias.length > 0 ? (
                        <>
                            <button
                                type="button"
                                className="detalle-imagen-principal"
                                onClick={() => setVisorAbierto(true)}
                                aria-label="Ampliar fotografía principal"
                            >
                                <img
                                    src={fotografias[imagenActiva]}
                                    alt={`${propiedad.titulo} - fotografía ${imagenActiva + 1}`}
                                />

                                <span className="detalle-ampliar">
                                    ⛶ Ampliar fotografía
                                </span>
                            </button>

                            <div className="detalle-miniaturas">
                                {fotografias.slice(0, 4).map((url, indice) => (
                                    <button
                                        type="button"
                                        key={`${url}-${indice}`}
                                        className={`detalle-miniatura ${
                                            imagenActiva === indice
                                                ? 'miniatura-activa'
                                                : ''
                                        }`}
                                        onClick={() => setImagenActiva(indice)}
                                        aria-label={`Ver fotografía ${indice + 1}`}
                                    >
                                        <img
                                            src={url}
                                            alt={`Vista ${indice + 1} de ${propiedad.titulo}`}
                                        />

                                        {indice === 3 && fotografias.length > 4 && (
                                            <span className="detalle-mas-fotos">
                                                +{fotografias.length - 4}
                                            </span>
                                        )}
                                    </button>
                                ))}

                                {fotografias.length > 1 && (
                                    <button
                                        type="button"
                                        className="detalle-ver-todas"
                                        onClick={() => setVisorAbierto(true)}
                                    >
                                        Ver todas las fotografías
                                        <span>{fotografias.length} fotos</span>
                                    </button>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="detalle-sin-imagen">
                            <span aria-hidden="true">⌂</span>
                            <p>Esta propiedad todavía no tiene fotografías.</p>
                        </div>
                    )}
                </section>

                <div className="detalle-contenido">

                    <section className="detalle-informacion">
                        <div className="detalle-tipo-operacion">
                            {propiedad.tipo_operacion === 'venta'
                                ? 'EN VENTA'
                                : 'EN ALQUILER'}
                            <span>·</span>
                            {propiedad.tipo_propiedad}
                        </div>

                        <h2>Acerca de esta propiedad</h2>

                        <p className="detalle-descripcion">
                            {propiedad.descripcion}
                        </p>

                        <h2 className="detalle-titulo-caracteristicas">
                            Características principales
                        </h2>

                        <div className="detalle-caracteristicas">
                            <div className="detalle-caracteristica">
                                <span aria-hidden="true">⌂</span>
                                <div>
                                    <strong>{propiedad.tipo_propiedad}</strong>
                                    <small>Tipo de propiedad</small>
                                </div>
                            </div>

                            <div className="detalle-caracteristica">
                                <span aria-hidden="true">▦</span>
                                <div>
                                    <strong>{propiedad.dormitorios}</strong>
                                    <small>Dormitorios</small>
                                </div>
                            </div>

                            <div className="detalle-caracteristica">
                                <span aria-hidden="true">◫</span>
                                <div>
                                    <strong>{propiedad.banos}</strong>
                                    <small>Baños</small>
                                </div>
                            </div>

                            <div className="detalle-caracteristica">
                                <span aria-hidden="true">↔</span>
                                <div>
                                    <strong>{propiedad.superficie_m2 ?? '—'} m²</strong>
                                    <small>Superficie</small>
                                </div>
                            </div>
                        </div>
                    </section>

                    <aside className="detalle-panel-precio">
                        <span className="detalle-panel-etiqueta">
                            PRECIO DE LA PROPIEDAD
                        </span>

                        <p className="detalle-precio">
                            {propiedad.moneda}{' '}
                            {Number(propiedad.precio).toLocaleString('es-BO')}
                        </p>

                        <div className="detalle-separador" />

                        <p className="detalle-panel-ubicacion">
                            <strong>Ubicación</strong>
                            {propiedad.ubicacion}
                        </p>

                        <p className="detalle-panel-ubicacion">
                            <strong>Operación</strong>
                            {propiedad.tipo_operacion}
                        </p>

                        <p className="detalle-panel-ubicacion">
                            <strong>Estado</strong>
                            {propiedad.estado}
                        </p>
                    </aside>
                </div>

                <div className="detalle-pie">
                    <p>Encuentra el espacio ideal para tu próximo proyecto de vida.</p>

                    <Link to={rutaRegreso}>
                        {vieneDeAdministracion
                            ? 'Volver a gestión de propiedades'
                            : 'Explorar más propiedades'}
                    </Link>
                </div>
            </div>

            {visorAbierto && fotografias.length > 0 && (
                <div
                    className="detalle-visor"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Galería de fotografías"
                    onClick={() => setVisorAbierto(false)}
                >
                    <button
                        type="button"
                        className="visor-cerrar"
                        onClick={() => setVisorAbierto(false)}
                        aria-label="Cerrar galería"
                    >
                        ×
                    </button>

                    <button
                        type="button"
                        className="visor-flecha visor-anterior"
                        onClick={(evento) => {
                            evento.stopPropagation();
                            mostrarImagenAnterior();
                        }}
                        aria-label="Fotografía anterior"
                    >
                        ‹
                    </button>

                    <div
                        className="visor-contenido"
                        onClick={(evento) => evento.stopPropagation()}
                    >
                        <img
                            src={fotografias[imagenActiva]}
                            alt={`${propiedad.titulo} - fotografía ${imagenActiva + 1}`}
                        />

                        <p>
                            {imagenActiva + 1} / {fotografias.length}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="visor-flecha visor-siguiente"
                        onClick={(evento) => {
                            evento.stopPropagation();
                            mostrarImagenSiguiente();
                        }}
                        aria-label="Fotografía siguiente"
                    >
                        ›
                    </button>
                </div>
            )}
        </main>
    </>
    );
}
