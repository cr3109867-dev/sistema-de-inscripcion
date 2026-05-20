/*
================================================================================
ARCHIVO: script.js
FUNCION GENERAL:
Este archivo controla la lógica del formulario con validaciones mejoradas.
================================================================================
*/

const API_URL = "/api/inscripciones";
const formulario = document.getElementById("formularioInscripcion");
const nombre = document.getElementById("nombre");
const correo = document.getElementById("correo");
const edad = document.getElementById("edad");
const telefono = document.getElementById("telefono");
const taller = document.getElementById("taller");
const observacion = document.getElementById("observacion");
const mensajeGeneral = document.getElementById("mensajeGeneral");

const errorNombre = document.getElementById("errorNombre");
const errorCorreo = document.getElementById("errorCorreo");
const errorEdad = document.getElementById("errorEdad");
const errorTelefono = document.getElementById("errorTelefono");
const errorTaller = document.getElementById("errorTaller");
const listaInscripciones = document.getElementById("listaInscripciones");

function limpiarErrores() {
    errorNombre.textContent = "";
    errorCorreo.textContent = "";
    errorEdad.textContent = "";
    errorTelefono.textContent = "";
    errorTaller.textContent = "";
    mensajeGeneral.className = "mensaje oculto";
    mensajeGeneral.textContent = "";
}

function mostrarMensaje(texto, tipo) {
    mensajeGeneral.textContent = texto;
    mensajeGeneral.className = `mensaje ${tipo}`;
}

function validarFormulario() {
    limpiarErrores();
    let esValido = true;

    const valorNombre = nombre.value.trim();
    const valorCorreo = correo.value.trim();
    const valorEdad = edad.value.trim();
    const valorTelefono = telefono.value.trim();
    const valorTaller = taller.value;

    const reglaCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const reglaTelefono = /^\d{10}$/;

    if (valorNombre === "") {
        errorNombre.textContent = "⚠️ El nombre completo es obligatorio.";
        esValido = false;
    } else if (valorNombre.length < 3) {
        errorNombre.textContent = "⚠️ El nombre debe tener mínimo 3 caracteres.";
        esValido = false;
    }

    if (valorCorreo === "") {
        errorCorreo.textContent = "⚠️ El correo electrónico es obligatorio.";
        esValido = false;
    } else if (!reglaCorreo.test(valorCorreo)) {
        errorCorreo.textContent = "⚠️ El correo no es válido. Usa formato usuario@dominio.com";
        esValido = false;
    }

    if (valorEdad === "") {
        errorEdad.textContent = "⚠️ La edad es obligatoria.";
        esValido = false;
    } else if (Number(valorEdad) < 12) {
        errorEdad.textContent = "⚠️ La edad debe ser 12 años o más.";
        esValido = false;
    }

    if (valorTelefono === "") {
        errorTelefono.textContent = "⚠️ El número de contacto es obligatorio.";
        esValido = false;
    } else if (!reglaTelefono.test(valorTelefono)) {
        errorTelefono.textContent = "⚠️ El teléfono debe tener exactamente 10 números (solo dígitos).";
        esValido = false;
    }

    if (valorTaller === "") {
        errorTaller.textContent = "⚠️ Debes seleccionar un taller.";
        esValido = false;
    }

    return esValido;
}

function obtenerDatosFormulario() {
    return {
        nombre: nombre.value.trim(),
        correo: correo.value.trim(),
        edad: Number(edad.value.trim()),
        telefono: telefono.value.trim(),
        taller: taller.value,
        observacion: observacion.value.trim()
    };
}

async function cargarInscripciones() {
    try {
        const respuesta = await fetch(API_URL);
        const inscripciones = await respuesta.json();
        mostrarInscripciones(inscripciones);
    } catch (error) {
        listaInscripciones.innerHTML = "<p>No fue posible cargar las inscripciones.</p>";
    }
}

function mostrarInscripciones(inscripciones) {
    listaInscripciones.innerHTML = "";
    if (inscripciones.length === 0) {
        listaInscripciones.innerHTML = "<p>Aún no hay inscripciones registradas.</p>";
        return;
    }

    inscripciones.forEach((inscripcion) => {
        const tarjeta = document.createElement("div");
        tarjeta.className = "registro";
        tarjeta.innerHTML = `
            <h3>${inscripcion.nombre}</h3>
            <p><strong>Correo:</strong> ${inscripcion.correo}</p>
            <p><strong>Edad:</strong> ${inscripcion.edad}</p>
            <p><strong>Teléfono:</strong> ${inscripcion.telefono}</p>
            <p><strong>Taller:</strong> ${inscripcion.taller}</p>
            <p><strong>Observación:</strong> ${inscripcion.observacion || "Sin observación"}</p>
            <button class="boton-eliminar" onclick="eliminarInscripcion(${inscripcion.id})">🗑️ Eliminar</button>
        `;
        listaInscripciones.appendChild(tarjeta);
    });
}

async function eliminarInscripcion(id) {
    const confirmar = confirm("¿Deseas eliminar esta inscripción?");
    if (!confirmar) return;

    try {
        const respuesta = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(resultado.mensaje, "fallo");
            return;
        }

        mostrarMensaje("✅ Inscripción eliminada correctamente.", "exito");
        cargarInscripciones();
    } catch (error) {
        mostrarMensaje("No fue posible eliminar la inscripción.", "fallo");
    }
}

formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    const formularioValido = validarFormulario();

    if (!formularioValido) {
        mostrarMensaje("⚠️ Revisa los campos marcados antes de guardar la inscripción.", "fallo");
        return;
    }

    const datos = obtenerDatosFormulario();

    try {
        const respuesta = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(resultado.mensaje, "fallo");
            return;
        }

        mostrarMensaje("✅ Inscripción guardada con éxito. Tus datos fueron almacenados en la base de datos.", "exito");
        formulario.reset();
        cargarInscripciones();
    } catch (error) {
        mostrarMensaje("No fue posible conectar con el servidor.", "fallo");
    }
});

cargarInscripciones();
