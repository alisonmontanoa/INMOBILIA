import { supabase } from './supabase';
import type { Usuario } from '../types/Usuario';

// GET: obtener todos los usuarios
export async function obtenerUsuarios(): Promise<Usuario[]> {
    const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .order('fecha_creacion', { ascending: false });

    if (error) {
        throw error;
    }

    return data as Usuario[];
}

// PUT: actualizar el rol de un usuario
export async function actualizarRolUsuario(
    id: string,
    rol: 'administrador' | 'invitado'
): Promise<Usuario> {
    const { data, error } = await supabase
        .from('usuarios')
        .update({ rol })
        .eq('id', id)
        .select()
        .single();

    if (error) {
        throw error;
    }

    return data as Usuario;
}
