const { checkUser } = require('../middlewares/check-user');
const { checkAdmin } = require('../middlewares/check-admin');

module.exports = (app, db) => {

    // Cliente - crear reserva
    app.post('/reservas', checkUser, async (req, res) => {
        const { horario_id } = req.body;
        const usuario_id = req.session.user.id;
        try {
            const horario = await db.Horario.findByPk(horario_id);
            if (!horario || !horario.disponible) {
                return res.redirect('/canchas');
            }
            await db.Reserva.create({ usuario_id, horario_id, estado: 'confirmada' });
            await horario.update({ disponible: false });
            res.redirect('/mis-reservas');
        } catch (err) {
            console.error(err);
            res.redirect('/canchas');
        }
    });

    // Cliente - ver mis reservas
    app.get('/mis-reservas', checkUser, async (req, res) => {
        try {
            const reservas = await db.Reserva.findAll({
                where: { usuario_id: req.session.user.id },
                include: [{
                    model: db.Horario,
                    as: 'horario',
                    include: [{ model: db.Cancha, as: 'cancha' }]
                }],
                order: [['createdAt', 'DESC']]
            });
            res.render('cliente/reservas/mis-reservas', { reservas });
        } catch (err) {
            console.error(err);
            res.redirect('/canchas');
        }
    });

    // Cliente - cancelar reserva
    app.post('/reservas/:id/cancelar', checkUser, async (req, res) => {
        try {
            const reserva = await db.Reserva.findOne({
                where: { id: req.params.id, usuario_id: req.session.user.id }
            });
            if (reserva) {
                await reserva.update({ estado: 'cancelada' });
                const horario = await db.Horario.findByPk(reserva.horario_id);
                if (horario) await horario.update({ disponible: true });
            }
            res.redirect('/mis-reservas');
        } catch (err) {
            console.error(err);
            res.redirect('/mis-reservas');
        }
    });

    // Admin - ver todas las reservas
    app.get('/admin/reservas', checkAdmin, async (req, res) => {
        try {
            const reservas = await db.Reserva.findAll({
                include: [
                    { model: db.Usuario, as: 'usuario' },
                    {
                        model: db.Horario,
                        as: 'horario',
                        include: [{ model: db.Cancha, as: 'cancha' }]
                    }
                ],
                order: [['createdAt', 'DESC']]
            });
            res.render('admin/reservas/list', { reservas });
        } catch (err) {
            console.error(err);
            res.redirect('/admin/canchas');
        }
    });

    // Admin - cambiar estado de una reserva
    app.post('/admin/reservas/:id/estado', checkAdmin, async (req, res) => {
        const { estado } = req.body;
        try {
            await db.Reserva.update({ estado }, { where: { id: req.params.id } });
            res.redirect('/admin/reservas');
        } catch (err) {
            console.error(err);
            res.redirect('/admin/reservas');
        }
    });
}