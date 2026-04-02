const { sequelize, Sequelize } = require('../config/db.config');

const Usuario = require('./usuario.model')(sequelize);
const TipoCancha = require('./tipoCancha.model')(sequelize);
const Cancha = require('./cancha.model')(sequelize);
const Horario = require('./horario.model')(sequelize);
const Reserva = require('./reserva.model')(sequelize);

TipoCancha.hasMany(Cancha, { foreignKey: 'tipo_id' });
Cancha.belongsTo(TipoCancha, { foreignKey: 'tipo_id', as: 'tipo' });

Cancha.hasMany(Horario, { foreignKey: 'cancha_id' });
Horario.belongsTo(Cancha, { foreignKey: 'cancha_id', as: 'cancha' });

Usuario.hasMany(Reserva, { foreignKey: 'usuario_id' });
Reserva.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

Horario.hasOne(Reserva, { foreignKey: 'horario_id' });
Reserva.belongsTo(Horario, { foreignKey: 'horario_id', as: 'horario' });

module.exports = {
    sequelize,
    Sequelize,
    Usuario,
    TipoCancha,
    Cancha,
    Horario,
    Reserva
};