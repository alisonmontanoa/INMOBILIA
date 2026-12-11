import {
    useEffect,
    useState,
    type FormEvent,
    type ChangeEvent
} from 'react';

import {
    registrarPropiedad,
    actualizarPropiedad,
    subirImagenPropiedad,
    registrarImagenesPropiedad,
    obtenerImagenesPropiedad
} from '../../services/propiedades';

import { supabase } from '../../services/supabase';

import type {
    Propiedad,
    DatosPropiedad,
    ImagenPropiedad
} from '../../types/Propiedad';

interface PropiedadesFormulario {
    onGuardar: () => void;
    propiedadEditar?: Propiedad | null;
    onCancelarEdicion?: () => void;
}

type ErroresFormulario = Partial<
    Record<keyof DatosPropiedad | 'imagen' | 'galeria', string>
>;

const formularioInicial: DatosPropiedad = {
    titulo: '',
    descripcion: '',
    tipo_propiedad: 'casa',
    tipo_operacion: 'venta',
    precio: 1,
    moneda: 'BOB',
    ubicacion: '',
    dormitorios: 1,
    banos: 1,
    superficie_m2: 1,
    imagen_url: '',
    estado: 'disponible'
};

const FORMATOS_PERMITIDOS = [
    'image/jpeg',
    'image/png',
    'image/webp'
];

const TAMANO_MAXIMO = 5 * 1024 * 1024;
const MAXIMO_FOTOGRAFIAS = 10;

const URL_SUPABASE = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, '');

export default function FormularioPropiedad({
    onGuardar,
    propiedadEditar,
    onCancelarEdicion
}: PropiedadesFormulario) {

    const [propiedad, setPropiedad] =
        useState<DatosPropiedad>(formularioInicial);

    const [archivoImagen, setArchivoImagen] =
        useState<File | null>(null);

    const [archivosGaleria, setArchivosGaleria] =
        useState<File[]>([]);

    const [imagenesExistentes, setImagenesExistentes] =
        useState<ImagenPropiedad[]>([]);

    const [vistaPrevia, setVistaPrevia] = useState('');

    const [vistasPreviaGaleria, setVistasPreviaGaleria] =
        useState<string[]>([]);

    const [cargando, setCargando] = useState(false);
    const [cargandoGaleria, setCargandoGaleria] = useState(false);
    const [eliminandoImagen, setEliminandoImagen] =
        useState<number | null>(null);

    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');
    const [errores, setErrores] = useState<ErroresFormulario>({});

    // Cargar datos y galería al editar
    useEffect(() => {
        let activo = true;

        async function cargarFormulario() {
            setArchivoImagen(null);
            setArchivosGaleria([]);
            setImagenesExistentes([]);
            setErrores({});
            setError('');
            setMensaje('');

            if (propiedadEditar) {
                const {
                    id,
                    creado_por,
                    fecha_creacion,
                    fecha_actualizacion,
                    ...datos
                } = propiedadEditar;

                setPropiedad({
                    ...datos,
                    imagen_url: datos.imagen_url ?? ''
                });

                setVistaPrevia(datos.imagen_url ?? '');
                setCargandoGaleria(true);

                try {
                    const imagenes = await obtenerImagenesPropiedad(
                        propiedadEditar.id
                    );

                    if (activo) {
                        setImagenesExistentes(imagenes);
                    }
                } catch (errorCarga) {
                    if (activo) {
                        setError(
                            errorCarga instanceof Error
                                ? errorCarga.message
                                : 'No se pudo cargar la galería.'
                        );
                    }
                } finally {
                    if (activo) {
                        setCargandoGaleria(false);
                    }
                }
            } else {
                setPropiedad({ ...formularioInicial });
                setVistaPrevia('');
                setImagenesExistentes([]);
                setCargandoGaleria(false);
            }
        }

        cargarFormulario();

        return () => {
            activo = false;
        };
    }, [propiedadEditar]);

    // Vista previa de fotografía principal
    useEffect(() => {
        if (!archivoImagen) return;

        const url = URL.createObjectURL(archivoImagen);
        setVistaPrevia(url);

        return () => URL.revokeObjectURL(url);
    }, [archivoImagen]);

    // Vista previa de fotografías nuevas
    useEffect(() => {
        const urls = archivosGaleria.map((archivo) =>
            URL.createObjectURL(archivo)
        );

        setVistasPreviaGaleria(urls);

        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [archivosGaleria]);

    // Manejar cambios de campos
    function manejarCambio(
        evento: ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) {
        const { name, value } = evento.target;

        const camposNumericos = [
            'precio',
            'dormitorios',
            'banos',
            'superficie_m2'
        ];

        setPropiedad((anterior) => ({
            ...anterior,
            [name]: camposNumericos.includes(name)
                ? value === '' ? 0 : Number(value)
                : value
        }));

        setErrores((anteriores) => ({
            ...anteriores,
            [name]: undefined
        }));

        setError('');
        setMensaje('');
    }

    // Validar formulario
    function validarFormulario(): boolean {
        const nuevosErrores: ErroresFormulario = {};

        if (!propiedad.titulo.trim()) {
            nuevosErrores.titulo = 'El título es obligatorio.';
        } else if (propiedad.titulo.trim().length < 5) {
            nuevosErrores.titulo =
                'El título debe tener al menos 5 caracteres.';
        } else if (propiedad.titulo.trim().length > 120) {
            nuevosErrores.titulo =
                'El título no puede superar los 120 caracteres.';
        }

        if (!propiedad.descripcion.trim()) {
            nuevosErrores.descripcion =
                'La descripción es obligatoria.';
        } else if (propiedad.descripcion.trim().length < 20) {
            nuevosErrores.descripcion =
                'La descripción debe tener al menos 20 caracteres.';
        }

        if (!propiedad.ubicacion.trim()) {
            nuevosErrores.ubicacion =
                'La ubicación es obligatoria.';
        } else if (propiedad.ubicacion.trim().length < 3) {
            nuevosErrores.ubicacion =
                'Ingresa una ubicación válida.';
        }

        if (
            !Number.isFinite(propiedad.precio) ||
            propiedad.precio <= 0
        ) {
            nuevosErrores.precio =
                'El precio debe ser mayor que cero.';
        }

        if (
            !Number.isInteger(propiedad.dormitorios) ||
            propiedad.dormitorios < 0
        ) {
            nuevosErrores.dormitorios =
                'Los dormitorios deben ser un número entero igual o mayor que cero.';
        }

        if (
            !Number.isInteger(propiedad.banos) ||
            propiedad.banos < 0
        ) {
            nuevosErrores.banos =
                'Los baños deben ser un número entero igual o mayor que cero.';
        }

        if (
            !Number.isFinite(propiedad.superficie_m2) ||
            propiedad.superficie_m2 <= 0
        ) {
            nuevosErrores.superficie_m2 =
                'La superficie debe ser mayor que cero.';
        }

        setErrores(nuevosErrores);

        return Object.keys(nuevosErrores).length === 0;
    }

    // Seleccionar fotografía principal
    function manejarSeleccionImagen(
        evento: ChangeEvent<HTMLInputElement>
    ) {
        const archivo = evento.target.files?.[0];

        if (!archivo) return;

        if (!FORMATOS_PERMITIDOS.includes(archivo.type)) {
            setErrores((anteriores) => ({
                ...anteriores,
                imagen: 'Formato no permitido. Selecciona JPG, PNG o WEBP.'
            }));

            evento.target.value = '';
            return;
        }

        if (archivo.size > TAMANO_MAXIMO) {
            setErrores((anteriores) => ({
                ...anteriores,
                imagen: 'La imagen no debe superar los 5 MB.'
            }));

            evento.target.value = '';
            return;
        }

        setArchivoImagen(archivo);

        setErrores((anteriores) => ({
            ...anteriores,
            imagen: undefined
        }));

        setError('');
        setMensaje('');
        evento.target.value = '';
    }

    // Seleccionar fotografías adicionales
    function manejarSeleccionGaleria(
        evento: ChangeEvent<HTMLInputElement>
    ) {
        const seleccionados = Array.from(evento.target.files ?? []);

        if (seleccionados.length === 0) return;

        const archivosValidos: File[] = [];
        let mensajeError = '';

        for (const archivo of seleccionados) {
            if (!FORMATOS_PERMITIDOS.includes(archivo.type)) {
                mensajeError =
                    `${archivo.name}: formato no permitido. Usa JPG, PNG o WEBP.`;
                break;
            }

            if (archivo.size > TAMANO_MAXIMO) {
                mensajeError =
                    `${archivo.name}: supera el límite de 5 MB.`;
                break;
            }

            archivosValidos.push(archivo);
        }

        if (mensajeError) {
            setErrores((anteriores) => ({
                ...anteriores,
                galeria: mensajeError
            }));

            evento.target.value = '';
            return;
        }

        const totalActual =
            imagenesExistentes.length + archivosGaleria.length;

        if (totalActual + archivosValidos.length > MAXIMO_FOTOGRAFIAS) {
            setErrores((anteriores) => ({
                ...anteriores,
                galeria: `Solo puedes tener ${MAXIMO_FOTOGRAFIAS} fotografías adicionales. Actualmente tienes ${totalActual}.`
            }));

            evento.target.value = '';
            return;
        }

        setArchivosGaleria((anteriores) => [
            ...anteriores,
            ...archivosValidos
        ]);

        setErrores((anteriores) => ({
            ...anteriores,
            galeria: undefined
        }));

        setError('');
        setMensaje('');
        evento.target.value = '';
    }

    // Quitar fotografía nueva antes de guardar
    function eliminarFotografiaSeleccionada(indice: number) {
        setArchivosGaleria((anteriores) =>
            anteriores.filter((_, i) => i !== indice)
        );
    }

    // Eliminar fotografía existente de la galería
    async function eliminarFotografiaExistente(imagen: ImagenPropiedad) {
        const confirmar = window.confirm(
            '¿Estás seguro de que deseas eliminar esta fotografía?'
        );

        if (!confirmar) return;

        try {
            setEliminandoImagen(imagen.id);
            setError('');
            setMensaje('');

            // Eliminar registro de la tabla
            const { error: errorRegistro } = await supabase
                .from('propiedad_imagenes')
                .delete()
                .eq('id', imagen.id);

            if (errorRegistro) throw errorRegistro;

            // Eliminar archivo del Storage
            const prefijo =
                `${URL_SUPABASE}/storage/v1/object/public/propiedades/`;

            if (URL_SUPABASE && imagen.imagen_url.startsWith(prefijo)) {
                const ruta = decodeURIComponent(
                    imagen.imagen_url
                        .slice(prefijo.length)
                        .split('?')[0]
                );

                const { error: errorStorage } = await supabase.storage
                    .from('propiedades')
                    .remove([ruta]);

                if (errorStorage) {
                    console.error(
                        'No se pudo eliminar el archivo de Storage:',
                        errorStorage
                    );
                }
            }

            setImagenesExistentes((anteriores) =>
                anteriores.filter((item) => item.id !== imagen.id)
            );

            setMensaje('Fotografía eliminada correctamente.');

        } catch (errorEliminar) {
            setError(
                errorEliminar instanceof Error
                    ? errorEliminar.message
                    : 'No se pudo eliminar la fotografía.'
            );
        } finally {
            setEliminandoImagen(null);
        }
    }

    // Registrar o actualizar propiedad
    async function manejarEnvio(
        evento: FormEvent<HTMLFormElement>
    ) {
        evento.preventDefault();

        setMensaje('');
        setError('');

        if (!validarFormulario()) {
            setError('Revisa los campos señalados antes de continuar.');
            return;
        }

        setCargando(true);

        try {
            let imagenUrl = propiedad.imagen_url ?? '';

            if (archivoImagen) {
                imagenUrl = await subirImagenPropiedad(archivoImagen);
            }

            const datosPropiedad: DatosPropiedad = {
                ...propiedad,
                titulo: propiedad.titulo.trim(),
                descripcion: propiedad.descripcion.trim(),
                ubicacion: propiedad.ubicacion.trim(),
                imagen_url: imagenUrl || null
            };

            let propiedadGuardada: Propiedad;

            if (propiedadEditar) {
                propiedadGuardada = await actualizarPropiedad(
                    propiedadEditar.id,
                    datosPropiedad
                );
            } else {
                propiedadGuardada = await registrarPropiedad(
                    datosPropiedad
                );
            }

            let mensajeFinal = propiedadEditar
                ? 'Propiedad actualizada correctamente.'
                : 'Propiedad registrada correctamente.';

            if (archivosGaleria.length > 0) {
                const nuevasImagenes = await registrarImagenesPropiedad(
                    propiedadGuardada.id,
                    archivosGaleria
                );

                setImagenesExistentes((anteriores) => [
                    ...anteriores,
                    ...nuevasImagenes
                ]);

                mensajeFinal +=
                    ` Se agregaron ${archivosGaleria.length} fotografías a la galería.`;
            }

            setMensaje(mensajeFinal);

            if (propiedadEditar) {
                setPropiedad(datosPropiedad);
                setVistaPrevia(imagenUrl);
            } else {
                setPropiedad({ ...formularioInicial });
                setVistaPrevia('');
                setImagenesExistentes([]);
            }

            setArchivoImagen(null);
            setArchivosGaleria([]);
            setErrores({});

            onGuardar();

        } catch (errorGuardar) {
            setError(
                errorGuardar instanceof Error
                    ? errorGuardar.message
                    : 'No se pudo guardar la propiedad.'
            );
        } finally {
            setCargando(false);
        }
    }

    // Cancelar edición
    function cancelarEdicion() {
        setPropiedad({ ...formularioInicial });
        setArchivoImagen(null);
        setArchivosGaleria([]);
        setImagenesExistentes([]);
        setVistaPrevia('');
        setMensaje('');
        setError('');
        setErrores({});

        onCancelarEdicion?.();
    }

    // Mostrar errores
    function mostrarError(campo: keyof ErroresFormulario) {
        return errores[campo] ? (
            <small
                role="alert"
                style={{ color: '#dc2626', display: 'block' }}
            >
                {errores[campo]}
            </small>
        ) : null;
    }

    const totalFotografias =
        imagenesExistentes.length + archivosGaleria.length;

    return (
        <section className="form-propiedad">

            <form onSubmit={manejarEnvio} noValidate>

                {/* INFORMACIÓN GENERAL */}
                <section className="form-propiedad-seccion">
                    <div className="form-propiedad-seccion-titulo">
                        <span>01</span>
                        <div>
                            <h3>Información general</h3>
                            <p>Datos principales del inmueble.</p>
                        </div>
                    </div>

                    <div className="form-propiedad-campo">
                        <label htmlFor="titulo">Título de la propiedad *</label>
                        <input
                            id="titulo"
                            name="titulo"
                            type="text"
                            placeholder="Ej. Casa moderna en zona norte"
                            value={propiedad.titulo}
                            onChange={manejarCambio}
                            maxLength={120}
                            required
                        />
                        {mostrarError('titulo')}
                    </div>

                    <div className="form-propiedad-campo">
                        <label htmlFor="descripcion">Descripción *</label>
                        <textarea
                            id="descripcion"
                            name="descripcion"
                            placeholder="Describe las características y ventajas de la propiedad..."
                            value={propiedad.descripcion}
                            onChange={manejarCambio}
                            rows={5}
                            required
                        />
                        <small className="form-propiedad-ayuda">
                            Describe el inmueble con al menos 20 caracteres.
                        </small>
                        {mostrarError('descripcion')}
                    </div>

                    <div className="form-propiedad-grid dos-columnas">
                        <div className="form-propiedad-campo">
                            <label htmlFor="tipo_propiedad">Tipo de propiedad *</label>
                            <select
                                id="tipo_propiedad"
                                name="tipo_propiedad"
                                value={propiedad.tipo_propiedad}
                                onChange={manejarCambio}
                            >
                                <option value="casa">Casa</option>
                                <option value="departamento">Departamento</option>
                                <option value="terreno">Terreno</option>
                            </select>
                        </div>

                        <div className="form-propiedad-campo">
                            <label htmlFor="tipo_operacion">Tipo de operación *</label>
                            <select
                                id="tipo_operacion"
                                name="tipo_operacion"
                                value={propiedad.tipo_operacion}
                                onChange={manejarCambio}
                            >
                                <option value="venta">Venta</option>
                                <option value="alquiler">Alquiler</option>
                            </select>
                        </div>
                    </div>
                </section>

                {/* PRECIO Y UBICACIÓN */}
                <section className="form-propiedad-seccion">
                    <div className="form-propiedad-seccion-titulo">
                        <span>02</span>
                        <div>
                            <h3>Precio y ubicación</h3>
                            <p>Información comercial y localización.</p>
                        </div>
                    </div>

                    <div className="form-propiedad-grid dos-columnas">
                        <div className="form-propiedad-campo">
                            <label htmlFor="precio">Precio *</label>
                            <input
                                id="precio"
                                name="precio"
                                type="number"
                                min="0.01"
                                step="0.01"
                                placeholder="Ej. 850000"
                                value={propiedad.precio}
                                onChange={manejarCambio}
                                required
                            />
                            {mostrarError('precio')}
                        </div>

                        <div className="form-propiedad-campo">
                            <label htmlFor="moneda">Moneda</label>
                            <select
                                id="moneda"
                                name="moneda"
                                value={propiedad.moneda}
                                onChange={manejarCambio}
                            >
                                <option value="BOB">Bolivianos (BOB)</option>
                                <option value="USD">Dólares (USD)</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-propiedad-campo">
                        <label htmlFor="ubicacion">Ubicación *</label>
                        <input
                            id="ubicacion"
                            name="ubicacion"
                            type="text"
                            placeholder="Ej. Av. América, Cochabamba"
                            value={propiedad.ubicacion}
                            onChange={manejarCambio}
                            required
                        />
                        {mostrarError('ubicacion')}
                    </div>
                </section>

                {/* CARACTERÍSTICAS */}
                <section className="form-propiedad-seccion">
                    <div className="form-propiedad-seccion-titulo">
                        <span>03</span>
                        <div>
                            <h3>Características del inmueble</h3>
                            <p>Especificaciones y dimensiones.</p>
                        </div>
                    </div>

                    <div className="form-propiedad-grid tres-columnas">
                        <div className="form-propiedad-campo">
                            <label htmlFor="dormitorios">Dormitorios</label>
                            <input
                                id="dormitorios"
                                name="dormitorios"
                                type="number"
                                min="0"
                                step="1"
                                value={propiedad.dormitorios}
                                onChange={manejarCambio}
                                required
                            />
                            {mostrarError('dormitorios')}
                        </div>

                        <div className="form-propiedad-campo">
                            <label htmlFor="banos">Baños</label>
                            <input
                                id="banos"
                                name="banos"
                                type="number"
                                min="0"
                                step="1"
                                value={propiedad.banos}
                                onChange={manejarCambio}
                                required
                            />
                            {mostrarError('banos')}
                        </div>

                        <div className="form-propiedad-campo">
                            <label htmlFor="superficie_m2">Superficie (m²)</label>
                            <input
                                id="superficie_m2"
                                name="superficie_m2"
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={propiedad.superficie_m2}
                                onChange={manejarCambio}
                                required
                            />
                            {mostrarError('superficie_m2')}
                        </div>
                    </div>
                </section>

                {/* FOTOGRAFÍAS */}
                <section className="form-propiedad-seccion">
                    <div className="form-propiedad-seccion-titulo">
                        <span>04</span>
                        <div>
                            <h3>Fotografías de la propiedad</h3>
                            <p>Selecciona las imágenes que se mostrarán en la publicación.</p>
                        </div>
                    </div>

                    <div className="form-propiedad-imagen-principal">
                        <label htmlFor="archivoImagen">
                            Fotografía principal
                        </label>

                        <label
                            htmlFor="archivoImagen"
                            className="form-propiedad-subir"
                        >
                            <span className="form-propiedad-subir-icono">↑</span>
                            <strong>
                                Seleccionar fotografía principal
                            </strong>
                            <small>JPG, PNG o WEBP · Máximo 5 MB</small>
                        </label>

                        <input
                            className="form-propiedad-input-archivo"
                            id="archivoImagen"
                            name="archivoImagen"
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                            onChange={manejarSeleccionImagen}
                        />

                        {mostrarError('imagen')}

                        {vistaPrevia && (
                            <div className="form-propiedad-vista-principal">
                                <img
                                    src={vistaPrevia}
                                    alt="Fotografía principal de la propiedad"
                                />
                                <span>
                                    {archivoImagen
                                        ? 'Nueva imagen principal seleccionada'
                                        : 'Imagen principal actual'}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* GALERÍA ADICIONAL */}
                    <div className="form-propiedad-galeria">
                        <div className="form-propiedad-galeria-titulo">
                            <div>
                                <h4>Galería adicional</h4>
                                <p>
                                    Puedes tener hasta 10 fotografías adicionales.
                                </p>
                            </div>

                            <span>
                                {totalFotografias}/{MAXIMO_FOTOGRAFIAS}
                            </span>
                        </div>

                        {cargandoGaleria && (
                            <p className="form-propiedad-ayuda">
                                Cargando fotografías guardadas...
                            </p>
                        )}

                        <label
                            htmlFor="imagenesGaleria"
                            className="form-propiedad-subir form-propiedad-subir-secundario"
                        >
                            <span className="form-propiedad-subir-icono">+</span>
                            <strong>Agregar fotografías</strong>
                            <small>JPG, PNG o WEBP · Máximo 5 MB por imagen</small>
                        </label>

                        <input
                            className="form-propiedad-input-archivo"
                            id="imagenesGaleria"
                            name="imagenesGaleria"
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                            multiple
                            onChange={manejarSeleccionGaleria}
                            disabled={
                                cargando ||
                                cargandoGaleria ||
                                totalFotografias >= MAXIMO_FOTOGRAFIAS
                            }
                        />

                        {mostrarError('galeria')}

                        {(imagenesExistentes.length > 0 ||
                            vistasPreviaGaleria.length > 0) && (
                            <div className="form-propiedad-galeria-grid">

                                {/* FOTOGRAFÍAS YA GUARDADAS */}
                                {imagenesExistentes.map((imagen, indice) => (
                                    <div
                                        key={`existente-${imagen.id}`}
                                        className="form-propiedad-galeria-item"
                                    >
                                        <img
                                            src={imagen.imagen_url}
                                            alt={`Fotografía guardada ${indice + 1}`}
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                eliminarFotografiaExistente(imagen)
                                            }
                                            disabled={
                                                cargando ||
                                                eliminandoImagen === imagen.id
                                            }
                                        >
                                            {eliminandoImagen === imagen.id
                                                ? 'Eliminando...'
                                                : 'Quitar fotografía'}
                                        </button>
                                    </div>
                                ))}

                                {/* FOTOGRAFÍAS NUEVAS */}
                                {vistasPreviaGaleria.map((url, indice) => (
                                    <div
                                        key={`nueva-${indice}`}
                                        className="form-propiedad-galeria-item"
                                    >
                                        <img
                                            src={url}
                                            alt={`Nueva fotografía ${indice + 1}`}
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                eliminarFotografiaSeleccionada(indice)
                                            }
                                            disabled={cargando}
                                        >
                                            Quitar fotografía
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* ESTADO Y ACCIONES */}
                <section className="form-propiedad-seccion">
                    <div className="form-propiedad-seccion-titulo">
                        <span>05</span>
                        <div>
                            <h3>Estado de publicación</h3>
                            <p>Define la disponibilidad del inmueble.</p>
                        </div>
                    </div>

                    <div className="form-propiedad-campo">
                        <label htmlFor="estado">Estado</label>
                        <select
                            id="estado"
                            name="estado"
                            value={propiedad.estado}
                            onChange={manejarCambio}
                        >
                            <option value="disponible">Disponible</option>
                            <option value="vendido">Vendido</option>
                            <option value="alquilado">Alquilado</option>
                        </select>
                    </div>
                </section>

                {error && (
                    <div
                        className="form-propiedad-alerta form-propiedad-alerta-error"
                        role="alert"
                    >
                        {error}
                    </div>
                )}

                {mensaje && (
                    <div
                        className="form-propiedad-alerta form-propiedad-alerta-exito"
                        role="status"
                    >
                        {mensaje}
                    </div>
                )}

                <div className="form-propiedad-acciones">
                    {propiedadEditar && (
                        <button
                            type="button"
                            className="form-propiedad-boton-cancelar"
                            onClick={cancelarEdicion}
                            disabled={cargando}
                        >
                            Cancelar edición
                        </button>
                    )}

                    <button
                        type="submit"
                        className="form-propiedad-boton-guardar"
                        disabled={cargando || cargandoGaleria}
                    >
                        {cargando
                            ? 'Guardando propiedad y fotografías...'
                            : propiedadEditar
                                ? 'Guardar cambios'
                                : 'Registrar propiedad'}
                    </button>
                </div>

            </form>
        </section>
    );
}
