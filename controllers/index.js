module.exports = (app, db) => {
    require('./auth.controller')(app, db);
    require('./canchas.controller')(app, db);
    require('./horarios.controller')(app, db);
    require('./reservas.controller')(app, db);
}