const { checkUser } = require('../middlewares/check-user');
const { checkAdmin } = require('../middlewares/check-admin');

module.exports = (app, db) => {

    // Cliente - ver canchas activas
    app.get('/canchas', checkUser, async (req, res) => {
        try {
            const canchas = await db.Cancha.findAll({
                where: { estado: 'activa' },
                include: [{ model: db.TipoCancha, as: 'tipo' }]
            });
            res.render('cliente/canchas/index', { canchas });
        } catch (err) {
            console.error(err);
            res.redirect('/login');
        }
    });

    // Admin - listar todas las canchas
    app.get('/admin/canchas', checkAdmin, async (req, res) => {
        try {
            const canchas = await db.Cancha.findAll({
                include: [{ model: db.TipoCancha, as: 'tipo' }]
            });
            const tipos = await db.TipoCancha.findAll();
            res.render('admin/canchas/list', { canchas, tipos });
        } catch (err) {
            console.error(err);
            res.redirect('/login');
        }
    });

    // Admin - formulario nueva cancha
    app.get('/admin/canchas/nueva', checkAdmin, async (req, res) => {
        try {
            const tipos = await db.TipoCancha.findAll();
            res.render('admin/canchas/form', { tipos, error: null });
        } catch (err) {
            console.error(err);
            res.redirect('/admin/canchas');
        }
    });

    // Admin - guardar nueva cancha
    app.post('/admin/canchas', checkAdmin, async (req, res) => {
        const { nombre, tipo_id, precio_por_hora, estado } = req.body;
        try {
            await db.Cancha.create({ nombre, tipo_id, precio_por_hora, estado });
            res.redirect('/admin/canchas');
        } catch (err) {
            console.error(err);
            const tipos = await db.TipoCancha.findAll();
            res.render('admin/canchas/form', { tipos, error: 'Error al guardar la cancha' });
        }
    });

    // Admin - eliminar cancha
    app.post('/admin/canchas/:id/eliminar', checkAdmin, async (req, res) => {
        try {
            await db.Cancha.destroy({ where: { id: req.params.id } });
            res.redirect('/admin/canchas');
        } catch (err) {
            console.error(err);
            res.redirect('/admin/canchas');
        }
    });

    // Admin - crear tipo de cancha (desde la misma lista)
    app.post('/admin/tipos', checkAdmin, async (req, res) => {
        const { nombre } = req.body;
        try {
            await db.TipoCancha.create({ nombre });
            res.redirect('/admin/canchas');
        } catch (err) {
            console.error(err);
            res.redirect('/admin/canchas');
        }
    });
}