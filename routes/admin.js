const express = require("express")
const router  = express.Router()
const mongoose = require("mongoose")

// importa os models
require("../models/Categoria")
require("../models/postagem")

// cria as variáveis com os models registrados
const Categoria = mongoose.model("categorias")
const Postagem  = mongoose.model("postagens")
const {eAdmin}= require ("../helpers/eAdmin")  //pego so a fuão é admin






 router.get('/', function(req, res){
    res.render('admin/index')
 })


router.get('/posts', eAdmin,  function(req, res){
    res.send("pagina de posts")
})

router.get('/categorias', (req, res) => {
  Categoria
    .find().sort({ date: 'desc' }).lean()
    .then((categorias) => res.render('admin/categorias', { categorias }))
    .catch((err) => {
      req.flash('error_msg', 'Houve um problema ao listar as categorias');
      res.redirect('/admin');
      console.error(err);
    });
});

router.get('/categorias/add', function(req, res){
    res.render("admin/addcategoria")
}),

router.post('/categorias/nova', async function(req, res) {
    var erros = [];
    
    if (!req.body.nome || typeof req.body.nome == undefined || req.body.nome == null) {
        // se o nome for vazio ou undefined ou null ele executa isso
        erros.push({ texto: "Nome inválido" });
    }
    
    if (!req.body.slug || typeof req.body.slug == undefined || req.body.slug == null) {
        erros.push({ texto: "Slug inválido" });
    }

    if (erros.length > 0) {
        return res.render("admin/addcategoria", { erros: erros });
    }else{
try {
        const novaCategoria = new Categoria({
            nome: req.body.nome,
            slug: req.body.slug
        });

        await novaCategoria.save();
        req.flash("success_msg", "categoria salva com sucesso")
        res.redirect("/admin/categorias")
    } catch (err) {
        req.flash("error_msg", "houve um erro ao salvar a categoria" )
        res.redirect("/admin")
    }

    }

    
});

router.get("/categorias/edit/:id", function(req, res){
    Categoria.findOne({_id:req.params.id})
.then((categoria)=>{
    if(categoria){
    res.render("admin/editcategorias", {categoria: categoria})
    } else{
    req.flash("error_msg", "esta categoria nao existe")
    res.redirect("/admin/categorias")
    }
})
.catch((err) =>{
    req.flash("error_msg", "esta categoria nao existe")
    res.redirect("/admin/categorias")
})
})



router.post("/categoria/edit", function(req, res) {
    Categoria.findOne({_id: req.body.id})
    .then((categoria) => {
        categoria.nome = req.body.nome
        categoria.slug = req.body.slug

        categoria.save()
        .then(() => {
            req.flash("success_msg", "Categoria editada com sucesso!")
            res.redirect("/admin/categorias")
        })
        .catch((err) => {
            req.flash("error_msg", "Erro ao salvar edição da categoria")
            res.redirect("/admin/categorias")
        })
        
    })
    .catch((err) => {
        req.flash("error_msg", "Categoria não encontrada para edição")
        res.redirect("/admin/categorias")
    })
})


router.post("/categorias/deletar", function(req,res){
        Categoria.deleteOne({_id:req.body.id}).then(function(){
            req.flash("success_msg", "categoria deletada com sucesso")
            res.redirect("/admin/categorias")
        }).catch(function(err){
              req.flash("error_msg", "categoria nao deltada")
            res.redirect("/admin/categorias")
        })
})

router.get("/postagens", function(req, res){
    Postagem.find().lean().populate("categoria").sort({data:"desc"}).then(function(postagens){
        res.render("admin/postagens",{postagens: postagens})
     }).catch(function(err){
        req.flash("error_msg", "houve um error ao listar as postagens")
        res.redirect("/admin")
     })
    })

router.get("/postagens/add", function(req, res) {
    Categoria.find().lean()
    .then(function(categorias) {
        res.render("admin/addpostagem", {categorias: categorias })
    })
    .catch(function(err) {
        req.flash("error_msg", "Erro ao listar categorias")
        res.redirect("/admin")
    })
})

router.post("/postagens/nova", async function(req, res){


    var erros = []

        if(req.body.categoria == "0"){
            erros.push({texto: "categoria invalida"})

    }
        if(erros.length > 0) {
            res.render("admin/addpostagem", {erros: erros})
        }else{         
       try {
            const novaPostagem = new Postagem({ 
                    titulo: req.body.titulo,
                    descricao: req.body.descricao,
                    conteudo: req.body.conteudo,
                    categoria: req.body.categoria,
                    slug: req.body.slug,
                })
         
            await novaPostagem.save()
            req.flash("success_msg", "Postagem criada com sucesso!")
            res.redirect("/admin/postagens")
        } catch (err) {
            req.flash("error_msg", "Erro ao salvar a postagem: " + err)
            res.redirect("/admin/postagens")
        }
    }
})


   router.get("/postagens/edit/:id", function(req, res){

    Postagem.findOne({_id: req.params.id}).lean().then(function(postagem){
        
        
        Categoria.find().lean().then(function(categorias){
            res.render("admin/editpostagens", {categorias: categorias, postagem: postagem})
        }).catch(function(err){
            req.flash("error_msg", "houve um erro ao editar a postagem")
            res.redirect("/admin/postagens")
        })
    }).catch(function(err){
        req.flash("success_msg","Postagem editada com sucesso")
        res.redirect("/admin/postagens ")
    })


})


router.post("/postagens/edit", function(req, res){
    Postagem.findOne({_id: req.body.id}).then(function(postagem){
        postagem.titulo = req.body.titulo
        postagem.slug = req.body.slug
        postagem.descricao = req.body.descricao
        postagem.conteudo = req.body.conteudo
        postagem.categoria = req.body.categoria
         
        postagem.save().then(function(){
            req.flash("success_msg", "postagem editada com sucesso")
            res.redirect("/admin/postagens")
        }).catch(function(){
            req.flash("error_msg", "edição falou")
            res.redirect("/admin/postagens")
        })
    })
})


router.get("/postagens/deletar/:id", function(req,res){
    Postagem.deleteOne({_id: req.params.id}).then(function(){
        res.redirect("/admin/postagens")
    })
})







module.exports = router



/* Categoria.find().lean().then(function(categorias){
        res.render("admin/editpostagens", { categorias: categorias, id: req.params.id })
    }).catch(function(err){
        req.flash("error_msg", "Erro ao carregar categorias")
        res.redirect("/admin/postagens")
    })
})*/