const express = require ('express')
const router = express.Router()
const mongoose = require ('mongoose')
require('../models/usuario')
const Usuario = mongoose.model("usuarios")
const bcrypt = require ("bcryptjs") // imortando a biblioteca bcrypt
const passport = require('passport')



router.get("/registro", function(req, res){
    res.render("usuarios/registro")
})



router.post("/registro", function(req, res){
    var erros =[]

//Validaões para cadastros de usuarios
   if(!req.body.nome || typeof req.body.nome == undefined || req.body.nome == null){
    erros.push({texto: "Nome inválido"})
}

if(!req.body.email || typeof req.body.email == undefined || req.body.email == null){
    erros.push({texto: "Email inválido"})
}

if(!req.body.senha || typeof req.body.senha == undefined || req.body.senha == null){
    erros.push({texto: "Senha inválida"})
}

if(req.body.senha != req.body.senha2){
    erros.push({texto: "Senhas diferentes"})
}

// 🔥 Agora sim fora dos outros IFs
if (erros.length > 0) {
    res.render("usuarios/registro", { erros: erros }) // envia os erros para a página
} else {
    Usuario.findOne({ email: req.body.email }).then(function (usuario) { // procura o email no banco
        if (usuario) {
            req.flash("error_msg", "Usuário já cadastrado")
            res.redirect("/usuarios/registro")
        } else {
            const novoUsuario = new Usuario({
                nome: req.body.nome,
                email: req.body.email,
                senha: req.body.senha

            })

            // Gerando o hash da senha
            bcrypt.genSalt(10, (erro, salt) => {
                if (erro) {
                    req.flash("error_msg", "Houve um erro ao gerar o salt")
                    return res.redirect("/registro")
                }

                bcrypt.hash(novoUsuario.senha, salt, (erro, hash) => {
                    if (erro) {
                        req.flash("error_msg", "Houve um erro durante o salvamento do usuário")
                        return res.redirect("/")
                    }

                    // Substitui a senha original pelo hash
                    novoUsuario.senha = hash

                    novoUsuario.save()
                        .then(() => {
                            req.flash("success_msg", "Usuário cadastrado com sucesso")
                            res.redirect("/")
                        })
                        .catch((error) => {
                            req.flash("error_msg", "Não foi possível cadastrar o usuário")
                            res.redirect("/usuarios/registro")
                        })
                })
            })
        }
    }).catch(function (err) {
        req.flash("error_msg", "Houve um erro interno")
        res.redirect("/")
    })
}
})


router.get("/login", function(req, res){
    res.render("usuarios/login")
})


router.post("/login",   function(req, res, next){
    
    passport.authenticate("local", { // redirecionamentos caso de certo ou errado as autentificaçoes
        successRedirect: "/",
        failureRedirect: "/usuarios/login",
        failureFlash: true,
    })(req, res, next)
})

router.get("/logout", function(req, res, next){
    req.logout(function(err){
        if(err) return next(err)
        req.flash("success_msg", "Deslogado com sucesso")
        res.redirect("/")
    })
})// desloga
module.exports = router