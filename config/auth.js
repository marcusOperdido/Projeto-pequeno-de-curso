//para estruturar a autnetiicaão precisa existir a config e a auth

const localStrategy = require("passport-local").Strategy
const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")
const passport = require("passport")

//Model de usuario
require("../models/usuario")
const Usuario = mongoose.model("usuarios")


module.exports = function(passport){
//função para veriricar se a senha bate ou se o usuario nao existe 
passport.use( new localStrategy({usernameField: 'email', passwordField: "senha" }, function(email, senha, done){ //passowordfild traduz uma alavra
    Usuario.findOne({email: email}).then(function(usuario){
        if(!usuario){
            return done( null, false, {message: "esta conta nao existe"})
        }

        bcrypt.compare(senha, usuario.senha, function(err, batem){
            if(err) return done(err)
            if(batem){
                return done(null, usuario)
            }else{
                return done(null, false, {message: "senha incorreta"})
            }
        })
    })  .catch(function(err){
                return done(err)
            })
}))

passport.serializeUser( function(usuario, done){
        done (null, usuario.id)
}) //salvar dados de usuarios em uma sessao


passport.deserializeUser(async function(id, done){
    try {
        const usuario = await Usuario.findById(id)
        done(null, usuario)
    } catch (err) {
        done(err, null)
    }
})//acha usuario pelo id












   
}