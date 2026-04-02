exports.checkUser = (req, res, next) => {
    if (!req.session.user) {
        res.redirect("/login");
        return;
    }
    res.locals.userEmail = req.session.user.email;
    res.locals.userId = req.session.user.id;
    res.locals.userRol = req.session.user.rol;
    next();
}