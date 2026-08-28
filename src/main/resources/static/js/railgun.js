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

/**
 * Procesa la colocación de cartas en las casillas del perímetro (Figuras y Armaduras).
 * Garantiza que solo las figuras con estado "viva" puedan recibir incrementos de armadura.
 * 
 * @param {HTMLElement} casilla - Elemento del DOM que representa la casilla del perímetro.
 * @param {Object} datosCarta - Información de la carta (valor, esFigura, etc.).
 * @param {HTMLElement} cartaElemento - Elemento HTML de la carta que se desplaza.
 */
function procesarPerimetro(casilla, datosCarta, cartaElemento) {
    // 1. Verificar si hay una figura en la casilla y obtener su estado actual
    const tieneFigura = Array.from(casilla.querySelectorAll('.carta'))
        .some(c => ['J', 'Q', 'K'].includes(c.dataset.valor));

    const estadoFigura = casilla.getAttribute("data-estado");

    // 2. CASO A: Colocación de una nueva Figura (J, Q, K)
    if (datosCarta.esFigura) {
        // No permite colocar una figura si la casilla ya contiene una
        if (tieneFigura) return;

        colocarCartaEnCasilla(casilla, cartaElemento);
        casilla.setAttribute("data-estado", "viva");
        casilla.setAttribute("data-armadura", "0");
        agregarLogCombate(`Figura ${datosCarta.valor} colocada en el perímetro.`, 'info');

    // 3. CASO B: Colocación de Armadura (Cartas numéricas del 2 al 10)
    } else if (datosCarta.valor !== 'A') {
        // CONDICIÓN CORREGIDA: Requiere que exista la figura Y que su estado sea estrictamente "viva"
        if (!tieneFigura || estadoFigura !== "viva") {
            agregarLogCombate(`Acción no permitida: La figura no está viva para recibir armadura.`, 'fallo');
            return;
        }

        colocarCartaEnCasilla(casilla, cartaElemento);
        recargarArmaduraFigura(casilla);
        const armaduraTotal = casilla.getAttribute("data-armadura");
        agregarLogCombate(`Armadura incrementada a +${armaduraTotal} en la figura.`, 'info');

    // 4. CASO C: Los Ases ('A') no se pueden usar en el perímetro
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
// 5. SISTEMA DE ATAQUE Y LOGGING (CON FILTRADO POR COLOR Y PALO)
// ==========================================

function ejecutarAtaqueDesdeCentro(filaOrigen, colOrigen) {
    const direcciones = [
        { nombre: 'Izquierda', deltaF: 0,  deltaC: -1, fTarget: filaOrigen, cTarget: 0 },
        { nombre: 'Derecha',   deltaF: 0,  deltaC: 1,  fTarget: filaOrigen, cTarget: 4 },
        { nombre: 'Superior',  deltaF: -1, deltaC: 0,  fTarget: 0,          cTarget: colOrigen },
        { nombre: 'Inferior',  deltaF: 1,  deltaC: 0,  fTarget: 4,          cTarget: colOrigen }
    ];

    direcciones.forEach(dir => procesarAtaqueDireccion(filaOrigen, colOrigen, dir));
}

function procesarAtaqueDireccion(filaOrigen, colOrigen, config) {
    const { nombre, deltaF, deltaC, fTarget, cTarget } = config;
    const cartasAtacantes = [];

    let f = filaOrigen + deltaF;
    let c = colOrigen + deltaC;

    // Recorrer casillas del centro (1 a 3) acumulando los objetos de las cartas superiores
    while (f >= 1 && f <= 3 && c >= 1 && c <= 3) {
        const cartaSuperior = obtenerCartaSuperior(f, c);
        if (cartaSuperior) {
            cartasAtacantes.push(cartaSuperior);
        }
        f += deltaF;
        c += deltaC;
    }

    if (cartasAtacantes.length > 0) {
        evaluarAtaqueAFigura(fTarget, cTarget, cartasAtacantes, nombre);
    }
}

/**
 * Devuelve un objeto con la información completa de la carta superior visible
 */
function obtenerCartaSuperior(fila, columna) {
    const casilla = obtenerCasilla(fila, columna);
    if (!casilla) return null;

    const cartas = casilla.querySelectorAll('.carta');
    if (cartas.length === 0) return null;

    const cartaElemento = cartas[cartas.length - 1];
    const valorRaw = cartaElemento.dataset.valor;
	const paloRaw = cartaElemento.dataset.palo;
    
    return {
        valor: convertirValorANumero(valorRaw),
        palo: paloRaw,
        color: obtenerColorDePalo(paloRaw),
        elemento: cartaElemento
    };
}

/**
 * Evalúa el ataque sobre una figura del perímetro resolviendo la fuerza filtrada
 * como un valor numérico entero para evitar errores de conversión a texto.
 * 
 * @param {number} filaObjetivo - Coordenada de fila de la casilla objetivo.
 * @param {number} colObjetivo - Coordenada de columna de la casilla objetivo.
 * @param {Array<Object>} cartasAtacantes - Arreglo de objetos { valor, palo, color }.
 * @param {string} direccionNombre - Nombre de la dirección ('Izquierda', 'Derecha', etc.).
 */
function evaluarAtaqueAFigura(filaObjetivo, colObjetivo, cartasAtacantes, direccionNombre) {
    const casillaFigura = obtenerCasilla(filaObjetivo, colObjetivo);
    if (!casillaFigura) return;

    const estado = casillaFigura.getAttribute("data-estado");
    if (estado !== "viva") return;

    // Buscar la carta de la figura dentro de la casilla
    const cartaFiguraEl = Array.from(casillaFigura.querySelectorAll('.carta'))
        .find(c => ['J', 'Q', 'K'].includes(c.dataset.valor));

    if (!cartaFiguraEl) return;

    const tipoFigura = cartaFiguraEl.dataset.valor;
    const paloFigura = cartaFiguraEl.dataset.palo;
    const colorFigura = obtenerColorDePalo(cartaFiguraEl.dataset.palo);

    // 1. Filtrar el arreglo de objetos según la resistencia de la figura
    const cartasEfectivas = cartasAtacantes.filter(carta => {
        if (tipoFigura === 'J') return true;                          // Sota: recibe todo
        if (tipoFigura === 'Q') return carta.color === colorFigura;   // Reina: mismo color
        if (tipoFigura === 'K') return carta.palo === paloFigura;     // Rey: mismo palo
        return false;
    });

    // 2. CONVERSIÓN A NÚMERO: Sumar la propiedad .valor de cada carta
    const fuerzaBruta = cartasAtacantes.reduce((suma, c) => suma + (Number(c.valor) || 0), 0);
    const fuerzaEfectiva = cartasEfectivas.reduce((suma, c) => suma + (Number(c.valor) || 0), 0);

    const valorBaseFigura = convertirValorANumero(tipoFigura);
    const armadura = parseInt(casillaFigura.getAttribute("data-armadura") || "0");
    const defensaTotal = valorBaseFigura + armadura;

    // 3. Impresión de mensajes usando los números calculados
    if (fuerzaEfectiva > 0) {
        agregarLogCombate(
            `⚔️ Ataque ${direccionNombre} -> ${tipoFigura} de ${paloFigura}: Fuerza Efectiva = ${fuerzaEfectiva} (Bruta: ${fuerzaBruta})`,
            'ataque'
        );
		if (fuerzaEfectiva > defensaTotal) {
		    casillaFigura.setAttribute("data-estado", "derrotada");
		    actualizarEstadoJuego();
		    agregarLogCombate(`💥 ¡ÉXITO! ${tipoFigura} de ${paloFigura} derrotada.`, 'victoria');
		} else if (fuerzaBruta > 0) {
		    agregarLogCombate(`🛡️ ${tipoFigura} de ${paloFigura} resistió el ataque.`, 'fallo');
		}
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

function obtenerColorDePalo(paloNormalizado) {
    if (['corazones', 'diamantes'].includes(paloNormalizado)) {
        return 'rojo';
    }
    if (['picas', 'treboles'].includes(paloNormalizado)) {
        return 'negro';
    }
    return '';
}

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