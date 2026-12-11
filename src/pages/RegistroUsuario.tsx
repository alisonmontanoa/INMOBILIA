import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    UserRound,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    Building2,
    CheckCircle2
} from 'lucide-react';
import { registrarUsuario } from '../services/autenticacion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import '../styles/autenticacion.css';
import SEO from '../components/SEO';

interface ErroresRegistro {
    nombre?: string;
    correo?: string;
    contrasena?: string;
    confirmarContrasena?: string;
}

export default function RegistroUsuario() {
    const navegar = useNavigate();

    const [nombre, setNombre] = useState('');
    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [confirmarContrasena, setConfirmarContrasena] = useState('');

    const [mostrarContrasena, setMostrarContrasena] = useState(false);
    const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

    const [errores, setErrores] = useState<ErroresRegistro>({});
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    function validarFormulario(): boolean {
        const nuevosErrores: ErroresRegistro = {};

        if (!nombre.trim()) {
            nuevosErrores.nombre = 'El nombre completo es obligatorio.';
        } else if (nombre.trim().length < 3) {
            nuevosErrores.nombre = 'El nombre debe tener al menos 3 caracteres.';
        } else if (nombre.trim().length > 100) {
            nuevosErrores.nombre = 'El nombre no puede superar los 100 caracteres.';
        }

        const correoLimpio = correo.trim();

        if (!correoLimpio) {
            nuevosErrores.correo = 'El correo electrónico es obligatorio.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
            nuevosErrores.correo = 'Ingresa un correo electrónico válido.';
        }

        if (!contrasena) {
            nuevosErrores.contrasena = 'La contraseña es obligatoria.';
        } else if (contrasena.length < 8) {
            nuevosErrores.contrasena = 'La contraseña debe tener al menos 8 caracteres.';
        }

        if (!confirmarContrasena) {
            nuevosErrores.confirmarContrasena = 'Debes confirmar tu contraseña.';
        } else if (contrasena !== confirmarContrasena) {
            nuevosErrores.confirmarContrasena = 'Las contraseñas no coinciden.';
        }

        setErrores(nuevosErrores);

        return Object.keys(nuevosErrores).length === 0;
    }

    async function manejarRegistro(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        setError('');
        setMensaje('');

        if (!validarFormulario()) {
            setError('Revisa los campos señalados antes de continuar.');
            return;
        }

        try {
            setCargando(true);

            const datos = await registrarUsuario(
                nombre.trim(),
                correo.trim(),
                contrasena
            );

            if (!datos.user) {
                throw new Error('No se pudo crear la cuenta.');
            }

            if (!datos.session) {
                setMensaje(
                    'Cuenta creada correctamente. Revisa tu correo electrónico y confirma el registro antes de iniciar sesión.'
                );
            } else {
                setMensaje(
                    'Cuenta creada correctamente. Ya puedes iniciar sesión.'
                );

                window.setTimeout(() => navegar('/iniciar-sesion'), 1500);
            }

            setNombre('');
            setCorreo('');
            setContrasena('');
            setConfirmarContrasena('');
            setErrores({});

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'No se pudo completar el registro.'
            );
        } finally {
            setCargando(false);
        }
    }

    function mostrarError(campo: keyof ErroresRegistro) {
        return errores[campo] ? (
            <small className="auth-error-campo" role="alert">
                {errores[campo]}
            </small>
        ) : null;
    }

    return (
        <>
            <SEO
                titulo="Crear cuenta"
                descripcion="Regístrate en INMOBILIA y comienza a explorar oportunidades inmobiliarias."
                noIndex={true}
            />

            <Navbar />

            <main className="auth-pagina auth-pagina-registro">

                <div className="auth-contenedor auth-contenedor-registro">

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
                                Un nuevo espacio.
                                <br />
                                Nuevas posibilidades.
                            </h1>

                            <p>
                                Crea tu cuenta y comienza a explorar
                                oportunidades inmobiliarias pensadas
                                para tu próximo capítulo.
                            </p>

                            <div className="auth-beneficio">
                                <CheckCircle2 size={17} />
                                <span>Explora propiedades seleccionadas.</span>
                            </div>

                            <div className="auth-beneficio">
                                <CheckCircle2 size={17} />
                                <span>Encuentra espacios para cada etapa.</span>
                            </div>

                        </div>

                        <span className="auth-presentacion-pie">
                            TU PRÓXIMA HISTORIA COMIENZA AQUÍ.
                        </span>

                    </aside>

                    {/* FORMULARIO */}
                    <section className="auth-formulario-contenedor auth-registro-formulario">

                        <div className="auth-formulario-encabezado">
                            <span className="auth-subtitulo">
                                ÚNETE A INMOBILIA
                            </span>

                            <h2>Crear una cuenta</h2>

                            <p>
                                Completa tus datos para formar parte
                                de nuestra comunidad.
                            </p>
                        </div>

                        <form
                            className="auth-formulario"
                            onSubmit={manejarRegistro}
                            noValidate
                        >

                            <div className="auth-campo">
                                <label htmlFor="nombre">
                                    Nombre completo
                                </label>

                                <div className="auth-input-contenedor">
                                    <UserRound size={18} />

                                    <input
                                        id="nombre"
                                        type="text"
                                        value={nombre}
                                        onChange={(evento) => {
                                            setNombre(evento.target.value);
                                            setErrores((anterior) => ({
                                                ...anterior,
                                                nombre: undefined
                                            }));
                                            setError('');
                                        }}
                                        placeholder="Tu nombre completo"
                                        minLength={3}
                                        maxLength={100}
                                        autoComplete="name"
                                        required
                                    />
                                </div>

                                {mostrarError('nombre')}
                            </div>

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
                                            setErrores((anterior) => ({
                                                ...anterior,
                                                correo: undefined
                                            }));
                                            setError('');
                                        }}
                                        placeholder="nombre@correo.com"
                                        autoComplete="email"
                                        required
                                    />
                                </div>

                                {mostrarError('correo')}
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
                                            setErrores((anterior) => ({
                                                ...anterior,
                                                contrasena: undefined
                                            }));
                                            setError('');
                                        }}
                                        placeholder="Mínimo 8 caracteres"
                                        minLength={8}
                                        autoComplete="new-password"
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

                                <small className="auth-ayuda-campo">
                                    Debe contener al menos 8 caracteres.
                                </small>

                                {mostrarError('contrasena')}
                            </div>

                            <div className="auth-campo">
                                <label htmlFor="confirmar">
                                    Confirmar contraseña
                                </label>

                                <div className="auth-input-contenedor">
                                    <LockKeyhole size={18} />

                                    <input
                                        id="confirmar"
                                        type={mostrarConfirmacion ? 'text' : 'password'}
                                        value={confirmarContrasena}
                                        onChange={(evento) => {
                                            setConfirmarContrasena(evento.target.value);
                                            setErrores((anterior) => ({
                                                ...anterior,
                                                confirmarContrasena: undefined
                                            }));
                                            setError('');
                                        }}
                                        placeholder="Repite tu contraseña"
                                        minLength={8}
                                        autoComplete="new-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="auth-mostrar-contrasena"
                                        onClick={() => setMostrarConfirmacion(!mostrarConfirmacion)}
                                        aria-label={
                                            mostrarConfirmacion
                                                ? 'Ocultar confirmación'
                                                : 'Mostrar confirmación'
                                        }
                                    >
                                        {mostrarConfirmacion
                                            ? <EyeOff size={18} />
                                            : <Eye size={18} />
                                        }
                                    </button>
                                </div>

                                {mostrarError('confirmarContrasena')}
                            </div>

                            {error && (
                                <div className="auth-mensaje auth-mensaje-error" role="alert">
                                    {error}
                                </div>
                            )}

                            {mensaje && (
                                <div className="auth-mensaje auth-mensaje-exito" role="status">
                                    <CheckCircle2 size={18} />
                                    <span>{mensaje}</span>
                                </div>
                            )}

                            <button
                                type="submit"
                                className="auth-boton-principal"
                                disabled={cargando}
                            >
                                {cargando ? 'Creando cuenta...' : 'Crear mi cuenta'}

                                {!cargando && <ArrowRight size={18} />}
                            </button>

                        </form>

                        <p className="auth-alternativa">
                            ¿Ya tienes una cuenta?
                            <Link to="/iniciar-sesion">
                                Inicia sesión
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
