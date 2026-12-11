import { supabase } from './supabase';

export async function iniciarSesion(correo: string, contrasena: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: correo,
        password: contrasena
    });

    if (error) {
        throw error;
    }

    return data;
}

export async function cerrarSesion() {
    const { error } = await supabase.auth.signOut();

    if (error) {
        throw error;
    }
}

export async function obtenerSesion() {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
        throw error;
    }

    return data.session;
}

export async function obtenerPerfil() {
    const { data: sesion } = await supabase.auth.getSession();

    if (!sesion.session) {
        return null;
    }

    const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', sesion.session.user.id)
        .single();

    if (error) {
        throw error;
    }

    return data;
}

export async function registrarUsuario(
    nombreCompleto: string,
    correo: string,
    contrasena: string
) {
    const { data, error } = await supabase.auth.signUp({
        email: correo,
        password: contrasena,
        options: {
            data: {
                nombre_completo: nombreCompleto
            }
        }
    });

    if (error) {
        throw error;
    }

    return data;
}
