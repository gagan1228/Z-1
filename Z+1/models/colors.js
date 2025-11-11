const mongoose=require('mongoose')
const {text}=require('express')
const colorsSchema=new mongoose.Schema(
    {
        name:{
            type:String,
            required:[true,'A color got to have a name']
        },
        hexcode:{
            type:String,
            required:[true,'A color must have hexcode']
        },

    }
)
const userz=mongoose.model('ColorsGar',userzSchema)
module.exports=userz