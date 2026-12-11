import { supabase } from './supabase';
import type {
    Propiedad,
    DatosPropiedad,
    ImagenPropiedad
} from '../types/Propiedad';

const URL_SUPABASE = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, '');
const CLAVE_SUPABASE = import.meta.env.VITE_SUPABASE_ANON_KEY;

async function obtenerToken() {
    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    if (!data.session) {
        throw new Error('Debes iniciar sesión para realizar esta operación.');
    }

    return data.session.access_token;
}

// GET: consultar propiedades
export async function obtenerPropiedades(): Promise<Propiedad[]> {
    const { data, error } = await supabase
        .from('propiedades')
        .select('*')
        .order('id', { ascending: false });

    if (error) throw error;

    return data as Propiedad[];
}

// POST: registrar propiedad
export async function registrarPropiedad(
    propiedad: DatosPropiedad
): Promise<Propiedad> {
    const { data: sesion } = await supabase.auth.getSession();

    if (!sesion.session) {
        throw new Error('Debes iniciar sesión.');
    }

    const { data, error } = await supabase
        .from('propiedades')
        .insert({
            ...propiedad,
            creado_por: sesion.session.user.id
        })
        .select()
        .single();

    if (error) throw error;

    return data as Propiedad;
}

// PUT: reemplazar los datos de una propiedad
export async function actualizarPropiedad(
    id: number,
    propiedad: DatosPropiedad
): Promise<Propiedad> {
    const token = await obtenerToken();

    const respuesta = await fetch(
        `${URL_SUPABASE}/rest/v1/propiedades?id=eq.${id}`,
        {
            method: 'PUT',
            headers: {
                apikey: CLAVE_SUPABASE,
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
                Prefer: 'return=representation'
            },
            body: JSON.stringify({
                id: id,
                ...propiedad
            })
        }
    );

    if (!respuesta.ok) {
        const detalle = await respuesta.text();
        throw new Error(`Error al actualizar: ${detalle}`);
    }

    const datos = await respuesta.json();

    if (!datos || datos.length === 0) {
        throw new Error(
            'No se actualizó la propiedad. Comprueba los permisos y el identificador.'
        );
    }

    return datos[0] as Propiedad;
}


// DELETE: eliminar propiedad y sus fotografías de Supabase Storage
export async function eliminarPropiedad(id: number): Promise<void> {
    const { data: propiedad, error: errorPropiedad } = await supabase
        .from('propiedades')
        .select('imagen_url')
        .eq('id', id)
        .single();

    if (errorPropiedad) throw errorPropiedad;

    const { data: imagenes, error: errorImagenes } = await supabase
        .from('propiedad_imagenes')
        .select('imagen_url')
        .eq('propiedad_id', id);

    if (errorImagenes) throw errorImagenes;

    const urls = [
        propiedad.imagen_url,
        ...(imagenes ?? []).map((imagen) => imagen.imagen_url)
    ].filter((url): url is string => Boolean(url));

    const prefijo = `${URL_SUPABASE}/storage/v1/object/public/propiedades/`;

    const rutas = urls
        .filter((url) => url.startsWith(prefijo))
        .map((url) => {
            const ruta = url.slice(prefijo.length);
            return decodeURIComponent(ruta.split('?')[0]);
        });

    const { error: errorEliminar } = await supabase
        .from('propiedades')
        .delete()
        .eq('id', id);

    if (errorEliminar) throw errorEliminar;

    // 6. Eliminar los archivos físicos del bucket
    if (rutas.length > 0) {
        const { error: errorStorage } = await supabase.storage
            .from('propiedades')
            .remove(rutas);

        if (errorStorage) {
            console.error(
                'La propiedad se eliminó, pero algunas imágenes quedaron en Storage:',
                errorStorage
            );
        }
    }
}


// SUBIR IMAGEN: almacenar una fotografía en Supabase Storage
export async function subirImagenPropiedad(
    archivo: File
): Promise<string> {
    const formatosPermitidos = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (!formatosPermitidos.includes(archivo.type)) {
        throw new Error(
            'Formato no permitido. Selecciona una imagen JPG, PNG o WEBP.'
        );
    }

    const TAMANO_MAXIMO = 5 * 1024 * 1024;

    if (archivo.size > TAMANO_MAXIMO) {
        throw new Error('La imagen no debe superar los 5 MB.');
    }

    const { data: sesion, error: errorSesion } =
        await supabase.auth.getSession();

    if (errorSesion) throw errorSesion;

    if (!sesion.session) {
        throw new Error('Debes iniciar sesión para subir imágenes.');
    }

    const extension = archivo.name.split('.').pop()?.toLowerCase() || 'jpg';

    const nombreArchivo =
        `${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
        .from('propiedades')
        .upload(nombreArchivo, archivo, {
            cacheControl: '3600',
            upsert: false,
            contentType: archivo.type
        });

    if (error) {
        throw new Error(`No se pudo subir la imagen: ${error.message}`);
    }

    const { data } = supabase.storage
        .from('propiedades')
        .getPublicUrl(nombreArchivo);

    return data.publicUrl;
}

// GET: obtener una propiedad por su identificador
export async function obtenerPropiedadPorId(
    id: number
): Promise<Propiedad> {
    const { data, error } = await supabase
        .from('propiedades')
        .select('*')
        .eq('id', id)
        .maybeSingle();

    if (error) {
        throw error;
    }

    if (!data) {
        throw new Error('No se encontró la propiedad solicitada.');
    }

    return data as Propiedad;
}

// GET: obtener fotografías adicionales de una propiedad
export async function obtenerImagenesPropiedad(
    propiedadId: number
): Promise<ImagenPropiedad[]> {
    const { data, error } = await supabase
        .from('propiedad_imagenes')
        .select('*')
        .eq('propiedad_id', propiedadId)
        .order('orden', { ascending: true })
        .order('id', { ascending: true });

    if (error) {
        throw new Error(
            `No se pudieron consultar las fotografías: ${error.message}`
        );
    }

    return (data ?? []) as ImagenPropiedad[];
}

// POST: subir y registrar varias fotografías adicionales
export async function registrarImagenesPropiedad(
    propiedadId: number,
    archivos: File[]
): Promise<ImagenPropiedad[]> {
    if (archivos.length === 0) return [];

    await obtenerToken();

    // Consultar las fotografías que ya tiene la propiedad
    const { data: imagenesExistentes, error: errorConsulta } =
        await supabase
            .from('propiedad_imagenes')
            .select('orden')
            .eq('propiedad_id', propiedadId)
            .order('orden', { ascending: false })
            .limit(1);

    if (errorConsulta) {
        throw new Error(
            `No se pudo consultar el orden de las fotografías: ${errorConsulta.message}`
        );
    }

    // Continuar después de la última fotografía registrada
    const ultimoOrden = imagenesExistentes?.[0]?.orden ?? 0;

    const registros = [];

    for (let i = 0; i < archivos.length; i++) {
        const imagenUrl = await subirImagenPropiedad(archivos[i]);

        registros.push({
            propiedad_id: propiedadId,
            imagen_url: imagenUrl,
            orden: ultimoOrden + i + 1
        });
    }

    const { data, error } = await supabase
        .from('propiedad_imagenes')
        .insert(registros)
        .select();

    if (error) {
        throw new Error(
            `Las fotografías se subieron, pero no se pudieron registrar: ${error.message}`
        );
    }

    return (data ?? []) as ImagenPropiedad[];
}

export async function eliminarImagenGaleria(
    imagenId: number
): Promise<void> {
    await obtenerToken();

    // Obtener la URL de la imagen
    const { data: imagen, error: errorConsulta } = await supabase
        .from('propiedad_imagenes')
        .select('imagen_url')
        .eq('id', imagenId)
        .single();

    if (errorConsulta) throw errorConsulta;

    // Eliminar el registro de la galería
    const { error: errorEliminar } = await supabase
        .from('propiedad_imagenes')
        .delete()
        .eq('id', imagenId);

    if (errorEliminar) throw errorEliminar;

    // Obtener la ruta del archivo dentro del bucket
    const prefijo =
        `${URL_SUPABASE}/storage/v1/object/public/propiedades/`;

    if (imagen.imagen_url.startsWith(prefijo)) {
        const ruta = decodeURIComponent(
            imagen.imagen_url
                .slice(prefijo.length)
                .split('?')[0]
        );

        // Eliminar el archivo físico
        const { error: errorStorage } = await supabase.storage
            .from('propiedades')
            .remove([ruta]);

        if (errorStorage) {
            throw new Error(
                `La fotografía se quitó de la galería, pero no se pudo eliminar del almacenamiento: ${errorStorage.message}`
            );
        }
    }
}
