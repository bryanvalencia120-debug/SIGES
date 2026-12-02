class Solicitud {

    constructor(
        codigo,
        usuarioId,
        fecha,
        descripcion,
        categoria,
        prioridad,
        responsable
    ) {

        this.codigo = codigo;
        this.usuarioId = usuarioId;
        this.fecha = fecha;
        this.descripcion = descripcion.trim();
        this.categoria = categoria;
        this.prioridad = prioridad;
        this.estado = "Pendiente";
        this.responsable = responsable.trim();

        this.historial = new ListaEnlazada();

        this.historial.agregar({
            fecha: fecha,
            estado: "Pendiente",
            observacion: "Solicitud registrada."
        });

    }

}