// ===========================
// 📘 Sistema de Notas Mejorado
// ===========================

// Referencias a elementos del DOM
const form = document.getElementById("nota-form");
const listaNotas = document.getElementById("lista-notas");
const totalNotas = document.getElementById("total-notas");
const notasAprobadas = document.getElementById("notas-aprobadas");
const notasPerdidas = document.getElementById("notas-perdidas");
const limpiarBtn = document.getElementById("limpiar-btn");

// --- Cargar notas almacenadas en localStorage ---
let notas = JSON.parse(localStorage.getItem("notas")) || [];

// Función para guardar en localStorage
function guardarEnLocalStorage() {
    localStorage.setItem("notas", JSON.stringify(notas));
}

// --- Eliminar una nota (HECHA GLOBAL para onclick) ---
// Se hizo global para que sea accesible desde el HTML generado por renderizarTabla
window.eliminarNota = function(index) {
    if (confirm("¿Deseas eliminar este registro?")) {
        notas.splice(index, 1);
        guardarEnLocalStorage();
        renderizarTabla();
    }
};

// --- Renderizar Tabla de Notas ---
function renderizarTabla() {
    if (notas.length === 0) {
        listaNotas.innerHTML = "<p>No hay notas registradas aún.</p>";
        actualizarResumen();
        return;
    }

    // Crear tabla - Se han quitado los estilos inline para usar estiloBeta.css
    let tablaHTML = `
        <table>
            <thead>
                <tr>
                    <th>Documento</th>
                    <th>Nombre</th>
                    <th>Nota 1</th>
                    <th>Nota 2</th>
                    <th>Nota 3</th>
                    <th>Definitiva</th>
                    <th>Acción</th>
                </tr>
            </thead>
            <tbody>
    `;

    notas.forEach((n, index) => {
        // LÓGICA DINÁMICA: Determinar la clase CSS (aprobada o perdida)
        const rowClass = n.definitiva >= 3.0 ? 'aprobada' : 'perdida';

        tablaHTML += `
            <tr class="${rowClass}">
                <td>${n.documento}</td>
                <td>${n.nombre}</td>
                <td>${n.nota1}</td>
                <td>${n.nota2}</td>
                <td>${n.nota3}</td>
                <td>${n.definitiva.toFixed(2)}</td>
                <td>
                    <button onclick="eliminarNota(${index})">🗑️</button>
                </td>
            </tr>
        `;
    });

    tablaHTML += "</tbody></table>";
    listaNotas.innerHTML = tablaHTML;

    actualizarResumen();
}

// --- Actualizar resumen ---
function actualizarResumen() {
    const total = notas.length;
    const aprobadas = notas.filter(n => n.definitiva >= 3.0).length;
    const perdidas = total - aprobadas;

    totalNotas.textContent = total;
    notasAprobadas.textContent = aprobadas;
    notasPerdidas.textContent = perdidas;
}

// --- Manejo del formulario ---
form.addEventListener("submit", e => {
    e.preventDefault();

    const documento = document.getElementById("documento").value.trim();
    const nombre = document.getElementById("nombre").value.trim();
    const nota1 = parseFloat(document.getElementById("nota1").value);
    const nota2 = parseFloat(document.getElementById("nota2").value);
    const nota3 = parseFloat(document.getElementById("nota3").value);

    if (isNaN(nota1) || isNaN(nota2) || isNaN(nota3)) {
        alert("Por favor ingresa las tres notas válidas (entre 0.0 y 5.0).");
        return;
    }

    // CÁLCULO DE LA NOTA FINAL (PROMEDIO)
    const definitiva = ((nota1 + nota2 + nota3) / 3);

    const nuevaNota = { documento, nombre, nota1, nota2, nota3, definitiva };
    notas.push(nuevaNota);

    guardarEnLocalStorage();
    renderizarTabla();
    form.reset();
});

// --- Botón para limpiar formulario y registros ---
limpiarBtn.addEventListener("click", () => {
    if (confirm("¿Deseas borrar todos los registros?")) {
        notas = [];
        guardarEnLocalStorage();
        renderizarTabla();
    }
});

// --- Al cargar la página ---
document.addEventListener("DOMContentLoaded", renderizarTabla);