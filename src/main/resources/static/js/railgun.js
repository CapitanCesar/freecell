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
 * LÓGICA DE INTERACCIÓN Y REGLAS DEL CAÑÓN DE RIEL
 */

// ==========================================
// 1. MANEJADORES DE EVENTOS PRINCIPALES
// ==========================================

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

    const esPerimetro = casillaDestino.classList.contains('perimetro');
    const esCentro = casillaDestino.classList.contains('centro');

    if (!esMovimientoPermitido(casillaDestino, datosCarta, esPerimetro)) return;

    if (esPerimetro) {
        procesarPerimetro(casillaDestino, datosCarta, cartaElemento);
    } else if (esCentro) {
        procesarCentro(casillaDestino, datosCarta, cartaElemento);
    }
}

// ==========================================
// 2. VALIDACIONES Y REGLAS GENERALES
// ==========================================

function esMovimientoPermitido(casillaDestino, datosCarta, esPerimetro) {
    const esEsquina = casillaDestino.classList.contains('esquina');
    if (esEsquina) return false;
    if (datosCarta.esFigura && !esPerimetro) return false;
    return true;
}

// ==========================================
// 3. LÓGICA DEL PERÍMETRO
// ==========================================

function procesarPerimetro(casilla, datosCarta, cartaElemento) {
    const tieneFigura = Array.from(casilla.querySelectorAll('.carta'))
        .some(c => ['J', 'Q', 'K'].includes(c.dataset.valor));

    if (datosCarta.esFigura) {
        if (tieneFigura) return;

        colocarCartaEnCasilla(casilla, cartaElemento);
        casilla.setAttribute("data-estado", "viva");
        casilla.setAttribute("data-armadura", "0");
        agregarLogCombate(`Figura ${datosCarta.valor} colocada en el perímetro.`, 'info');

    } else if (datosCarta.valor !== 'A') {
        if (!tieneFigura) return;

        colocarCartaEnCasilla(casilla, cartaElemento);
        recargarArmaduraFigura(casilla);
        const armaduraTotal = casilla.getAttribute("data-armadura");
        agregarLogCombate(`Armadura incrementada a +${armaduraTotal} en la figura.`, 'info');
    } else {
        return;
    }

    actualizarEstadoJuego();
}

// ==========================================
// 4. LÓGICA DEL CENTRO
// ==========================================

function procesarCentro(casilla, datosCarta, cartaElemento) {
    const esAs = datosCarta.valor === 'A';
    const cartasEnCasilla = Array.from(casilla.querySelectorAll('.carta'));

    if (esAs) {
        ejecutarJugadaAs(casilla, cartaElemento, cartasEnCasilla);
        agregarLogCombate(`¡AS jugado! Cartas de la casilla devueltas al mazo.`, 'info');
    } else {
        if (!esValorNumericoValido(cartasEnCasilla, datosCarta.valor)) return;
        colocarCartaEnCasilla(casilla, cartaElemento);
		agregarLogCombate(`Carta ${datosCarta.valor} colocada en el tablero.`, 'info');
    }

    actualizarEstadoJuego();

    const fila = parseInt(casilla.dataset.fila);
    const columna = parseInt(casilla.dataset.columna);
    ejecutarAtaqueDesdeCentro(fila, columna);
}

function esValorNumericoValido(cartasEnCasilla, valorArrastrado) {
    if (cartasEnCasilla.length === 0) return true;

    const cartaSuperior = cartasEnCasilla[cartasEnCasilla.length - 1];
    const valorSuperior = convertirValorANumero(cartaSuperior.dataset.valor);
    const valorNuevo = convertirValorANumero(valorArrastrado);

    return valorNuevo > valorSuperior;
}

function ejecutarJugadaAs(casillaDestino, cartaElemento, cartasEnCasilla) {
    const contenedorMazo = document.getElementById('casilla-robo');
    const primerHijoMazo = contenedorMazo.firstChild;

    cartasEnCasilla.forEach(carta => {
        prepararCartaParaMazo(carta);
        contenedorMazo.insertBefore(carta, primerHijoMazo);
    });

    colocarCartaEnCasilla(casillaDestino, cartaElemento);
}

function colocarCartaEnCasilla(casilla, cartaElemento) {
    casilla.appendChild(cartaElemento);
    cartaElemento.removeAttribute("draggable");
}

// ==========================================
// 5. SISTEMA DE ATAQUE Y LOGGING (ACTUALIZADO)
// ==========================================

function ejecutarAtaqueDesdeCentro(filaOrigen, colOrigen) {
    // 1. ATAQUE HORIZONTAL
    let sumaFila = 0;
    for (let c = 1; c <= 3; c++) {
        if (c !== colOrigen) {
            sumaFila += obtenerValorCartaSuperior(filaOrigen, c);
        }
    }
    agregarLogCombate(`⚔️ Ataque Horizontal (Fila ${filaOrigen}): Fuerza total = ${sumaFila}`, 'ataque');
    evaluarAtaqueAFigura(filaOrigen, 0, sumaFila, 'Izquierda');
    evaluarAtaqueAFigura(filaOrigen, 4, sumaFila, 'Derecha');

    // 2. ATAQUE VERTICAL
    let sumaColumna = 0;
    for (let f = 1; f <= 3; f++) {
        if (f !== filaOrigen) {
            sumaColumna += obtenerValorCartaSuperior(f, colOrigen);
        }
    }
    agregarLogCombate(`⚔️ Ataque Vertical (Columna ${colOrigen}): Fuerza total = ${sumaColumna}`, 'ataque');
    evaluarAtaqueAFigura(0, colOrigen, sumaColumna, 'Superior');
    evaluarAtaqueAFigura(4, colOrigen, sumaColumna, 'Inferior');
}

function obtenerValorCartaSuperior(fila, columna) {
    const casilla = obtenerCasilla(fila, columna);
    if (!casilla) return 0;

    const cartas = casilla.querySelectorAll('.carta');
    if (cartas.length === 0) return 0;

    const cartaSuperior = cartas[cartas.length - 1];
    return convertirValorANumero(cartaSuperior.dataset.valor);
}

function evaluarAtaqueAFigura(filaObjetivo, colObjetivo, fuerzaAtaque, posicion) {
    const casillaFigura = obtenerCasilla(filaObjetivo, colObjetivo);
    if (!casillaFigura) return;

    const estado = casillaFigura.getAttribute("data-estado");
    if (estado !== "viva") return; // Solo evalúa si hay una figura viva

    const cartaFigura = Array.from(casillaFigura.querySelectorAll('.carta'))
        .find(c => ['J', 'Q', 'K'].includes(c.dataset.valor));

    if (!cartaFigura) return;

    const valorBaseFigura = convertirValorANumero(cartaFigura.dataset.valor);
    const armadura = parseInt(casillaFigura.getAttribute("data-armadura") || "0");
    const defensaTotal = valorBaseFigura + armadura;

    if (fuerzaAtaque > defensaTotal) {
        casillaFigura.setAttribute("data-estado", "derrotada");
        actualizarEstadoJuego();
        agregarLogCombate(`💥 ¡ÉXITO! Figura ${cartaFigura.dataset.valor} (${posicion}) derrotada. Fuerza ${fuerzaAtaque} > Defensa ${defensaTotal}`, 'victoria');
    } else {
        agregarLogCombate(`🛡️ Figura ${cartaFigura.dataset.valor} (${posicion}) resistió el ataque. Fuerza ${fuerzaAtaque} <= Defensa ${defensaTotal}`, 'fallo');
    }
}

/**
 * Agrega un mensaje formateado al panel de log de combate
 */
function agregarLogCombate(texto, tipo = 'info') {
    const contenedorLog = document.getElementById('log-combate-mensajes');
    if (!contenedorLog) return;

    const entrada = document.createElement('div');
    entrada.className = `mensaje-log ${tipo}`;
    entrada.innerText = texto;

    contenedorLog.appendChild(entrada);
    contenedorLog.scrollTop = contenedorLog.scrollHeight; // Desplazamiento automático al final
}

// ==========================================
// 6. UTILIDADES Y AUXILIARES
// ==========================================

function recargarArmaduraFigura(casilla) {
    const cartas = Array.from(casilla.querySelectorAll('.carta'));
    let armaduraTotal = 0;

    cartas.forEach(carta => {
        const val = carta.dataset.valor;
        if (!['J', 'Q', 'K', 'A'].includes(val)) {
            armaduraTotal += convertirValorANumero(val);
        }
    });

    casilla.setAttribute("data-armadura", armaduraTotal.toString());
}

function actualizarEstadoJuego() {
    actualizarContadorMazo();
    actualizarTitulosCasillas();
}

function actualizarContadorMazo() {
    const contenedorMazo = document.getElementById('casilla-robo');
    if (contenedorMazo) {
        const totalCartas = contenedorMazo.querySelectorAll('.carta').length;
        contenedorMazo.title = totalCartas + " carta(s)";
    }
}

function actualizarTitulosCasillas() {
    const casillas = document.querySelectorAll('.casilla-riel');
    casillas.forEach(casilla => {
        if (!casilla.classList.contains('esquina')) {
            const totalCartas = casilla.querySelectorAll('.carta').length;
            
            if (casilla.classList.contains('perimetro') && casilla.hasAttribute('data-estado')) {
                const estado = casilla.getAttribute('data-estado');
                const armadura = casilla.getAttribute('data-armadura') || '0';
                casilla.title = `Figura (${estado.toUpperCase()}) | Armadura: ${armadura} | ${totalCartas} carta(s)`;
            } else {
                casilla.title = totalCartas + " carta(s)";
            }
        }
    });
}

function obtenerCasilla(fila, columna) {
    return document.querySelector(`.casilla-riel[data-fila="${fila}"][data-columna="${columna}"]`);
}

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