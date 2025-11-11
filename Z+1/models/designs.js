const mongoose=require('mongoose')
const {text}=require('express')
const designgarmentSchema=new mongoose.Schema(
    { 
        design_name:{
            type:String,
            required:[true,'A design must have a name']
        },
        design_img:{
            type:String,
            default:'Unisex'
        },

    }
)
const designgar=mongoose.model('DesignGar',designgarmentSchema)
module.exports=designgar