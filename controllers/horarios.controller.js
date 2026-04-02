const { checkAdmin } = require('../middlewares/check-admin');
const { checkUser } = require('../middlewares/check-user');

module.exports = (app, db) => {

    // Admin - formulario agregar horario
    app.get('/admin/horarios/nuevo', checkAdmin, async (req, res) => {
        try {
            const canchas = await db.Cancha.findAll({ where: { estado: 'activa' } });
            const horarios = await db.Horario.findAll({
                include: [{ model: db.Cancha, as: 'cancha' }],
                order: [['fecha', 'ASC']]
            });
            res.render('admin/horarios/form', { canchas, horarios, error: null });
        } catch (err) {
            console.error(err);
            res.redirect('/admin/canchas');
        }
    });

    // Admin - guardar horario
    app.post('/admin/horarios', checkAdmin, async (req, res) => {
        const { cancha_id, fecha, hora_inicio, hora_fin } = req.body;
        try {
            await db.Horario.create({ cancha_id, fecha, hora_inicio, hora_fin, disponible: true });
            res.redirect('/admin/horarios/nuevo');
        } catch (err) {
            console.error(err);
            const canchas = await db.Cancha.findAll({ where: { estado: 'activa' } });
            const horarios = await db.Horario.findAll({ include: [{ model: db.Cancha, as: 'cancha' }] });
            res.render('admin/horarios/form', { canchas, horarios, error: 'Error al guardar' });
        }
    });

    // Admin - eliminar horario
    app.post('/admin/horarios/:id/eliminar', checkAdmin, async (req, res) => {
        try {
            await db.Horario.destroy({ where: { id: req.params.id } });
            res.redirect('/admin/horarios/nuevo');
        } catch (err) {
            console.error(err);
            res.redirect('/admin/horarios/nuevo');
        }
    });

    // Cliente - ver disponibilidad de una cancha por fecha
    app.get('/canchas/:id/disponibilidad', checkUser, async (req, res) => {
        const fecha = req.query.fecha || new Date().toISOString().split('T')[0];
        try {
            const cancha = await db.Cancha.findByPk(req.params.id, {
                include: [{ model: db.TipoCancha, as: 'tipo' }]
            });
            const horarios = await db.Horario.findAll({
                where: { cancha_id: req.params.id, fecha, disponible: true }
            });
            res.render('cliente/canchas/disponibilidad', { cancha, horarios, fecha });
        } catch (err) {
            console.error(err);
            res.redirect('/canchas');
        }
    });
}