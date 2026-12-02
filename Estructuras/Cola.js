class Cola {

    constructor() {
        this.elementos = [];
        this.frente = 0;
    }

    encolar(elemento) {
        this.elementos.push(elemento);
    }

    desencolar() {

        if (this.estaVacia()) {
            return null;
        }

        const dato = this.elementos[this.frente++];

        if (
            this.frente > 30 &&
            this.frente * 2 >= this.elementos.length
        ) {
            this.elementos = this.elementos.slice(this.frente);
            this.frente = 0;
        }

        return dato;
    }

    frenteElemento() {
        return this.estaVacia()
            ? null
            : this.elementos[this.frente];
    }

    estaVacia() {
        return this.frente >= this.elementos.length;
    }

    tamano() {
        return this.elementos.length - this.frente;
    }

    contiene(valor) {

        for (let i = this.frente; i < this.elementos.length; i++) {
            if (this.elementos[i] === valor) {
                return true;
            }
        }

        return false;
    }

    aArray() {
        return this.elementos.slice(this.frente);
    }

    reconstruir(datos) {
        this.elementos = datos.slice();
        this.frente = 0;
    }

}