import { createClient } from '@supabase/supabase-js';

const URL_SUPABASE = import.meta.env.VITE_SUPABASE_URL;
const CLAVE_SUPABASE = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!URL_SUPABASE || !CLAVE_SUPABASE) {
    throw new Error(
        'Faltan las credenciales de conexión con Supabase. Revisa el archivo .env'
    );
}

export const supabase = createClient(
    URL_SUPABASE,
    CLAVE_SUPABASE
);
