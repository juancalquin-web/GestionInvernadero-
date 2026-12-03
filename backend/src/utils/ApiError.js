// Error con un codigo HTTP. El middleware de manejo de errores lo transforma en una respuesta JSON
class ApiError extends Error {
    constructor(status, mensaje) {
        super(mensaje);
        this.status = status;
    }
}

module.exports = ApiError;