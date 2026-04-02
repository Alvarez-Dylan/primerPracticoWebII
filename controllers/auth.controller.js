const sha1 = require('sha1');

module.exports = (app, db) => {

    app.get('/', (req, res) => {
        res.redirect('/login');
    });

    app.get('/login', (req, res) => {
        res.render('auth/form-login', { error: null });
    });

    app.post('/login', async (req, res) => {
        const { email, password } = req.body;
        try {
            const usuario = await db.Usuario.findOne({
                where: { email, password: sha1(password) }
            });
            if (!usuario) {
                return res.render('auth/form-login', { error: 'Email o contraseña incorrectos' });
            }
            req.session.user = {
                id: usuario.id,
                email: usuario.email,
                nombreCompleto: usuario.nombreCompleto,
                rol: usuario.rol
            };
            if (usuario.rol === 'admin') {
                res.redirect('/admin/canchas');
            } else {
                res.redirect('/canchas');
            }
        } catch (err) {
            console.error(err);
            res.render('auth/form-login', { error: 'Error al iniciar sesión' });
        }
    });

    app.get('/register', (req, res) => {
        res.render('auth/form-register', { error: null });
    });

    app.post('/register', async (req, res) => {
        const { email, password, nombreCompleto } = req.body;
        try {
            await db.Usuario.create({
                email,
                password: sha1(password),
                nombreCompleto,
                rol: 'admin'
            });
            res.redirect('/login');
        } catch (err) {
            console.error(err);
            res.render('auth/form-register', { error: 'El email ya está registrado' });
        }
    });

    app.get('/logout', (req, res) => {
        req.session.destroy();
        res.redirect('/login');
    });
}