const User=require('./../models/userss')
const Address=require("./../models/address")
const {promisify}=require('util')
const jwt=require('jsonwebtoken')
const catchAsync=require('../../utils/catchAsync')
const sendEmail = require('../../utils/email')
const otpless=require("otpless-node-js-auth-sdk")
const AppError=require("../../utils/appError")
const crypto=require('crypto')
const signToken=id=>{
    return jwt.sign({ id },process.env.JWT_SECRET,{
        expiresIn:process.env.JWT_EXPIRES_IN
     })
}
exports.signupuser=catchAsync(async(req,res,next)=>{
    const newUser=await User.create(req.body);
    const token=signToken(User._id)
   res.status(201).json({
       status:'success',
       token:token,
       data:{
           user:newUser
       }
   })
})
