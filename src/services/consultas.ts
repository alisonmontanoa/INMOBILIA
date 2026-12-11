import { supabase } from './supabase';

export interface NuevaConsulta {
    nombre_completo: string;
    correo: string;
    telefono: string;
    tipo_consulta: 'compra' | 'alquiler' | 'venta' | 'otro';
    mensaje: string;
}

export interface Consulta extends NuevaConsulta {
    id: string;
    estado: 'pendiente' | 'revisada' | 'respondida';
    fecha_creacion: string;
}

export async function registrarConsulta(
    consulta: NuevaConsulta
): Promise<void> {
    const { error } = await supabase
        .from('consultas')
        .insert([consulta]);

    if (error) {
        throw error;
    }
}

export async function obtenerConsultas(): Promise<Consulta[]> {
    const { data, error } = await supabase
        .from('consultas')
        .select('*')
        .order('fecha_creacion', { ascending: false });

    if (error) {
        throw error;
    }

    return (data ?? []) as Consulta[];
}

export async function actualizarEstadoConsulta(
    id: string,
    estado: Consulta['estado']
): Promise<void> {
    const { error } = await supabase
        .from('consultas')
        .update({ estado })
        .eq('id', id);

    if (error) {
        throw error;
    }
}

export async function eliminarConsulta(id: string): Promise<void> {
    const { error } = await supabase
        .from('consultas')
        .delete()
        .eq('id', id);

    if (error) {
        throw error;
    }
}
