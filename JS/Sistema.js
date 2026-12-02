class Sistema {

    constructor() {

        this.usuarios = new ArrayList();
        this.solicitudes = new ArrayList();

        this.cola = new Cola();
        this.pila = new Pila();

        this.cargar();

    }

    guardar() {

        const datos = {

            usuarios: this.usuarios.convertirArray(),

            solicitudes: this.solicitudes.convertirArray().map(s => ({
                ...s,
                historial: s.historial.aArray()
            })),

            acciones: this.pila.aArray().reverse(),

            cola: this.cola.aArray()

        };

        localStorage.setItem("SIGES_DATOS", JSON.stringify(datos));

    }

    cargar() {

        try {

            const datos = JSON.parse(
                localStorage.getItem("SIGES_DATOS") || "null"
            );

            if (!datos) return;

            (datos.usuarios || []).forEach(u => {

                this.usuarios.agregar(
                    new Usuario(
                        u.identificacion,
                        u.nombre,
                        u.telefono,
                        u.correo,
                        u.tipo
                    )
                );

            });

            (datos.solicitudes || []).forEach(s => {

                const solicitud = new Solicitud(
                    s.codigo,
                    s.usuarioId,
                    s.fecha,
                    s.descripcion,
                    s.categoria,
                    s.prioridad,
                    s.responsable
                );

                solicitud.estado = s.estado;
                solicitud.historial = new ListaEnlazada();

                (s.historial || []).forEach(h => {
                    solicitud.historial.agregar(h);
                });

                this.solicitudes.agregar(solicitud);

            });

            this.cola.reconstruir(datos.cola || []);

            (datos.acciones || []).forEach(a => {
                this.pila.apilar(a);
            });

        } catch (error) {

            console.error("Error cargando información:", error);

        }

    }

    registrarAccion(texto) {

        this.pila.apilar({
            texto: texto,
            fecha: new Date().toLocaleString("es-CO")
        });

        this.guardar();

    }

    agregarUsuario(usuario) {

        const existe = this.usuarios.buscar(
            u => u.identificacion === usuario.identificacion
        );

        if (existe !== -1) {
            throw new Error("La identificación ya está registrada.");
        }

        this.usuarios.agregar(usuario);

        this.registrarAccion(
            "Se registró el usuario " + usuario.nombre
        );

    }

    modificarUsuario(id, usuario) {

        const indice = this.usuarios.buscar(
            u => u.identificacion === id
        );

        if (indice < 0) {
            throw new Error("Usuario no encontrado.");
        }

        const duplicado = this.usuarios.buscar(
            u => u.identificacion === usuario.identificacion
        );

        if (duplicado !== -1 && duplicado !== indice) {
            throw new Error("La identificación ya pertenece a otro usuario.");
        }

        this.usuarios.modificar(indice, usuario);

        this.registrarAccion(
            "Se modificó el usuario " + usuario.nombre
        );

    }

    eliminarUsuario(id) {

        const tieneSolicitudes = this.solicitudes.buscar(
            s => s.usuarioId === id
        );

        if (tieneSolicitudes !== -1) {
            throw new Error(
                "No puedes eliminar un usuario que tiene solicitudes asociadas."
            );
        }

        const indice = this.usuarios.buscar(
            u => u.identificacion === id
        );

        if (indice < 0) {
            throw new Error("Usuario no encontrado.");
        }

        const usuario = this.usuarios.eliminar(indice);

        this.registrarAccion(
            "Se eliminó el usuario " + usuario.nombre
        );

    }

    buscarUsuario(id) {

        const indice = this.usuarios.buscar(
            u => u.identificacion === id
        );

        return this.usuarios.obtener(indice);

    }

    agregarSolicitud(datos) {

        const usuario = this.buscarUsuario(datos.usuarioId);

        if (!usuario) {
            throw new Error("Selecciona un usuario válido.");
        }

        const codigo = "SOL-" + String(Date.now()).slice(-7);

        const solicitud = new Solicitud(
            codigo,
            datos.usuarioId,
            new Date().toLocaleString("es-CO"),
            datos.descripcion,
            datos.categoria,
            datos.prioridad,
            datos.responsable
        );

        this.solicitudes.agregar(solicitud);

        this.cola.encolar(codigo);

        this.registrarAccion(
            "Se registró la solicitud " + codigo
        );

        return solicitud;

    }

    actualizarEstado(codigo, estado, observacion) {

        const indice = this.solicitudes.buscar(
            s => s.codigo === codigo
        );

        if (indice < 0) {
            throw new Error("Solicitud no encontrada.");
        }

        const solicitud = this.solicitudes.obtener(indice);

        if (!["Pendiente", "En proceso", "Finalizada"].includes(estado)) {
            throw new Error("Estado no válido.");
        }

        solicitud.estado = estado;

        solicitud.historial.agregar({

            fecha: new Date().toLocaleString("es-CO"),

            estado: estado,

            observacion: observacion

        });

        if (estado !== "Pendiente") {

            const restantes = this.cola.aArray().filter(
                c => c !== codigo
            );

            this.cola.reconstruir(restantes);

        }

        this.registrarAccion(
            "Solicitud " + codigo + ": " + estado
        );

    }

    atenderSiguiente() {

        while (!this.cola.estaVacia()) {

            const codigo = this.cola.desencolar();

            const indice = this.solicitudes.buscar(
                s => s.codigo === codigo
            );

            const solicitud = this.solicitudes.obtener(indice);

            if (solicitud && solicitud.estado === "Pendiente") {

                this.actualizarEstado(
                    codigo,
                    "En proceso",
                    "Solicitud tomada para su atención."
                );

                return solicitud;

            }

        }

        this.guardar();

        return null;

    }

    obtenerUsuario(id) {
        return this.buscarUsuario(id);
    }

    obtenerUsuarios() {
        return this.usuarios.convertirArray();
    }

    obtenerSolicitudes() {
        return this.solicitudes.convertirArray();
    }

    contarEstado(estado) {

        return this.solicitudes.convertirArray().filter(
            s => s.estado === estado
        ).length;

    }

    eliminarSolicitud(codigo) {

        const indice = this.solicitudes.buscar(
            s => s.codigo === codigo
        );

        if (indice < 0) {
            throw new Error("Solicitud no encontrada.");
        }

        this.solicitudes.eliminar(indice);

        this.cola.reconstruir(
            this.cola.aArray().filter(c => c !== codigo)
        );

        this.registrarAccion(
            "Se eliminó la solicitud " + codigo
        );

    }

}