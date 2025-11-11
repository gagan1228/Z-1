const mongoose=require('mongoose')
const {text}=require('express')
const crytpo=require('crypto')
const bcrypt=require('bcryptjs')
const validator=require('validator')
const addresszSchema=new mongoose.Schema(
    { 
        user_id:{
            type:mongoose.Schema.ObjectId,
            ref:'UsersGar'
            //required:[true,'A user got to have a name']
        },
        first_name:{
            type:String
        },
        last_name:{
            type:String
        },
        shipping_address:{
            type:String
        },
        city:{
            type:String
        },
        state:{
            type:String
        },
        zip_code:{
            type:Number
        },
        phone:{
            type:Number
        }
    }
)

const addressz=mongoose.model('UserAddress',addresszSchema)
module.exports=addressz