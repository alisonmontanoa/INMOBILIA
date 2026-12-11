export interface Propiedad {
    id: number;
    titulo: string;
    descripcion: string;
    tipo_propiedad: 'casa' | 'departamento' | 'terreno';
    tipo_operacion: 'venta' | 'alquiler';
    precio: number;
    moneda: 'BOB' | 'USD';
    ubicacion: string;
    dormitorios: number;
    banos: number;
    superficie_m2: number;
    imagen_url: string | null;
    estado: 'disponible' | 'vendido' | 'alquilado';
    creado_por?: string | null;
    fecha_creacion?: string;
    fecha_actualizacion?: string;
}

export interface ImagenPropiedad {
    id: number;
    propiedad_id: number;
    imagen_url: string;
    orden: number;
    fecha_creacion: string;
}

export type DatosPropiedad = Omit<
    Propiedad,
    'id' | 'creado_por' | 'fecha_creacion' | 'fecha_actualizacion'
>;
