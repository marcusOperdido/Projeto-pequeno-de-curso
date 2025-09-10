//carregando modulos
const express = require('express')
const handlebars = require('express-handlebars')
const app = express()
const admin = require("./routes/admin") 
const path = require("path")
const mongoose = require('mongoose')
const session = require("express-session")
const flash = require("connect-flash")
const { error } = require('console')
require("./models/postagem")
const Postagem = mongoose.model("postagens")
require("./models/Categoria")
const Categorias = mongoose.model("categorias")
const usuario= require("./routes/usuario")
const passport = require("passport")
require("./config/auth")(passport)
//const mongoose = require("mongoose")

//sessao
    app.use(session({
        secret:"marses1211",
        resave: false,
        saveUninitialized: false
    })
)

admin.use(passport.initialize) // inicia o passport
app.use(passport.session()) //sessao
app.use(flash()) // flsh






//middleware
app.use(function(req, res, next) {
        res.locals.success_msg = req.flash("success_msg")   // cria variave global
        res.locals.error_msg = req.flash("error_msg")
        res.locals.error = req.flash("error")
       res.locals.user = req.user || null; // armazena os dados do usuario logado, caso nao exista vai ser repassado valor nulo
       next()
    })


//configurações
app.use(express.json());
app.use(express.urlencoded({extended: true}))


app.use(function(req,res,next){
    console.log(" oi eu sou um middleware")
    next() //manda seguir o seu rumo
})

    //Handlebars
app.engine('handlebars',handlebars.engine({defaulyLayout:'main'}))
app.set('view engine', 'handlebars');
app.set('views', './views');
    
    //Public
    app.use(express.static(path.join(__dirname, "public"))) //pega o cmainho absolut para a apsta pubic

    //mongoose 
    mongoose.Promise = global.Promise;
    mongoose.connect("mongodb://localhost/blogapp").then(function(){
        console.log("conectado com sucesso")
    }).catch(function(){
        console.log("erro ao conectar"+err)
    })
  
  
    //Rotas
app.use("/admin", admin);

app.get('/', function(req, res){
    Postagem.find().lean().then(function(){
        Postagem.find().lean().populate("categoria").sort({data:"desc"}).then(function(postagens){

        res.render("index", {postagens: postagens})
        }).catch(function(err){
            req.flash("error_msg", "houve um erro interno")
            res.redirect("/404")
        })
    })
    
})

app.get("/postagem/:slug", function(req,res){
    Postagem.findOne({slug: req.params.slug}).lean().then(function(postagem){
        if(postagem){
            res.render("postagem/index", {postagem: postagem})
        }else{
           req.flash("error_msg", "ostagem nao existe")
            res.redirect("/")
        }
    }).catch(function(err){
        req.flash("error_msg", "houve um erro interno")
        res.redirect("/")
    })
})

app.get("/404", function(req, res){
    res.send('Error 404')
})

app.get("/categorias", function(req, res){
    Categorias.find().lean().then(function(categorias){
        res.render("categorias/index", {categorias : categorias})
    }).catch(function(err){
            req.flash("error_msg", "houve um erro ao listar as categorias")
            res.redirect("/")
    })
})


//estudar a função de baixo
app.get("/categoria/:slug", function(req, res) {
    Categorias.findOne({ slug: req.params.slug }).lean()
        .then(function(categoria) {
            if (categoria) {
                Postagem.find({ categoria: categoria._id }).lean()
                    .then(function(postagens) {
                        res.render("categorias/postagens", {
                            postagens: postagens,
                            categoria: categoria
                        });
                    })
                    .catch(function(err) {
                        req.flash("error_msg", "Houve um erro ao listar as postagens dessa categoria");
                        res.redirect("/");
                    });
            } else {
                req.flash("error_msg", "Categoria não encontrada");
                res.redirect("/");
            }
        })
        .catch(function(err) {
            req.flash("error_msg", "Houve um erro interno ao carregar a categoria");
            res.redirect("/");
        });
});


app.use('/usuarios', usuario)
//outros
const PORT =3030
app.listen(3030, () => {
    console.log("servidor rodando")
})