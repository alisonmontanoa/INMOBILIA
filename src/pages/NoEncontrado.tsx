import { Link } from 'react-router-dom';
import { House, ArrowLeft, Search } from 'lucide-react';
import '../styles/no-encontrado.css';
import SEO from '../components/SEO';

export default function NoEncontrado() {
    return (
        <>
            <SEO
                titulo="No encontrado"
                descripcion="La página que estás buscando no existe, fue movida o la dirección que ingresaste es incorrecta."
                noIndex={true}
            />
        <main className="pagina-no-encontrada">

            <div className="error-contenedor">

                <Link to="/" className="error-logo">
                    <span className="error-logo-icono">
                        <House size={19} strokeWidth={1.6} />
                    </span>
                    <span>INMOBILIA</span>
                </Link>

                <div className="error-contenido">

                    <div className="error-decoracion">
                        <span className="error-numero">4</span>
                        <div className="error-ilustracion">
                            <Search size={58} strokeWidth={1.1} />
                            <span>?</span>
                        </div>
                        <span className="error-numero">4</span>
                    </div>

                    <span className="error-etiqueta">
                        ERROR 404 · PÁGINA NO ENCONTRADA
                    </span>

                    <h1>
                        Parece que este lugar
                        <br />
                        <span>no existe.</span>
                    </h1>

                    <p>
                        La página que estás buscando no existe,
                        fue movida o la dirección que ingresaste
                        es incorrecta.
                    </p>

                    <div className="error-acciones">
                        <Link to="/" className="error-boton-principal">
                            <House size={17} />
                            Volver al inicio
                        </Link>

                        <button
                            type="button"
                            className="error-boton-secundario"
                            onClick={() => window.history.back()}
                        >
                            <ArrowLeft size={17} />
                            Página anterior
                        </button>
                    </div>

                </div>

                <footer className="error-footer">
                    <span>INMOBILIA</span>
                    <span>ENCUENTRA EL LUGAR QUE MERECES</span>
                </footer>

            </div>

        </main>
    </>
    );
}
