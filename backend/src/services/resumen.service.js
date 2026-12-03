const cultivoRepository = require('../repositories/cultivo.repository');
const sensorRepository = require('../repositories/sensor.repository');
const lecturaRepository = require('../repositories/lectura.repository');
const usuarioRepository = require('../repositories/usuario.repository');

const redondear = (n) => (typeof n === 'number' ? Math.round(n * 100) / 100 : null);

// Resumen de la vista de inicio del usuario: cantidades + métricas por sensor.
async function deUsuario(usuario) {
    const [cultivos, sensores] = await Promise.all([
        cultivoRepository.contar({ usuario: usuario._id }),
        sensorRepository.listar(usuario._id)
    ]);
    const stats = await lecturaRepository.estadisticas(sensores.map((s) => s._id));

    let lecturas = 0;
    const metricas = sensores.map((s) => {
        const e = stats.get(String(s._id));
        lecturas += e ? e.cantidad : 0;
        return {
            sensorId: s.id,
            sensor: s.nombre,
            unidad: s.unidad,
            estado: s.estado,
            cantidad: e ? e.cantidad : 0,
            promedio: e ? redondear(e.promedio) : null,
            minimo: e ? e.minimo : null,
            maximo: e ? e.maximo : null,
            ultimo: e ? e.ultimo : null,
            ultimaFecha: e ? e.ultimaFecha.toISOString() : null
        };
    });

    return { rol: 'usuario', cultivos, sensores: sensores.length, lecturas, metricas };
}

// Resumen global del administrador. Hay un invernadero por usuario.
// "invernaderos" = cantidad de cuentas con rol usuario.
async function global() {
    const [usuarios, cultivos, sensores, lecturas] = await Promise.all([
        usuarioRepository.contar({ rol: 'usuario' }),
        cultivoRepository.contar(),
        sensorRepository.contar(),
        lecturaRepository.contar()
    ]);
    return { rol: 'admin', usuarios, invernaderos: usuarios, cultivos, sensores, lecturas };
}

const obtener = (usuario) => (usuario.rol === 'admin' ? global() : deUsuario(usuario));

module.exports = { obtener };