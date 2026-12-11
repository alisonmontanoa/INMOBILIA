import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';

import '../styles/footer.css';

export default function Footer() {
    return (
        <footer className="inm-footer">

            <div className="inm-footer-contenido">

                {/* IDENTIDAD */}
                <div className="inm-footer-marca">

                    <Link to="/" className="inm-footer-logo">
                        <span className="inm-footer-icono">
                            <Building2 size={23} strokeWidth={1.7} />
                        </span>

                        <span className="inm-footer-identidad">
                            <strong>INMOBILIA</strong>
                            <small>REAL ESTATE</small>
                        </span>
                    </Link>

                    <p>
                        Encuentra el lugar donde comienza
                        tu próxima historia.
                    </p>

                </div>

                {/* EXPLORAR */}
                <div className="inm-footer-enlaces">
                    <strong>Explorar</strong>

                    <Link to="/">Inicio</Link>
                    <Link to="/propiedades">Propiedades</Link>
                    <Link to="/iniciar-sesion">Mi cuenta</Link>
                </div>

                {/* INFORMACIÓN */}
                <div className="inm-footer-enlaces">
                    <strong>Información</strong>

                    <Link to="/#nosotros">Nosotros</Link>
                    <Link to="/#servicios">Servicios</Link>
                    <Link to="/registro">Crear cuenta</Link>
                </div>

            </div>

            {/* COPYRIGHT */}
            <div className="inm-footer-inferior">

                <span>
                    © 2026 INMOBILIA. Todos los derechos reservados.
                </span>

                <span>
                    Diseñado para encontrar tu próximo hogar.
                </span>

            </div>

        </footer>
    );
}
