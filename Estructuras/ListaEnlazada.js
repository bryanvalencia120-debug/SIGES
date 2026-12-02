class ListaEnlazada {

    constructor() {
        this.cabeza = null;
        this.longitud = 0;
    }

    agregar(dato) {

        const nuevo = new Nodo(dato);

        if (!this.cabeza) {
            this.cabeza = nuevo;
        } else {

            let actual = this.cabeza;

            while (actual.siguiente) {
                actual = actual.siguiente;
            }

            actual.siguiente = nuevo;
        }

        this.longitud++;
        return true;
    }

    obtener(indice) {

        if (indice < 0 || indice >= this.longitud) {
            return null;
        }

        let actual = this.cabeza;

        for (let i = 0; i < indice; i++) {
            actual = actual.siguiente;
        }

        return actual.dato;
    }

    modificar(indice, nuevoDato) {

        if (indice < 0 || indice >= this.longitud) {
            return false;
        }

        let actual = this.cabeza;

        for (let i = 0; i < indice; i++) {
            actual = actual.siguiente;
        }

        actual.dato = nuevoDato;

        return true;
    }

    eliminar(indice) {

        if (indice < 0 || indice >= this.longitud) {
            return null;
        }

        let eliminado;

        if (indice === 0) {

            eliminado = this.cabeza;
            this.cabeza = this.cabeza.siguiente;

        } else {

            let anterior = this.cabeza;

            for (let i = 0; i < indice - 1; i++) {
                anterior = anterior.siguiente;
            }

            eliminado = anterior.siguiente;
            anterior.siguiente = eliminado.siguiente;
        }

        this.longitud--;

        return eliminado.dato;
    }

    recorrer(callback) {

        let actual = this.cabeza;
        let indice = 0;

        while (actual) {
            callback(actual.dato, indice);
            actual = actual.siguiente;
            indice++;
        }
    }

    aArray() {

        const salida = [];

        this.recorrer(dato => {
            salida.push(dato);
        });

        return salida;
    }

    tamano() {
        return this.longitud;
    }

}