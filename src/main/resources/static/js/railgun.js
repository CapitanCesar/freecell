/**
 * LÓGICA DE INTERACCIÓN Y REGLAS DEL CAÑÓN DE RIEL
 */

function arrastrarRobo(evento) {
    const carta = evento.target;
    evento.dataTransfer.setData("text/plain", JSON.stringify({
        id: carta.id,
        valor: carta.dataset.valor,
        esFigura: carta.dataset.esFigura === "true"
    }));
}

function permitirSoltar(evento) {
    evento.preventDefault();
}

function soltarEnCasilla(evento) {
    evento.preventDefault();
    const datosRaw = evento.dataTransfer.getData("text/plain");
    if (!datosRaw) return;

    const datosCarta = JSON.parse(datosRaw);
    const cartaElemento = document.getElementById(datosCarta.id);
    const casillaDestino = evento.currentTarget;

    const esEsquina = casillaDestino.classList.contains('esquina');
    const esPerimetro = casillaDestino.classList.contains('perimetro');
    const esCentro = casillaDestino.classList.contains('centro');

    // REGLA 1: Esquinas prohibidas
    if (esEsquina) return;

    // REGLA 2: Las figuras deben ir al perímetro
    if (datosCarta.esFigura) {
        if (!esPerimetro) {
            // alert("Las figuras solo pueden colocarse en el perímetro.");
            return;
        }
        casillaDestino.appendChild(cartaElemento);
        cartaElemento.removeAttribute("draggable");
        return;
    }

    // REGLA 3: Cartas numéricas y regla especial del AS en el centro 3x3
    if (esCentro) {
        const esAs = datosCarta.valor === 'A';
        const cartasEnCasilla = Array.from(casillaDestino.querySelectorAll('.carta'));

        if (esAs) {
            // === JUGADA ESPECIAL DEL AS ===
            const contenedorMazo = document.getElementById('casilla-robo');
            const primerHijoMazo = contenedorMazo.firstChild; // Referencia al fondo del mazo

            // 1. Devolver todas las cartas de la casilla al fondo del mazo manteniendo su orden
            cartasEnCasilla.forEach(carta => {
                prepararCartaParaMazo(carta);
                contenedorMazo.insertBefore(carta, primerHijoMazo);
            });

            // 2. Insertar también el As en la casilla
			casillaDestino.appendChild(cartaElemento);
			cartaElemento.removeAttribute("draggable");

        } else {
            // === JUGADA NORMAL DE NÚMEROS (2 a 10) ===
            if (cartasEnCasilla.length > 0) {
                const cartaSuperior = cartasEnCasilla[cartasEnCasilla.length - 1];
                const valorSuperior = convertirValorANumero(cartaSuperior.dataset.valor);
                const valorArrastrado = convertirValorANumero(datosCarta.valor);

                if (valorArrastrado <= valorSuperior) {
                    // alert("Debes colocar esta carta sobre una de valor MENOR.");
                    return;
                }
            }

            // Colocar la carta normalmente en la casilla centro
            casillaDestino.appendChild(cartaElemento);
            cartaElemento.removeAttribute("draggable");
        }

        // Actualizar el contador visual de cartas en el mazo de robo
        const restantes = document.getElementById('casilla-robo').children.length;
        document.getElementById('contador-mazo').innerText = restantes;
    }
}

/**
 * Función auxiliar para reactivar la propiedad de arrastre
 * al devolver una carta al mazo de robo.
 */
function prepararCartaParaMazo(elementoCarta) {
    elementoCarta.setAttribute("draggable", "true");
    elementoCarta.setAttribute("ondragstart", "arrastrarRobo(event)");
}

function convertirValorANumero(valor) {
    switch (valor) {
        case 'A': return 1;
        case 'J': return 11;
        case 'Q': return 12;
        case 'K': return 13;
        default: return parseInt(valor);
    }
}