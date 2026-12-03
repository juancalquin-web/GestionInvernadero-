// Error con un codigo HTTP. El middleware de manejo de errores lo transforma en una respuesta JSON
class ApiError extends Error {
    constructor(mensaje, statusCode) {
        super(mensaje);
        this.statusCode = statusCode;
    }
}

module.exports = ApiError;