//funão pra impedir o suauario de acessar certas funçoes/paginas

export function eAdmin(req, res, next) {

    if (req.isAuthenticated() && req.user.eAdmin == 1) {
       return next()
    }

    req.flash("error_msg", "Você precisa ser um administrador.")
    res.redirect("/")

}