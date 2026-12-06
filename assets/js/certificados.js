
const API_URL = "https://script.google.com/macros/s/AKfycbzWlu14nFNzdhH2_cxkAYz53AlCzIdiocUvB-Ers_EYmISRtgLW3NWCjF8hhMmDMaUUBA/exec";

const inputFolio = document.getElementById("folio");
const botonBuscar = document.getElementById("buscar");
const resultado = document.getElementById("resultado");

function buscarCertificado() {
    const folio = inputFolio.value.trim();

    if (!folio) {
        resultado.textContent = "Por favor, ingresa el folio del certificado.";
        return;
    }

    resultado.textContent = "Buscando certificado...";

    const url = `${API_URL}?folio=${encodeURIComponent(folio)}`;

    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error("Error al consultar la API");
            }
            return response.json();
        })
        .then(data => {
            resultado.innerHTML = "";

            if (!Array.isArray(data) || data.length === 0) {
                resultado.textContent = "No se encontró ningún certificado con ese folio.";
                return;
            }

            data.forEach(certificado => {
                if (certificado.estado !== "Válido") {
                    return;
                }

                const tarjeta = document.createElement("div");
                tarjeta.className = "certificate-valid";

                const titulo = document.createElement("h2");
                titulo.textContent = "Certificado válido";

                const nombreCertificado = document.createElement("p");
                nombreCertificado.textContent = `Nombre del certificado: ${certificado.nombreCertificado}`;

                const nombre = document.createElement("p");
                nombre.textContent = `Nombre: ${certificado.nombre}`;

                const diplomado = document.createElement("p");
                diplomado.textContent = `Diplomado: ${certificado.diplomado}`;

                const folioResultado = document.createElement("p");
                folioResultado.textContent = `Folio: ${certificado.folio}`;

                const fecha = document.createElement("p");
                fecha.textContent = `Fecha de emisión: ${certificado.fecha}`;

                tarjeta.append(
                    titulo,
                    nombreCertificado,
                    nombre,
                    diplomado,
                    folioResultado,
                    fecha
                );

                resultado.appendChild(tarjeta);
            });

            if (!resultado.hasChildNodes()) {
                resultado.textContent = "No se encontraron certificados válidos para este folio.";
            }
        })
        .catch(error => {
            console.error(error);
            resultado.textContent = "No fue posible consultar los certificados. Intenta nuevamente.";
        });
}

botonBuscar.addEventListener("click", buscarCertificado);

inputFolio.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        buscarCertificado();
    }
});
