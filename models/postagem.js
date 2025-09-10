const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const Postagem = new Schema({
    titulo: {
        type: String,
        required: true
    },
    slug: {
        type: String,
        required: true
    },
    descricao: {   // melhor evitar acentos nos nomes de campos
        type: String,
        required: true
    },
    conteudo: {
        type: String,
        required: true
    },
    categoria: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "categorias", // nome do model que você registrou no mongoose.model()
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    }
});

mongoose.model("postagens", Postagem);