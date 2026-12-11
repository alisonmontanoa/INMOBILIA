import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode
} from 'react';

import { supabase } from '../services/supabase';
import type { Usuario } from '../types/Usuario';

interface ContextoAutenticacionTipo {
    usuario: Usuario | null;
    cargando: boolean;
    iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
    cerrarSesion: () => Promise<void>;
}

const ContextoAutenticacion = createContext<ContextoAutenticacionTipo | undefined>(
    undefined
);

interface PropiedadesProveedor {
    children: ReactNode;
}

export function ProveedorAutenticacion({
    children
}: PropiedadesProveedor) {

    const [usuario, setUsuario] = useState<Usuario | null>(null);
    const [cargando, setCargando] = useState(true);

    async function cargarUsuario(idUsuario: string) {
        const { data, error } = await supabase
            .from('usuarios')
            .select('*')
            .eq('id', idUsuario)
            .single();

        if (error) {
            console.error('Error al obtener el perfil:', error.message);
            setUsuario(null);
            return;
        }

        setUsuario(data as Usuario);
    }

    useEffect(() => {
        let activo = true;

        async function verificarSesion() {
            const { data, error } = await supabase.auth.getSession();

            if (error) {
                console.error('Error al verificar la sesión:', error.message);
            }

            if (data.session) {
                await cargarUsuario(data.session.user.id);
            } else {
                setUsuario(null);
            }

            if (activo) {
                setCargando(false);
            }
        }

        verificarSesion();

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange((_evento, sesion) => {
            if (!activo) return;

            if (sesion) {
                setCargando(true);

                Promise.resolve().then(async () => {
                    if (!activo) return;

                    await cargarUsuario(sesion.user.id);

                    if (activo) {
                        setCargando(false);
                    }
                });
            } else {
                setUsuario(null);
                setCargando(false);
            }
        });

        return () => {
            activo = false;
            subscription.unsubscribe();
        };
    }, []);

    async function iniciarSesion(
        correo: string,
        contrasena: string
    ): Promise<void> {

        const { error } = await supabase.auth.signInWithPassword({
            email: correo,
            password: contrasena
        });

        if (error) {
            throw error;
        }
    }

    async function cerrarSesion(): Promise<void> {
        const { error } = await supabase.auth.signOut();

        if (error) {
            throw error;
        }

        setUsuario(null);
    }

    return (
        <ContextoAutenticacion.Provider
            value={{
                usuario,
                cargando,
                iniciarSesion,
                cerrarSesion
            }}
        >
            {children}
        </ContextoAutenticacion.Provider>
    );
}

export function usarAutenticacion() {
    const contexto = useContext(ContextoAutenticacion);

    if (!contexto) {
        throw new Error(
            'usarAutenticacion debe utilizarse dentro de ProveedorAutenticacion'
        );
    }

    return contexto;
}