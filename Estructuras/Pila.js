class Pila {

    constructor() {
        this.elementos = [];
    }

    apilar(elemento) {
        this.elementos.push(elemento);
    }

    desapilar() {

        if (this.estaVacia()) {
            return null;
        }

        return this.elementos.pop();
    }

    cima() {

        if (this.estaVacia()) {
            return null;
        }

        return this.elementos[this.elementos.length - 1];
    }

    estaVacia() {
        return this.elementos.length === 0;
    }

    tamano() {
        return this.elementos.length;
    }

    aArray() {
        return this.elementos.slice().reverse();
    }

}