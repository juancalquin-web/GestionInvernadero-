module.exports = function transformar(doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    if (ret.usuario) {
        ret.usuarioId = ret.usuario.toString();
        delete ret.usuario;
    }
    return ret;
};