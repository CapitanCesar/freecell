// Se ejecuta al cargar el DOM para aplicar la configuración recibida en la URL
document.addEventListener('DOMContentLoaded', () => {
    aplicarConfiguracionColores();
});

/**
 * Lee la URL y aplica la clase CSS para baraja de 4 colores si se especifica
 */
function aplicarConfiguracionColores() {
    const parametrosURL = new URLSearchParams(window.location.search);
    const modoColores = parametrosURL.get('colores');

    if (modoColores === 'cuatro') {
        document.body.classList.add('baraja-cuatro-colores');
    }
}

/**
 * LÓGICA DE INTERACCIÓN Y REGLAS DE SUPERMOVIMIENTOS EN FREECELL
 */

// 1. EVENTOS DE ARRASTRE
function arrastrar(evento) {
    const cartaInicial = evento.target;
    const contenedorOrigen = cartaInicial.parentElement;

    // Si se arrastra desde una casilla libre o sitio de llegada, solo se mueve esa carta
    if (!contenedorOrigen.classList.contains('columna')) {
        evento.dataTransfer.setData("text/plain", cartaInicial.id);
        return;
    }

    // Identificar y validar la subpila desde la carta seleccionada hasta la inferior
    const subpila = obtenerSubpilaValida(cartaInicial, contenedorOrigen);

    if (!subpila) {
        // Cancelar el arrastre si la secuencia de cartas no es válida
        evento.preventDefault();
        return;
    }

    // Guardar los IDs de todas las cartas de la subpila separados por comas
    const ids = subpila.map(carta => carta.id).join(",");
    evento.dataTransfer.setData("text/plain", ids);
}

function permitirSoltar(evento) {
    evento.preventDefault();
}

function soltarCarta(evento) {
    evento.preventDefault();
    
    const datosIDs = evento.dataTransfer.getData("text/plain");
    if (!datosIDs) return;

    const listaIDs = datosIDs.split(",");
    const primeraCarta = document.getElementById(listaIDs[0]);

    if (!primeraCarta) return;

    const zonaDestino = evento.target.closest('.columna, .casilla, .sitio-de-llegada');
    if (!zonaDestino) return;

    // Validar si la subpila completa puede moverse al destino
    if (esMovimientoValido(primeraCarta, listaIDs.length, zonaDestino)) {
        // Mover cada carta de la subpila en orden al nuevo destino
        listaIDs.forEach(id => {
            const carta = document.getElementById(id);
            if (carta) zonaDestino.appendChild(carta);
        });
    } else {
        // alert("¡Movimiento no permitido! Supera el límite de capacidad o incumple las reglas.");
    }
}

// 2. VALIDACIONES Y FÓRMULA DE POTENCIAS DE 2
function esMovimientoValido(cartaCabecera, cantidadCartas, destino) {
    const valCarta = convertirValorANumero(cartaCabecera.dataset.valor);
    const colorCarta = cartaCabecera.dataset.color;
    const paloCarta = cartaCabecera.dataset.palo;

    const cartasEnDestino = destino.querySelectorAll('.carta');

    // REGLA 1: CASILLAS LIBRES (Solo 1 carta a la vez)
    if (destino.classList.contains('casilla')) {
        return cartasEnDestino.length === 0 && cantidadCartas === 1;
    }

    // REGLA 2: SITIOS DE LLEGADA (Solo 1 carta a la vez, orden ascendente)
    if (destino.classList.contains('sitio-de-llegada')) {
        if (cantidadCartas > 1) return false;
        if (cartasEnDestino.length === 0) return valCarta === 1;
        
        const ultimaCarta = cartasEnDestino[cartasEnDestino.length - 1];
        return (paloCarta === ultimaCarta.dataset.palo) && 
               (valCarta === convertirValorANumero(ultimaCarta.dataset.valor) + 1);
    }

    // REGLA 3: COLUMNAS DEL TABLERO (Supermovimientos con fórmula de potencias)
    if (destino.classList.contains('columna')) {
        const destinoEsVacio = cartasEnDestino.length === 0;

        // Validar capacidad máxima permitida por el tablero
        const capacidadMaxima = calcularCapacidadMaxima(destinoEsVacio);
        if (cantidadCartas > capacidadMaxima) return false;

        // Si la columna está vacía, acepta cualquier secuencia que respete el límite
        if (destinoEsVacio) return true;

        // Si la columna tiene cartas, la cabecera del bloque debe encajar en color y valor
        const ultimaCarta = cartasEnDestino[cartasEnDestino.length - 1];
        const valUltima = convertirValorANumero(ultimaCarta.dataset.valor);
        const colorUltimo = ultimaCarta.dataset.color;

        return (colorCarta !== colorUltimo) && (valCarta === valUltima - 1);
    }

    return false;
}

/**
 * Calcula el límite de cartas a mover usando: (1 + N) * 2^M
 */
function calcularCapacidadMaxima(destinoEsColumnaVacia) {
    // N = Casillas libres totalmente vacías
    const casillasVacias = Array.from(document.querySelectorAll('.casilla'))
        .filter(c => c.querySelectorAll('.carta').length === 0).length;

    // M = Columnas del tablero totalmente vacías
    let columnasVacias = Array.from(document.querySelectorAll('.tablero .columna'))
        .filter(c => c.querySelectorAll('.carta').length === 0).length;

    // Si el destino es una columna vacía, no cuenta como espacio auxiliar
    if (destinoEsColumnaVacia && columnasVacias > 0) {
        columnasVacias -= 1;
    }

    // Fórmula oficial: (1 + N) * 2^M
    return (1 + casillasVacias) * Math.pow(2, columnasVacias);
}

/**
 * Extrae y verifica si el grupo de cartas desde la seleccionada es legal
 */
function obtenerSubpilaValida(cartaInicial, columna) {
    const cartas = Array.from(columna.querySelectorAll('.carta'));
    const indiceInicial = cartas.indexOf(cartaInicial);
    const subpila = cartas.slice(indiceInicial);

    // Verificar que cada par consecutivo tenga color opuesto y valor descendente
    for (let i = 0; i < subpila.length - 1; i++) {
        const actual = subpila[i];
        const siguiente = subpila[i + 1];

        const valAct = convertirValorANumero(actual.dataset.valor);
        const valSig = convertirValorANumero(siguiente.dataset.valor);

        if (actual.dataset.color === siguiente.dataset.color || valAct !== valSig + 1) {
            return null; // Cadena rota o no válida
        }
    }
    return subpila;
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