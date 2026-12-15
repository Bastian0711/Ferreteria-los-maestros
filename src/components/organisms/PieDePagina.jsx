const ENLACES = [
    { ruta: "/nosotros", texto: "Nosotros" },
    { ruta: "/blog", texto: "Blog" },
    { ruta: "/contacto", texto: "Contacto" },
    { ruta: "/cobertura", texto: "Zona de despacho" },
];

function PieDePagina(props) {
    const anio = props.anio || new Date().getFullYear();

    // Con onNavegar se navega sin recargar la página; sin él, el enlace funciona igual (href)
    function ir(evento, ruta) {
        if (!props.onNavegar) return;
        evento.preventDefault();
        props.onNavegar(ruta);
    }

    return (
        <footer className="bg-dark text-white-50 py-4 mt-5">
            <div className="container text-center small">
                <nav aria-label="Enlaces del pie de página" className="mb-2">
                    {ENLACES.map((enlace) => (
                        <a key={enlace.ruta} href={enlace.ruta} onClick={(e) => ir(e, enlace.ruta)}
                            className="link-light link-underline-opacity-0 mx-2">
                            {enlace.texto}
                        </a>
                    ))}
                </nav>
                <p className="mb-1">{`© ${anio} Ferretería Los Maestros`}</p>
                <p className="mb-0">Atención en La Serena, Región de Coquimbo</p>
            </div>
        </footer>
    );
}

export default PieDePagina;
