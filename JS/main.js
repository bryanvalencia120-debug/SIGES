const sistema = new Sistema();

const $ = id => document.getElementById(id);

const esc = valor => String(valor ?? "").replace(/[&<>"']/g, caracter => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
}[caracter]));

function toast(mensaje) {

    const elemento = $("toast");

    elemento.textContent = mensaje;
    elemento.classList.add("show");

    setTimeout(() => {
        elemento.classList.remove("show");
    }, 2600);

}

function mostrarError(error) {
    toast(error.message || "Ocurrió un error.");
}


// NAVEGACIÓN

function mostrarSeccion(nombre) {

    document.querySelectorAll(".section").forEach(seccion => {
        seccion.classList.toggle("active", seccion.id === nombre);
    });

    document.querySelectorAll(".nav-link").forEach(boton => {
        boton.classList.toggle(
            "active",
            boton.dataset.section === nombre
        );
    });

    const titulos = {
        inicio: "Panel principal",
        usuarios: "Administración de usuarios",
        solicitudes: "Gestión de solicitudes",
        seguimiento: "Seguimiento y trazabilidad",
        reportes: "Consultas y reportes"
    };

    $("page-title").textContent = titulos[nombre];

    renderizar();

}

document.querySelectorAll(".nav-link").forEach(boton => {

    boton.addEventListener("click", () => {
        mostrarSeccion(boton.dataset.section);
    });

});

document.querySelectorAll("[data-close]").forEach(boton => {

    boton.addEventListener("click", () => {
        $(boton.dataset.close).close();
    });

});


// ACTUALIZAR TODA LA INTERFAZ

function renderizar() {

    renderDashboard();
    renderUsuarios();
    renderSolicitudes();
    renderSeguimiento();
    renderReportes();

}


// PANEL PRINCIPAL

function renderDashboard() {

    const usuarios = sistema.obtenerUsuarios();
    const solicitudes = sistema.obtenerSolicitudes();

    $("stat-usuarios").textContent = usuarios.length;

    $("stat-solicitudes").textContent = solicitudes.length;

    $("stat-pendientes").textContent =
        sistema.contarEstado("Pendiente");

    $("stat-finalizadas").textContent =
        sistema.contarEstado("Finalizada");

    const recientes = solicitudes
        .slice()
        .reverse()
        .slice(0, 5);

    $("recent-list").innerHTML = recientes.length
        ? tablaSolicitudes(recientes, false)
        : '<p class="empty">Todavía no hay solicitudes registradas.</p>';

    const acciones = sistema.pila.aArray().slice(0, 6);

    $("activity-list").innerHTML = acciones.length
        ? acciones.map(a => `
            <div class="activity-item">
                ${esc(a.texto)}
                <time>${esc(a.fecha)}</time>
            </div>
        `).join("")
        : '<p class="empty">Todavía no hay operaciones registradas.</p>';

}


// ADMINISTRACIÓN DE USUARIOS

function renderUsuarios() {

    const busqueda = $("user-search").value.toLowerCase();

    const lista = sistema.obtenerUsuarios().filter(usuario =>
        (usuario.nombre + " " + usuario.identificacion)
            .toLowerCase()
            .includes(busqueda)
    );

    $("users-table").innerHTML = lista.length
        ? `
        <table>
            <thead>
                <tr>
                    <th>Identificación</th>
                    <th>Nombre</th>
                    <th>Contacto</th>
                    <th>Tipo</th>
                    <th>Acciones</th>
                </tr>
            </thead>

            <tbody>

                ${lista.map(usuario => `

                    <tr>

                        <td>${esc(usuario.identificacion)}</td>

                        <td>${esc(usuario.nombre)}</td>

                        <td>
                            ${esc(usuario.telefono)}
                            <br>
                            ${esc(usuario.correo)}
                        </td>

                        <td>${esc(usuario.tipo)}</td>

                        <td>

                            <button
                                class="small-btn"
                                data-edit-user="${esc(usuario.identificacion)}">
                                Editar
                            </button>

                            <button
                                class="small-btn danger"
                                data-delete-user="${esc(usuario.identificacion)}">
                                Eliminar
                            </button>

                        </td>

                    </tr>

                `).join("")}

            </tbody>
        </table>
        `
        : '<p class="empty">No hay usuarios registrados.</p>';

}


// TABLA DE SOLICITUDES

function tablaSolicitudes(lista, acciones = true) {

    return `
        <table>

            <thead>
                <tr>
                    <th>Código</th>
                    <th>Usuario</th>
                    <th>Descripción</th>
                    <th>Prioridad</th>
                    <th>Estado</th>
                    ${acciones ? "<th>Acciones</th>" : ""}
                </tr>
            </thead>

            <tbody>

                ${lista.map(solicitud => {

                    const usuario = sistema.obtenerUsuario(
                        solicitud.usuarioId
                    );

                    return `

                        <tr>

                            <td>${esc(solicitud.codigo)}</td>

                            <td>
                                ${esc(usuario ? usuario.nombre : "Usuario eliminado")}
                            </td>

                            <td>${esc(solicitud.descripcion)}</td>

                            <td>${esc(solicitud.prioridad)}</td>

                            <td>
                                <span class="tag ${solicitud.estado.replace(" ", "-")}">
                                    ${esc(solicitud.estado)}
                                </span>
                            </td>

                            ${acciones ? `

                                <td>

                                    <button
                                        class="small-btn"
                                        data-track="${esc(solicitud.codigo)}">
                                        Seguimiento
                                    </button>

                                    <button
                                        class="small-btn danger"
                                        data-delete-request="${esc(solicitud.codigo)}">
                                        Eliminar
                                    </button>

                                </td>

                            ` : ""}

                        </tr>

                    `;

                }).join("")}

            </tbody>

        </table>
    `;

}


// GESTIÓN DE SOLICITUDES

function renderSolicitudes() {

    const busqueda = $("request-search").value.toLowerCase();

    const estado = $("request-filter").value;

    const lista = sistema.obtenerSolicitudes().filter(solicitud => {

        const usuario = sistema.obtenerUsuario(solicitud.usuarioId);

        const coincide =
            (
                solicitud.codigo +
                " " +
                solicitud.descripcion +
                " " +
                (usuario?.nombre || "")
            ).toLowerCase().includes(busqueda);

        return coincide && (!estado || solicitud.estado === estado);

    });

    $("requests-table").innerHTML = lista.length
        ? tablaSolicitudes(lista)
        : '<p class="empty">No hay solicitudes registradas.</p>';

    $("queue-count").textContent =
        sistema.cola.tamano() + " en espera";

    $("queue-preview").innerHTML = sistema.cola.aArray()
        .map(codigo => `
            <span class="queue-chip">${esc(codigo)}</span>
        `)
        .join("") || "La cola está vacía.";

}


// SEGUIMIENTO

function renderSeguimiento() {

    const select = $("tracking-request");

    const anterior = select.value;

    const solicitudes = sistema.obtenerSolicitudes();

    select.innerHTML = `
        <option value="">Selecciona una solicitud...</option>
        ${solicitudes.map(s => `
            <option value="${esc(s.codigo)}">
                ${esc(s.codigo)} — ${esc(s.descripcion.slice(0, 45))}
            </option>
        `).join("")}
    `;

    if (solicitudes.some(s => s.codigo === anterior)) {
        select.value = anterior;
    }

    mostrarHistorial(select.value);

}


function mostrarHistorial(codigo) {

    const solicitud = sistema.obtenerSolicitudes().find(
        s => s.codigo === codigo
    );

    if (!solicitud) {

        $("tracking-content").innerHTML =
            '<p class="empty">Selecciona una solicitud para consultar su historial.</p>';

        return;

    }

    const usuario = sistema.obtenerUsuario(solicitud.usuarioId);

    $("tracking-content").innerHTML = `

        <div class="panel">

            <h3>${esc(solicitud.codigo)}</h3>

            <p>
                Usuario: ${esc(usuario?.nombre || "")}
            </p>

            <p>
                Responsable: ${esc(solicitud.responsable)}
            </p>

            <p>
                Estado: ${esc(solicitud.estado)}
            </p>

            <button class="btn btn-primary" id="add-note-btn">
                + Agregar avance
            </button>

            <div class="timeline">

                ${solicitud.historial.aArray()
                    .slice()
                    .reverse()
                    .map(h => `

                        <div class="timeline-item">

                            <strong>${esc(h.estado)}</strong>

                            <p>${esc(h.observacion)}</p>

                            <time>${esc(h.fecha)}</time>

                        </div>

                    `).join("")}

            </div>

        </div>

    `;

    $("add-note-btn").addEventListener("click", () => {

        $("tracking-id").value = solicitud.codigo;

        $("tracking-note").value = "";

        $("tracking-status").value = solicitud.estado;

        $("tracking-dialog").showModal();

    });

}


// REPORTES

function renderReportes() {

    const usuarios = sistema.usuarios.tamano();

    const total = sistema.solicitudes.tamano();

    const pendientes = sistema.contarEstado("Pendiente");

    const proceso = sistema.contarEstado("En proceso");

    const finalizadas = sistema.contarEstado("Finalizada");

    $("report-users").textContent = usuarios;

    $("report-requests").textContent = total;

    $("report-pending").textContent = pendientes;

    $("report-done").textContent = finalizadas;

    const maximo = Math.max(total, 1);

    const estados = [
        ["Pendientes", pendientes],
        ["En proceso", proceso],
        ["Finalizadas", finalizadas]
    ];

    $("report-bars").innerHTML = estados.map(([nombre, cantidad]) => `

        <div class="bar-row">

            <span>${nombre}</span>

            <div class="bar-track">

                <div
                    class="bar-fill"
                    style="width:${cantidad / maximo * 100}%">
                </div>

            </div>

            <strong>${cantidad}</strong>

        </div>

    `).join("");

}


// REGISTRAR USUARIOS

$("new-user-btn").addEventListener("click", () => {

    $("user-form").reset();

    $("user-edit-id").value = "";

    $("user-identification").disabled = false;

    $("user-modal-title").textContent = "Registrar usuario";

    $("user-dialog").showModal();

});


$("user-form").addEventListener("submit", evento => {

    evento.preventDefault();

    try {

        const id = $("user-edit-id").value;

        const usuario = new Usuario(
            $("user-identification").value,
            $("user-name").value,
            $("user-phone").value,
            $("user-email").value,
            $("user-type").value
        );

        if (
            !usuario.identificacion ||
            !usuario.nombre ||
            !usuario.telefono ||
            !usuario.correo
        ) {
            throw new Error("Completa todos los campos.");
        }

        if (id) {

            sistema.modificarUsuario(id, usuario);

        } else {

            sistema.agregarUsuario(usuario);

        }

        $("user-dialog").close();

        renderizar();

        toast(id ? "Usuario actualizado." : "Usuario registrado.");

    } catch (error) {

        mostrarError(error);

    }

});


// EDITAR Y ELIMINAR USUARIOS

$("users-table").addEventListener("click", evento => {

    const editar = evento.target.closest("[data-edit-user]");

    const eliminar = evento.target.closest("[data-delete-user]");

    if (editar) {

        const usuario = sistema.buscarUsuario(
            editar.dataset.editUser
        );

        if (!usuario) return;

        $("user-edit-id").value = usuario.identificacion;

        $("user-identification").value = usuario.identificacion;

        $("user-identification").disabled = true;

        $("user-name").value = usuario.nombre;

        $("user-phone").value = usuario.telefono;

        $("user-email").value = usuario.correo;

        $("user-type").value = usuario.tipo;

        $("user-modal-title").textContent = "Modificar usuario";

        $("user-dialog").showModal();

    }

    if (eliminar && confirm("¿Seguro que deseas eliminar este usuario?")) {

        try {

            sistema.eliminarUsuario(eliminar.dataset.deleteUser);

            renderizar();

            toast("Usuario eliminado.");

        } catch (error) {

            mostrarError(error);

        }

    }

});

$("user-search").addEventListener("input", renderUsuarios);


// REGISTRAR SOLICITUDES

$("new-request-btn").addEventListener("click", () => {

    if (sistema.usuarios.estaVacia()) {

        toast("Primero debes registrar un usuario.");

        mostrarSeccion("usuarios");

        return;

    }

    $("request-form").reset();

    $("request-user").innerHTML =
        sistema.obtenerUsuarios().map(usuario => `
            <option value="${esc(usuario.identificacion)}">
                ${esc(usuario.nombre)} (${esc(usuario.identificacion)})
            </option>
        `).join("");

    $("request-dialog").showModal();

});


$("request-form").addEventListener("submit", evento => {

    evento.preventDefault();

    try {

        sistema.agregarSolicitud({

            usuarioId: $("request-user").value,

            descripcion: $("request-description").value,

            categoria: $("request-category").value,

            prioridad: $("request-priority").value,

            responsable: $("request-responsible").value

        });

        $("request-dialog").close();

        renderizar();

        toast("Solicitud registrada correctamente.");

    } catch (error) {

        mostrarError(error);

    }

});


$("request-search").addEventListener("input", renderSolicitudes);

$("request-filter").addEventListener("change", renderSolicitudes);


// ACCIONES DE SOLICITUDES

$("requests-table").addEventListener("click", evento => {

    const seguimiento = evento.target.closest("[data-track]");

    const eliminar = evento.target.closest("[data-delete-request]");

    if (seguimiento) {

        mostrarSeccion("seguimiento");

        $("tracking-request").value = seguimiento.dataset.track;

        mostrarHistorial(seguimiento.dataset.track);

    }

    if (eliminar && confirm("¿Eliminar esta solicitud?")) {

        try {

            sistema.eliminarSolicitud(eliminar.dataset.deleteRequest);

            renderizar();

            toast("Solicitud eliminada.");

        } catch (error) {

            mostrarError(error);

        }

    }

});


// ATENDER SIGUIENTE SOLICITUD

$("attend-next-btn").addEventListener("click", () => {

    const solicitud = sistema.atenderSiguiente();

    renderizar();

    toast(
        solicitud
            ? "Solicitud " + solicitud.codigo + " pasó a En proceso."
            : "No hay solicitudes pendientes."
    );

});


// SEGUIMIENTO

$("tracking-request").addEventListener("change", evento => {

    mostrarHistorial(evento.target.value);

});


$("tracking-form").addEventListener("submit", evento => {

    evento.preventDefault();

    try {

        const codigo = $("tracking-id").value;

        sistema.actualizarEstado(
            codigo,
            $("tracking-status").value,
            $("tracking-note").value.trim()
        );

        $("tracking-dialog").close();

        renderizar();

        $("tracking-request").value = codigo;

        mostrarHistorial(codigo);

        toast("Seguimiento guardado.");

    } catch (error) {

        mostrarError(error);

    }

});


// EXPORTAR REPORTES CSV

$("export-btn").addEventListener("click", () => {

    const filas = [[
        "Código",
        "Identificación usuario",
        "Fecha",
        "Descripción",
        "Categoría",
        "Prioridad",
        "Estado",
        "Responsable"
    ]];

    sistema.obtenerSolicitudes().forEach(s => {

        filas.push([
            s.codigo,
            s.usuarioId,
            s.fecha,
            s.descripcion,
            s.categoria,
            s.prioridad,
            s.estado,
            s.responsable
        ]);

    });

    const csv = filas.map(fila =>
        fila.map(valor =>
            '"' + String(valor ?? "").replace(/"/g, '""') + '"'
        ).join(";")
    ).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const enlace = document.createElement("a");

    enlace.href = url;

    enlace.download = "reporte_solicitudes.csv";

    enlace.click();

    URL.revokeObjectURL(url);

});


// INICIAR APLICACIÓN

renderizar();