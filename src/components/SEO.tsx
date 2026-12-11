import { Helmet } from 'react-helmet-async';

interface PropiedadesSEO {
    titulo: string;
    descripcion: string;
    noIndex?: boolean;
}

export default function SEO({
    titulo,
    descripcion,
    noIndex = false
}: PropiedadesSEO) {
    const nombreSitio = 'INMOBILIA';
    const tituloCompleto = `${titulo} | ${nombreSitio}`;

    return (
        <Helmet>
            <title>{tituloCompleto}</title>

            <meta
                name="description"
                content={descripcion}
            />

            <meta
                name="robots"
                content={noIndex ? 'noindex, nofollow' : 'index, follow'}
            />

            <meta
                property="og:type"
                content="website"
            />

            <meta
                property="og:site_name"
                content={nombreSitio}
            />

            <meta
                property="og:title"
                content={tituloCompleto}
            />

            <meta
                property="og:description"
                content={descripcion}
            />

            <meta
                name="twitter:card"
                content="summary"
            />

            <meta
                name="twitter:title"
                content={tituloCompleto}
            />

            <meta
                name="twitter:description"
                content={descripcion}
            />
        </Helmet>
    );
}
