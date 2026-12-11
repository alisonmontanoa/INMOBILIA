import { useState, type FormEvent, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowRight,
    ArrowUpRight,
    Building2,
    House,
    KeyRound,
    MapPin,
    ShieldCheck,
    Sparkles,
    Send,
    CheckCircle2,
    Phone,
    Mail,
    UserRound,
    MessageSquare
} from 'lucide-react';
import { registrarConsulta } from '../services/consultas';
import '../styles/inicio.css';
import '../styles/administrador.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';

export default function Inicio() {
    const [formulario, setFormulario] = useState({
        nombre_completo: '',
        correo: '',
        telefono: '',
        tipo_consulta: 'compra' as 'compra' | 'alquiler' | 'venta' | 'otro',
        mensaje: ''
    });

    const [enviando, setEnviando] = useState(false);
    const [mensajeExito, setMensajeExito] = useState('');
    const [mensajeError, setMensajeError] = useState('');

    function manejarCambio(
        evento: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) {
        const { name, value } = evento.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: value
        }));

        setMensajeError('');
        setMensajeExito('');
    }

    async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        setMensajeError('');
        setMensajeExito('');

        if (formulario.nombre_completo.trim().length < 3) {
            setMensajeError('Ingresa tu nombre completo (mínimo 3 caracteres).');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.correo)) {
            setMensajeError('Ingresa un correo electrónico válido.');
            return;
        }

        if (formulario.telefono.trim().length < 7) {
            setMensajeError('Ingresa un número de teléfono válido.');
            return;
        }

        if (formulario.mensaje.trim().length < 10) {
            setMensajeError('Tu mensaje debe tener al menos 10 caracteres.');
            return;
        }

        try {
            setEnviando(true);

            await registrarConsulta({
                ...formulario,
                nombre_completo: formulario.nombre_completo.trim(),
                correo: formulario.correo.trim().toLowerCase(),
                telefono: formulario.telefono.trim(),
                mensaje: formulario.mensaje.trim()
            });

            setMensajeExito(
                '¡Tu consulta fue enviada correctamente! Nos pondremos en contacto contigo.'
            );

            setFormulario({
                nombre_completo: '',
                correo: '',
                telefono: '',
                tipo_consulta: 'compra',
                mensaje: ''
            });
        } catch (error) {
            console.error('Error al registrar consulta:', error);
            setMensajeError(
                'No pudimos enviar tu consulta. Inténtalo nuevamente.'
            );
        } finally {
            setEnviando(false);
        }
    }
    
    return (
    <>
        <SEO
            titulo="Encuentra tu próximo hogar"
            descripcion="Descubre casas, departamentos y terrenos en venta o alquiler con INMOBILIA. Explora propiedades y encuentra tu próximo hogar."
        />

        <main className="inicio-premium">

            {/* NAVEGACIÓN PRINCIPAL */}
            <Navbar />

            {/* PORTADA PRINCIPAL */}
            <section className="hero-inmobiliario">

                <div className="hero-imagen"></div>
                <div className="hero-overlay"></div>

                <div className="hero-contenido">

                    <span className="etiqueta-premium">
                        <Sparkles size={15} />
                        ENCUENTRA TU PRÓXIMO HOGAR
                    </span>

                    <h1>
                        El lugar perfecto
                        <br />
                        para <span>comenzar</span>
                        <br />
                        una nueva historia.
                    </h1>

                    <p>
                        Descubre propiedades seleccionadas para ti.
                        Encuentra el espacio que siempre imaginaste
                        con INMOBILIA.
                    </p>

                    <Link
                        to="/propiedades"
                        className="boton-hero"
                    >
                        Explorar propiedades
                        <ArrowRight size={18} />
                    </Link>

                </div>

                <div className="hero-indicador">
                    <span></span>
                    ESPACIOS QUE INSPIRAN
                </div>

            </section>

            {/* BUSCADOR */}
            <section className="buscador-inicio">

                <div className="buscador-titulo">
                    <span>ENCUENTRA TU ESPACIO</span>
                    <h2>¿Qué estás buscando?</h2>
                </div>

                <div className="buscador-opciones">

                    <div className="buscador-item">
                        <MapPin size={20} />
                        <div>
                            <small>Ubicación</small>
                            <strong>Cochabamba y alrededores</strong>
                        </div>
                    </div>

                    <div className="buscador-item">
                        <House size={20} />
                        <div>
                            <small>Tipo de propiedad</small>
                            <strong>Casas, departamentos y terrenos</strong>
                        </div>
                    </div>

                    <div className="buscador-item">
                        <KeyRound size={20} />
                        <div>
                            <small>Operación</small>
                            <strong>Venta o alquiler</strong>
                        </div>
                    </div>

                    <Link
                        to="/propiedades"
                        className="boton-buscar"
                    >
                        Buscar
                        <ArrowRight size={18} />
                    </Link>
                </div>

            </section>

            {/* PROPIEDADES DESTACADAS */}
            <section className="seccion-destacadas">

                <div className="seccion-encabezado">
                    <div>
                        <span className="subtitulo-premium">
                            NUESTRA SELECCIÓN
                        </span>

                        <h2>Espacios para vivir mejor</h2>

                        <p>
                            Explora diferentes opciones y encuentra
                            la propiedad que se adapte a tus sueños.
                        </p>
                    </div>

                    <Link
                        to="/propiedades"
                        className="enlace-ver-todo"
                    >
                        Ver propiedades
                        <ArrowUpRight size={18} />
                    </Link>
                </div>

                <div className="categorias-grid">

                    <Link
                         to="/propiedades?tipo=casa"
                        className="categoria-card categoria-casa"
                    >
                        <div className="categoria-imagen"></div>

                        <div className="categoria-contenido">
                            <span>ESPACIOS FAMILIARES</span>
                            <h3>Casas</h3>
                            <p>Un lugar para crear recuerdos.</p>
                            <ArrowUpRight size={23} />
                        </div>
                    </Link>

                    <Link
                        to="/propiedades?tipo=departamento"
                        className="categoria-card categoria-departamento"
                    >
                        <div className="categoria-imagen"></div>

                        <div className="categoria-contenido">
                            <span>VIDA CONTEMPORÁNEA</span>
                            <h3>Departamentos</h3>
                            <p>Comodidad y estilo en cada espacio.</p>
                            <ArrowUpRight size={23} />
                        </div>
                    </Link>

                    <Link
                        to="/propiedades?tipo=terreno"
                        className="categoria-card categoria-terreno"
                    >
                        <div className="categoria-imagen"></div>

                        <div className="categoria-contenido">
                            <span>NUEVAS OPORTUNIDADES</span>
                            <h3>Terrenos</h3>
                            <p>El comienzo de tu próximo proyecto.</p>
                            <ArrowUpRight size={23} />
                        </div>
                    </Link>

                </div>

            </section>

            {/* NOSOTROS */}
            <section className="seccion-nosotros" id="nosotros">

                <div className="nosotros-imagen">
                    <div className="nosotros-foto"></div>

                    <div className="nosotros-sello">
                        <Building2 size={27} />
                        <span>INMOBILIA</span>
                        <small>ESPACIOS CON PROPÓSITO</small>
                    </div>
                </div>

                <div className="nosotros-contenido">

                    <span className="subtitulo-premium">
                        SOBRE NOSOTROS
                    </span>

                    <h2>
                        Encontrar un hogar
                        <br />
                        es encontrar tu lugar.
                    </h2>

                    <p>
                        En INMOBILIA creemos que cada espacio representa
                        una nueva oportunidad. Por eso, reunimos opciones
                        inmobiliarias para ayudarte a encontrar el lugar
                        adecuado para tus proyectos y tu futuro.
                    </p>

                    <p>
                        Queremos hacer que descubrir, comprar y alquilar
                        propiedades sea una experiencia sencilla,
                        transparente y confiable.
                    </p>

                    <Link
                        to="/propiedades"
                        className="boton-secundario"
                    >
                        Descubrir propiedades
                        <ArrowRight size={18} />
                    </Link>

                </div>

            </section>

            {/* SERVICIOS */}
            <section className="seccion-servicios" id="servicios">

                <div className="servicios-titulo">
                    <span className="subtitulo-premium">
                        NUESTRA EXPERIENCIA
                    </span>

                    <h2>Tu búsqueda, nuestra prioridad</h2>

                    <p>
                        Queremos acompañarte en cada paso
                        de tu experiencia inmobiliaria.
                    </p>
                </div>

                <div className="servicios-grid">

                    <article className="servicio-card">
                        <span className="servicio-icono">
                            <House size={25} />
                        </span>

                        <h3>Encuentra propiedades</h3>

                        <p>
                            Explora diferentes inmuebles y descubre
                            opciones para comprar o alquilar.
                        </p>
                    </article>

                    <article className="servicio-card">
                        <span className="servicio-icono">
                            <ShieldCheck size={25} />
                        </span>

                        <h3>Experiencia confiable</h3>

                        <p>
                            Consulta información organizada y
                            características de cada propiedad.
                        </p>
                    </article>

                    <article className="servicio-card">
                        <span className="servicio-icono">
                            <KeyRound size={25} />
                        </span>

                        <h3>Nuevas oportunidades</h3>

                        <p>
                            Encuentra espacios que se adapten
                            a tus necesidades y expectativas.
                        </p>
                    </article>

                </div>

            </section>
            
            {/* FORMULARIO DE CONTACTO */}
            <section className="seccion-contacto" id="contacto">

                <div className="contacto-presentacion">
                    <span className="subtitulo-premium">
                        ESTAMOS PARA AYUDARTE
                    </span>

                    <h2>
                        Cuéntanos qué
                        <br />
                        estás buscando.
                    </h2>

                    <p>
                        ¿Quieres comprar, alquilar o vender una propiedad?
                        Envíanos tu consulta y nuestro equipo podrá orientarte.
                    </p>

                    <div className="contacto-dato">
                        <span><MessageSquare size={19} /></span>
                        <div>
                            <strong>Atención personalizada</strong>
                            <small>Estamos listos para escuchar tus necesidades.</small>
                        </div>
                    </div>

                    <div className="contacto-dato">
                        <span><Mail size={19} /></span>
                        <div>
                            <strong>Comunicación directa</strong>
                            <small>Déjanos tus datos para poder responderte.</small>
                        </div>
                    </div>
                </div>

                <form className="formulario-contacto" onSubmit={manejarEnvio}>

                    <div className="formulario-contacto-titulo">
                        <span>FORMULARIO DE CONSULTA</span>
                        <h3>Hablemos de tu próximo espacio.</h3>
                        <p>Completa los siguientes datos.</p>
                    </div>

                    <div className="contacto-campos">

                        <div className="contacto-campo">
                            <label htmlFor="nombre_completo">
                                Nombre completo
                            </label>

                            <div className="contacto-input">
                                <UserRound size={17} />

                                <input
                                    id="nombre_completo"
                                    name="nombre_completo"
                                    type="text"
                                    placeholder="Escribe tu nombre"
                                    value={formulario.nombre_completo}
                                    onChange={manejarCambio}
                                    minLength={3}
                                    maxLength={100}
                                    required
                                />
                            </div>
                        </div>

                        <div className="contacto-campo">
                            <label htmlFor="correo">
                                Correo electrónico
                            </label>

                            <div className="contacto-input">
                                <Mail size={17} />

                                <input
                                    id="correo"
                                    name="correo"
                                    type="email"
                                    placeholder="ejemplo@correo.com"
                                    value={formulario.correo}
                                    onChange={manejarCambio}
                                    maxLength={150}
                                    required
                                />
                            </div>
                        </div>

                        <div className="contacto-campo">
                            <label htmlFor="telefono">
                                Número de teléfono
                            </label>

                            <div className="contacto-input">
                                <Phone size={17} />

                                <input
                                    id="telefono"
                                    name="telefono"
                                    type="tel"
                                    placeholder="Tu número de contacto"
                                    value={formulario.telefono}
                                    onChange={manejarCambio}
                                    minLength={7}
                                    maxLength={30}
                                    required
                                />
                            </div>
                        </div>

                        <div className="contacto-campo">
                            <label htmlFor="tipo_consulta">
                                ¿En qué podemos ayudarte?
                            </label>

                            <select
                                id="tipo_consulta"
                                name="tipo_consulta"
                                value={formulario.tipo_consulta}
                                onChange={manejarCambio}
                                required
                            >
                                <option value="compra">Quiero comprar</option>
                                <option value="alquiler">Quiero alquilar</option>
                                <option value="venta">Quiero vender</option>
                                <option value="otro">Otra consulta</option>
                            </select>
                        </div>

                        <div className="contacto-campo contacto-campo-completo">
                            <label htmlFor="mensaje">
                                Tu mensaje
                            </label>

                            <textarea
                                id="mensaje"
                                name="mensaje"
                                placeholder="Cuéntanos qué tipo de propiedad buscas o cómo podemos ayudarte..."
                                value={formulario.mensaje}
                                onChange={manejarCambio}
                                minLength={10}
                                maxLength={1000}
                                rows={5}
                                required
                            />
                        </div>

                    </div>

                    {mensajeError && (
                        <div className="contacto-alerta contacto-alerta-error" role="alert">
                            {mensajeError}
                        </div>
                    )}

                    {mensajeExito && (
                        <div className="contacto-alerta contacto-alerta-exito" role="status">
                            <CheckCircle2 size={19} />
                            {mensajeExito}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="boton-enviar-consulta"
                        disabled={enviando}
                    >
                        {enviando ? 'Enviando consulta...' : 'Enviar consulta'}
                        <Send size={17} />
                    </button>

                    <small className="contacto-privacidad">
                        Tus datos serán utilizados únicamente para responder a tu consulta.
                    </small>

                </form>

            </section>

            {/* PIE DE PÁGINA */}
            <Footer />

        </main>
    </>
    );
}
