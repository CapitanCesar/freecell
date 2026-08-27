/**
 * LÓGICA DE INTERACCIÓN Y REGLAS DE FREECELL
 */

// 1. EVENTOS DE ARRASTRE
function arrastrar(evento) {
    const carta = evento.target;
    const contenedorPadre = carta.parentElement;
    const cartasEnContenedor = contenedorPadre.querySelectorAll('.carta');

    // Evita arrastrar cartas ocultas bajo la pila si no es casilla libre
    if (cartasEnContenedor[cartasEnContenedor.length - 1] !== carta && !contenedorPadre.classList.contains('casilla')) {
        evento.preventDefault();
        return;
    }

    evento.dataTransfer.setData("text/plain", carta.id);
}

function permitirSoltar(evento) {
    evento.preventDefault();
}

function soltarCarta(evento) {
    evento.preventDefault();
    
    const idCarta = evento.dataTransfer.getData("text/plain");
    const cartaArrastrada = document.getElementById(idCarta);

    if (!cartaArrastrada) return;

    const zonaDestino = evento.target.closest('.columna, .casilla, .sitio-de-llegada');
    if (!zonaDestino) return;

    if (esMovimientoValido(cartaArrastrada, zonaDestino)) {
        zonaDestino.appendChild(cartaArrastrada);
    } else {
        // alert("¡Movimiento no permitido según las reglas de Freecell!");
    }
}

// 2. REGLAS Y VALIDACIONES
function esMovimientoValido(carta, destino) {
    const valCarta = convertirValorANumero(carta.dataset.valor);
    const colorCarta = carta.dataset.color;
    const paloCarta = carta.dataset.palo;

    const cartasEnDestino = destino.querySelectorAll('.carta');

    // Regla 1: Casillas libres (Máximo 1 carta)
    if (destino.classList.contains('casilla')) {
        return cartasEnDestino.length === 0;
    }

    // Regla 2: Sitios de llegada (Mismo palo, en orden ascendente iniciando con As)
    if (destino.classList.contains('sitio-de-llegada')) {
        if (cartasEnDestino.length === 0) {
            return valCarta === 1;
        }
        const ultimaCarta = cartasEnDestino[cartasEnDestino.length - 1];
        const valUltima = convertirValorANumero(ultimaCarta.dataset.valor);
        const paloUltima = ultimaCarta.dataset.palo;

        return (paloCarta === paloUltima) && (valCarta === valUltima + 1);
    }

    // Regla 3: Columnas del tablero (Color opuesto, orden descendente)
    if (destino.classList.contains('columna')) {
        if (cartasEnDestino.length === 0) {
            return true;
        }
        const ultimaCarta = cartasEnDestino[cartasEnDestino.length - 1];
        const valUltima = convertirValorANumero(ultimaCarta.dataset.valor);
        const colorUltimo = ultimaCarta.dataset.color;

        return (colorCarta !== colorUltimo) && (valCarta === valUltima - 1);
    }

    return false;
}

// 3. AYUDANTES
function convertirValorANumero(valorTexto) {
    switch(valorTexto) {
        case 'A': return 1;
        case 'J': return 11;
        case 'Q': return 12;
        case 'K': return 13;
        default: return parseInt(valorTexto);
    }
}