const mongoose=require('mongoose')
const {text}=require('express')
const prodgarmentSchema=new mongoose.Schema(
    { 
        proname:{
            type:String,
            required:[true,'A product must have a name']
        },
        sex:{
            type:String,
            default:'Unisex'
        },
        designs:{
            type : mongoose.Schema.ObjectId,
            ref : 'DesignGar',
            autopopulate:true
        },
        colors:{
            type:mongoose.Schema.ObjectId,
            ref:'ColorsGar'
        }

    }
)
const prodgar=mongoose.model('ProdGar',prodgarmentSchema)
module.exports=prodgar