import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, Mail, ArrowRight, Building2 } from 'lucide-react';
import { usarAutenticacion } from '../context/ContextoAutenticacion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import '../styles/autenticacion.css';
import SEO from '../components/SEO';

export default function IniciarSesion() {
    const { iniciarSesion, usuario, cargando: cargandoUsuario } = usarAutenticacion();
    const navegar = useNavigate();
    const location = useLocation();
    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [mostrarContrasena, setMostrarContrasena] = useState(false);
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    // REDIRECCIÓN SEGÚN EL ROL DEL USUARIO
    useEffect(() => {
        if (!usuario) return;

        if (usuario.rol === 'administrador') {
            navegar('/panel-administrador', { replace: true });
            return;
        }

        const destino = (
            location.state as {
                desde?: {
                    pathname?: string;
                    search?: string;
                    hash?: string;
                };
            } | null
        )?.desde;

        const rutaDestino = destino?.pathname?.startsWith('/propiedades')
            ? `${destino.pathname}${destino.search ?? ''}${destino.hash ?? ''}`
            : '/propiedades';

        navegar(rutaDestino, { replace: true });

    }, [usuario, navegar, location.state]);

    async function manejarInicioSesion(
        evento: FormEvent<HTMLFormElement>
    ) {
        evento.preventDefault();
        setError('');

        const correoLimpio = correo.trim();

        if (!correoLimpio) {
            setError('El correo electrónico es obligatorio.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
            setError('Ingresa un correo electrónico válido.');
            return;
        }

        if (!contrasena) {
            setError('La contraseña es obligatoria.');
            return;
        }

        try {
            setCargando(true);
            await iniciarSesion(correoLimpio, contrasena);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'No fue posible iniciar sesión.'
            );
        } finally {
            setCargando(false);
        }
    }

    return (
        <>
            <SEO
                titulo="Iniciar sesión"
                descripcion="Accede a tu cuenta de INMOBILIA para consultar y administrar tus propiedades."
                noIndex={true}
            />
            <Navbar />

            <main className="auth-pagina">

                <div className="auth-contenedor">

                    {/* PRESENTACIÓN */}
                    <aside className="auth-presentacion">
                        <span className="auth-etiqueta">
                            <span></span>
                            INMOBILIA · REAL ESTATE
                        </span>

                        <div className="auth-presentacion-contenido">
                            <div className="auth-emblema">
                                <Building2 size={38} strokeWidth={1.3} />
                            </div>

                            <h1>
                                Tu próximo hogar
                                <br />
                                comienza aquí.
                            </h1>

                            <p>
                                Accede a INMOBILIA y descubre nuevas
                                oportunidades para encontrar el espacio
                                que estás buscando.
                            </p>
                        </div>

                        <span className="auth-presentacion-pie">
                            ESPACIOS ÚNICOS. NUEVAS OPORTUNIDADES.
                        </span>
                    </aside>

                    {/* FORMULARIO */}
                    <section className="auth-formulario-contenedor">

                        <div className="auth-formulario-encabezado">
                            <span className="auth-subtitulo">
                                BIENVENIDO DE NUEVO
                            </span>

                            <h2>Iniciar sesión</h2>

                            <p>
                                Ingresa tus datos para continuar
                                con tu experiencia inmobiliaria.
                            </p>
                        </div>

                        <form
                            className="auth-formulario"
                            onSubmit={manejarInicioSesion}
                            noValidate
                        >

                            <div className="auth-campo">
                                <label htmlFor="correo">
                                    Correo electrónico
                                </label>

                                <div className="auth-input-contenedor">
                                    <Mail size={18} />

                                    <input
                                        id="correo"
                                        type="email"
                                        value={correo}
                                        onChange={(evento) => {
                                            setCorreo(evento.target.value);
                                            setError('');
                                        }}
                                        placeholder="nombre@correo.com"
                                        autoComplete="email"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="auth-campo">
                                <label htmlFor="contrasena">
                                    Contraseña
                                </label>

                                <div className="auth-input-contenedor">
                                    <LockKeyhole size={18} />

                                    <input
                                        id="contrasena"
                                        type={mostrarContrasena ? 'text' : 'password'}
                                        value={contrasena}
                                        onChange={(evento) => {
                                            setContrasena(evento.target.value);
                                            setError('');
                                        }}
                                        placeholder="Ingresa tu contraseña"
                                        autoComplete="current-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="auth-mostrar-contrasena"
                                        onClick={() => setMostrarContrasena(!mostrarContrasena)}
                                        aria-label={
                                            mostrarContrasena
                                                ? 'Ocultar contraseña'
                                                : 'Mostrar contraseña'
                                        }
                                    >
                                        {mostrarContrasena
                                            ? <EyeOff size={18} />
                                            : <Eye size={18} />
                                        }
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div className="auth-mensaje auth-mensaje-error" role="alert">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="auth-boton-principal"
                                disabled={cargando || cargandoUsuario}
                            >
                                {cargando
                                    ? 'Verificando acceso...'
                                    : 'Ingresar a mi cuenta'
                                }

                                {!cargando && <ArrowRight size={18} />}
                            </button>

                        </form>

                        <div className="auth-separador">
                            <span></span>
                            <small>O CONTINÚA CON TU CUENTA</small>
                            <span></span>
                        </div>

                        <p className="auth-alternativa">
                            ¿Todavía no tienes una cuenta?
                            <Link to="/registro">
                                Crear cuenta
                            </Link>
                        </p>

                        <Link to="/" className="auth-volver">
                            Volver al inicio
                        </Link>

                    </section>

                </div>

            </main>

            <Footer />
        </>
    );
}
