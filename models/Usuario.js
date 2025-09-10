const mongoose = require ('mongoose')
const Schema = mongoose.Schema


const usuario = new Schema ({

        nome:{
        type: String,
        requere: true,
        },
        email:{
        type: String,
        requere: true,
        },
        senha:{
        type: String,
        requere: true,
        },
        eAdmin:{
            type: Number,
            default:0 //ele ja entra 0 aertando que nao é admin
        }
})


mongoose.model("usuarios", usuario)