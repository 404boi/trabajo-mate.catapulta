// --- CONFIGURACIÓN INICIAL ---
const canvas = document.getElementById('simulacionCanvas');
const ctx = canvas.getContext('2d');

// Elementos del DOM
const inputAngulo = document.getElementById('angulo');
const inputVelocidad = document.getElementById('velocidad');
const spanAngulo = document.getElementById('valorAngulo');
const spanVelocidad = document.getElementById('valorVelocidad');
const btnLanzar = document.getElementById('btnLanzar');
const btnLimpiar = document.getElementById('btnLimpiar');

// Elementos de Resultados
const resDistancia = document.getElementById('resDistancia');
const resAltura = document.getElementById('resAltura');
const resTiempo = document.getElementById('resTiempo');

// Constantes Físicas
const GRAVEDAD = 9.8; 
const ESCALA = 5; 
const ORIGEN_X = 50; 
let ORIGEN_Y = canvas.height - 20;

// Variables de Animación y Física
let animationId;
let tiempo = 0;
let v0x, v0y;
let trayectoria = [];
let maxAlturaAlcanzada = 0;

//  Variables de la CÁMARA (Para arrastrar) ---
let cameraX = 0;
let cameraY = 0;
let isDragging = false;
let startDragX, startDragY;

// --- EVENTOS DE CONTROLES ---
inputAngulo.addEventListener('input', () => {
    spanAngulo.textContent = inputAngulo.value;
    dibujarEscenario();
});

inputVelocidad.addEventListener('input', () => {
    spanVelocidad.textContent = inputVelocidad.value;
});

btnLanzar.addEventListener('click', iniciarLanzamiento);

btnLimpiar.addEventListener('click', () => {
    cancelAnimationFrame(animationId);
    trayectoria = [];
    tiempo = 0;
    maxAlturaAlcanzada = 0;
    
    // Resetear cámara y resultados
    cameraX = 0;
    cameraY = 0;
    resDistancia.textContent = "0.00";
    resAltura.textContent = "0.00";
    resTiempo.textContent = "0.00";
    
    dibujarEscenario();
});


canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    // Guardamos dónde empezó el clic
    startDragX = e.clientX;
    startDragY = e.clientY;
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDragging) return;

    // Calcular cuánto se movió el mouse
    const dx = e.clientX - startDragX;
    const dy = e.clientY - startDragY;

    // Mover la cámara
    cameraX += dx;
    cameraY += dy;

    // Actualizar la posición de inicio para el siguiente movimiento
    startDragX = e.clientX;
    startDragY = e.clientY;

    dibujarEscenario(); // Redibujar con la nueva posición
});

canvas.addEventListener('mouseup', () => {
    isDragging = false;
});

canvas.addEventListener('mouseleave', () => {
    isDragging = false; // Si el mouse se sale del canvas, dejar de arrastrar
});


// --- FUNCIONES LÓGICAS ---

function dibujarEscenario() {
    // 1. Limpiar la pantalla completa (esto siempre es fijo respecto a la ventana)
    ctx.setTransform(1, 0, 0, 1, 0, 0); 
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 2. Aplicar la CÁMARA (Trasladar el contexto)
    ctx.translate(cameraX, cameraY);

    ORIGEN_Y = canvas.height - 20;

    // 3. Dibujar Suelo "Infinito"
    ctx.beginPath();
    ctx.moveTo(-50000, ORIGEN_Y); 
    ctx.lineTo(50000, ORIGEN_Y);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 4. Dibujar Catapulta (Fija en el mundo, se mueve con la cámara)
    ctx.fillStyle = '#555';
    ctx.fillRect(ORIGEN_X - 10, ORIGEN_Y - 20, 20, 20);

    // 5. Dibujar Rastro
    if (trayectoria.length > 0) {
        ctx.beginPath();
        ctx.moveTo(trayectoria[0].x, trayectoria[0].y);
        for (let punto of trayectoria) {
            ctx.lineTo(punto.x, punto.y);
        }
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    
    // 6. Dibujar Proyectil en su última posición
    if (trayectoria.length > 0) {
        let ultimoPunto = trayectoria[trayectoria.length - 1];
        ctx.beginPath();
        ctx.arc(ultimoPunto.x, ultimoPunto.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#28a745';
        ctx.fill();
        ctx.closePath();
    }
}

function iniciarLanzamiento() {
    if (animationId) cancelAnimationFrame(animationId);
    
    cameraX = 0;
    cameraY = 0;

    tiempo = 0;
    trayectoria = [];
    maxAlturaAlcanzada = 0;
    
    const anguloGrados = parseFloat(inputAngulo.value);
    const velocidadInicial = parseFloat(inputVelocidad.value);
    const anguloRadianes = anguloGrados * (Math.PI / 180);

    v0x = velocidadInicial * Math.cos(anguloRadianes);
    v0y = velocidadInicial * Math.sin(anguloRadianes);

    animar();
}

function animar() {
    tiempo += 0.1; 

    let distanciaX = v0x * tiempo;
    let alturaY = (v0y * tiempo) - (0.5 * GRAVEDAD * Math.pow(tiempo, 2));

    if (alturaY > maxAlturaAlcanzada) {
        maxAlturaAlcanzada = alturaY;
    }

    let mundoX = ORIGEN_X + (distanciaX * ESCALA);
    let mundoY = ORIGEN_Y - (alturaY * ESCALA);

    trayectoria.push({ x: mundoX, y: mundoY });

    dibujarEscenario();

    if (mundoY < ORIGEN_Y) { 
        animationId = requestAnimationFrame(animar);
    } else {
        console.log("Aterrizaje");
        resDistancia.textContent = distanciaX.toFixed(2);
        resAltura.textContent = maxAlturaAlcanzada.toFixed(2);
        resTiempo.textContent = tiempo.toFixed(2);
    }
}

// Dibujo inicial
dibujarEscenario();