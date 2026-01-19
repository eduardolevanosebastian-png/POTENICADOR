mostrarRetos();

let puntos = Number(localStorage.getItem("puntos")) || 0;

const retos = [
    { id: 1, texto: "Estudia 2 horas en un día", completado: false },
    { id: 2, texto: "Estudia 5 horas en la semana", completado: false },
    { id: 3, texto: "Registra 5 días de estudio", completado: false },
    { id: 4, texto: "Alcanza 20 horas totales", completado: false }
];

let avances = [];
let totalHoras = 0;

function registrarAvance() {
    const materia = document.getElementById("materia").value;
    const horas = Number(document.getElementById("horas").value);
    const fecha = document.getElementById("fecha").value;

    if (materia === "" || horas <= 0 || fecha === "") {
        alert("Completa todos los campos");
        return;
    }

    avances.push({ materia, horas, fecha });
    totalHoras += horas;
    
    verificarRetos();
    mostrarRetos();
    generarCalendario();
    actualizarLista();
    actualizarResumen();
    actualizarGrafico();
    generarCalendario();
    guardarDatos();

    document.getElementById("materia").value = "";
    document.getElementById("horas").value = "";
}


function actualizarLista() {
    const lista = document.getElementById("lista-avances");
    lista.innerHTML = "";

    avances.forEach(avance => {
        const li = document.createElement("li");
        li.textContent = `${avance.materia} - ${avance.horas} horas`;
        lista.appendChild(li);
    });
}

function actualizarResumen() {
    const promedio = (totalHoras / 7).toFixed(1);

    document.getElementById("totalHoras").textContent = totalHoras;
    document.getElementById("promedio").textContent = promedio;
    document.getElementById("rango").textContent = calcularRango(totalHoras);
}

function calcularRango(horas) {
    if (horas < 10) return "🔰 Iniciado";
    if (horas < 25) return "🥉 Bronce";
    if (horas < 40) return "🥈 Plata";
    return "🥇 Oro";
}
function actualizarGrafico() {
    const contenedor = document.getElementById("contenedor-grafico");
    contenedor.innerHTML = "";

    avances.forEach(avance => {
        const barra = document.createElement("div");
        barra.classList.add("barra");

        const altura = avance.horas * 10;
        barra.style.height = altura + "px";

        barra.innerHTML = `<span>${avance.materia}</span>`;
        contenedor.appendChild(barra);
    });
}
function reiniciar() {
    if (confirm("¿Seguro que deseas borrar todo tu progreso?")) {
        avances = [];
        totalHoras = 0;
        localStorage.clear();
        actualizarLista();
        actualizarResumen();
        actualizarGrafico();
    }
    function generarCalendario() {
    const calendario = document.getElementById("calendario");
    calendario.innerHTML = "";

    const hoy = new Date();
    const año = hoy.getFullYear();
    const mes = hoy.getMonth();

    const primerDia = new Date(año, mes, 1).getDay();
    const diasMes = new Date(año, mes + 1, 0).getDate();

    // Espacios vacíos antes del día 1
    for (let i = 0; i < primerDia; i++) {
        calendario.innerHTML += `<div></div>`;
    }

    for (let dia = 1; dia <= diasMes; dia++) {
        const fechaActual = `${año}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
        const estudiado = avances.some(a => a.fecha === fechaActual);

        const divDia = document.createElement("div");
        divDia.classList.add("dia");
        if (estudiado) divDia.classList.add("estudiado");

        divDia.textContent = dia;
        calendario.appendChild(divDia);
    }
}
function mostrarRetos() {
    const lista = document.getElementById("lista-retos");
    lista.innerHTML = "";

    retos.forEach(reto => {
        const li = document.createElement("li");
        li.textContent = reto.texto;

        if (reto.completado) {
            li.classList.add("reto-completado");
        }

        lista.appendChild(li);
    });

    document.getElementById("puntos").textContent = puntos;
    document.getElementById("nivel").textContent = calcularNivel(puntos);
}
function verificarRetos() {

    // Reto 1: 2 horas en un día
    const horasPorDia = {};
    avances.forEach(a => {
        horasPorDia[a.fecha] = (horasPorDia[a.fecha] || 0) + a.horas;
    });

    if (Object.values(horasPorDia).some(h => h >= 2)) completarReto(1);

    // Reto 2: 5 horas totales
    if (totalHoras >= 5) completarReto(2);

    // Reto 3: 5 días distintos
    const diasUnicos = new Set(avances.map(a => a.fecha));
    if (diasUnicos.size >= 5) completarReto(3);

    // Reto 4: 20 horas totales
    if (totalHoras >= 20) completarReto(4);
}
function completarReto(id) {
    const reto = retos.find(r => r.id === id);

    if (reto && !reto.completado) {
        reto.completado = true;
        puntos += 10;
        guardarGamificacion();
        mostrarRetos();
    }
}
function calcularNivel(puntos) {
    if (puntos < 20) return "📘 Novato";
    if (puntos < 40) return "📗 Constante";
    if (puntos < 60) return "📕 Avanzado";
    return "🏆 Maestro";
}
function guardarGamificacion() {
    localStorage.setItem("puntos", puntos);
}
function exportarExcel() {
    let csv = "Materia,Horas,Fecha\n";

    avances.forEach(a => {
        csv += `${a.materia},${a.horas},${a.fecha}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "progreso_academico.csv";
    enlace.click();

    URL.revokeObjectURL(url);
}
function exportarPDF() {
    window.print();
}
let tiempo = 25 * 60;
let intervalo = null;
let enfoqueActivo = JSON.parse(localStorage.getItem("enfoque")) || false;
function activarEnfoque() {
    if (!confirm("¿Deseas activar el modo enfoque? Se ocultarán distracciones.")) return;

    enfoqueActivo = true;
    localStorage.setItem("enfoque", true);

    ocultarDistracciones();
    iniciarTemporizador();
}
function desactivarEnfoque() {
    clearInterval(intervalo);
    tiempo = 25 * 60;

    enfoqueActivo = false;
    localStorage.setItem("enfoque", false);

    document.getElementById("modo-enfoque").style.display = "none";
    mostrarDistracciones();
}
function iniciarTemporizador() {
    document.getElementById("modo-enfoque").style.display = "block";

    intervalo = setInterval(() => {
        tiempo--;

        const min = String(Math.floor(tiempo / 60)).padStart(2, "0");
        const seg = String(tiempo % 60).padStart(2, "0");
        document.getElementById("temporizador").textContent = `${min}:${seg}`;

        if (tiempo <= 0) {
            clearInterval(intervalo);
            alert("¡Sesión completada! Buen trabajo 💪");
            desactivarEnfoque();
        }
    }, 1000);
}
function ocultarDistracciones() {
    document.querySelector(".grafico").style.display = "none";
    document.querySelector(".calendario").style.display = "none";
    document.querySelector(".retos").style.display = "none";
}

function mostrarDistracciones() {
    document.querySelector(".grafico").style.display = "block";
    document.querySelector(".calendario").style.display = "block";
    document.querySelector(".retos").style.display = "block";
}
if (enfoqueActivo) {
    ocultarDistracciones();
    iniciarTemporizador();
}
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("service-worker.js")
        .then(() => console.log("Service Worker activo"))
        .catch(error => console.log("Error:", error));
}
