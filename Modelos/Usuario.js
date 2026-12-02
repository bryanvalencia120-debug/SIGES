class Usuario {

    constructor(identificacion, nombre, telefono, correo, tipo) {

        this.identificacion = identificacion.trim();
        this.nombre = nombre.trim();
        this.telefono = telefono.trim();
        this.correo = correo.trim().toLowerCase();
        this.tipo = tipo;

    }

}