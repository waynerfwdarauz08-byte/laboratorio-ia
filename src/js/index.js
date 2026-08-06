const form = document.getElementById("form-tarea");
const input = document.getElementById("input-tarea");
const lista = document.getElementById("lista-tareas");
const estadoVacio = document.getElementById("estado-vacio");
const contadorTexto = document.getElementById("contador-texto");
const filtros = document.querySelectorAll(".filtro");
const fechaSpan = document.getElementById("fecha");

let tareas = cargarTareas();
let filtroActivo = localStorage.getItem("filtroActivo") || "todas";

fechaSpan.textContent = new Date().toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
});

function cargarTareas() {
    const guardadas = localStorage.getItem("tareas");
    return guardadas ? JSON.parse(guardadas) : [];
}

function guardarTareas() {
    localStorage.setItem("tareas", JSON.stringify(tareas));
}

function actualizarContadores() {
  document.querySelector('[data-contador="todas"]').textContent = tareas.length;
  document.querySelector('[data-contador="pendientes"]').textContent =
    tareas.filter((t) => !t.completada).length;
  document.querySelector('[data-contador="completadas"]').textContent =
    tareas.filter((t) => t.completada).length;
}

function agregarTarea(texto) {
  const yaExiste = tareas.some(
    (t) => t.texto.toLowerCase() === texto.toLowerCase()
  );
  if (yaExiste) {
    alert("Esa tarea ya existe en tu lista.");
    return;
  }
  tareas.push({
    id: Date.now(),
    texto,
    completada: false,
  });
  guardarTareas();
  render();
}


function alternarPrioridad(id) {
  tareas = tareas.map((t) =>
    t.id === id ? { ...t, prioritaria: !t.prioritaria } : t
  );
  guardarTareas();
  render();
}


function alternarCompletada(id) {
    tareas = tareas.map((t) =>
        t.id === id ? { ...t, completada: !t.completada } : t
    );
    guardarTareas();
    render();
}
function borrarTarea(id) {
  const confirmar = confirm("¿Seguro que quieres borrar esta tarea?");
  if (!confirmar) return;

  tareas = tareas.filter((t) => t.id !== id);
  guardarTareas();
  render();
}

function borrarCompletadas() {
  const hayCompletadas = tareas.some((t) => t.completada);
  if (!hayCompletadas) return;

  const confirmar = confirm("¿Borrar todas las tareas completadas?");
  if (!confirmar) return;

  tareas = tareas.filter((t) => !t.completada);
  guardarTareas();
  render();
}

document.getElementById("borrar-completadas").addEventListener("click", borrarCompletadas);

function tareasFiltradas() {
    if (filtroActivo === "pendientes") return tareas.filter((t) => !t.completada);
    if (filtroActivo === "completadas") return tareas.filter((t) => t.completada);
    return tareas;
}

function crearElementoTarea(tarea) {
    const li = document.createElement("li");
    li.className = "tarea" + (tarea.completada ? " completada" : "");

    const check = document.createElement("button");
    check.className = "tarea-check";
    check.setAttribute("aria-label", "Marcar tarea como completada");
    check.innerHTML = `<svg width="12" height="9" viewBox="0 0 12 9" fill="none"><path d="M1 4.5L4.2 7.5L11 1" stroke="#1a1608" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    check.addEventListener("click", () => alternarCompletada(tarea.id));

    const texto = document.createElement("span");
    texto.className = "tarea-texto";
    texto.textContent = tarea.texto;
    texto.addEventListener("dblclick", () => activarEdicion(li, tarea, texto))

    const borrar = document.createElement("button");
    const prioridad = document.createElement("button");
  prioridad.className = "tarea-prioridad" + (tarea.prioritaria ? " activa" : "");
  prioridad.setAttribute("aria-label", "Marcar como prioritaria");
  prioridad.textContent = "★";
  prioridad.addEventListener("click", () => alternarPrioridad(tarea.id));
    borrar.className = "tarea-borrar";
    borrar.setAttribute("aria-label", "Borrar tarea");
    borrar.textContent = "×";
    borrar.addEventListener("click", () => borrarTarea(tarea.id));

    li.append(prioridad, check, texto, borrar);
    return li;
}

function activarEdicion(li, tarea, spanTexto) {
  const input = document.createElement("input");
  input.type = "text";
  input.className = "tarea-editar";
  input.value = tarea.texto;

  li.replaceChild(input, spanTexto);
  input.focus();
  input.select();

  function guardarEdicion() {
    const nuevoTexto = input.value.trim();
    if (nuevoTexto) {
      tareas = tareas.map((t) =>
        t.id === tarea.id ? { ...t, texto: nuevoTexto } : t
      );
      guardarTareas();
    }
    render();
  }

  input.addEventListener("blur", guardarEdicion);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") input.blur();
    if (e.key === "Escape") render();
  });
}

function render() {
    lista.innerHTML = "";
    const visibles = [...tareasFiltradas()].sort((a, b) => a.completada - b.completada);

    visibles.forEach((tarea) => {
        lista.appendChild(crearElementoTarea(tarea));
    });

    estadoVacio.classList.toggle("visible", visibles.length === 0);

    const pendientes = tareas.filter((t) => !t.completada).length;
  if (tareas.length > 0 && pendientes === 0) {
    contadorTexto.textContent = "🎉 ¡Completaste todas tus tareas!";
  } else {
    contadorTexto.textContent = `${pendientes} pendiente${pendientes === 1 ? "" : "s"} · ${tareas.length} en total`;
  }
}

form.addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = input.value.trim();
    if (!texto) return;
    agregarTarea(texto);
    input.value = "";
    input.focus();
});

input.addEventListener("keydown", (e) => {
  if (e.key === "Escape") input.value = "";
});

filtros.forEach((btn) => {
  btn.addEventListener("click", () => {
    filtros.forEach((b) => b.classList.remove("activo"));
    btn.classList.add("activo");
    filtroActivo = btn.dataset.filtro;
    localStorage.setItem("filtroActivo", filtroActivo);
    render();
  });
});

render();
actualizarContadores();