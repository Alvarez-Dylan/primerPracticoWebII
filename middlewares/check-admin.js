exports.checkAdmin = (req, res, next) => {
    if (!req.session.user) {
        res.redirect("/login");
        return;
    }
    if (req.session.user.rol !== 'admin') {
        res.redirect("/canchas");
        return;
    }
    res.locals.userEmail = req.session.user.email;
    res.locals.userId = req.session.user.id;
    res.locals.userRol = req.session.user.rol;
    next();
}