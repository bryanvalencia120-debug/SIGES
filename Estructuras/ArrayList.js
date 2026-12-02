class ArrayList {

    constructor() {
        this.elementos = [];
    }

    agregar(elemento) {
        this.elementos[this.elementos.length] = elemento;
    }

    obtener(indice) {
        if (indice < 0 || indice >= this.elementos.length) {
            return null;
        }

        return this.elementos[indice];
    }

    tamano() {
        return this.elementos.length;
    }

    estaVacia() {
        return this.tamano() === 0;
    }

    buscar(criterio) {
        return this.elementos.findIndex(criterio);
    }

    modificar(indice, elemento) {
        if (indice < 0 || indice >= this.tamano()) {
            return false;
        }

        this.elementos[indice] = elemento;
        return true;
    }

    eliminar(indice) {
        if (indice < 0 || indice >= this.tamano()) {
            return null;
        }

        const eliminado = this.elementos[indice];

        for (let i = indice; i < this.tamano() - 1; i++) {
            this.elementos[i] = this.elementos[i + 1];
        }

        this.elementos.length = this.tamano() - 1;

        return eliminado;
    }

    recorrer(callback) {
        for (let i = 0; i < this.tamano(); i++) {
            callback(this.elementos[i], i);
        }
    }

    convertirArray() {
        return this.elementos.slice();
    }

}