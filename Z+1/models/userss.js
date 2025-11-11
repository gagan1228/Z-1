const mongoose=require('mongoose')
const {text}=require('express')
const crypto=require('crypto')
const bcrypt=require('bcryptjs')
const validator=require('validator')
const userzSchema=new mongoose.Schema(
    { 
        name:{
            type:String,
            //required:[true,'A user got to have a name']
        },
        email:{
            type:String,
            required:[true,'A user must give their email ID'],
            unique:true,
            lowercase:true,
            validate:[validator.isEmail,'Please provide a valid email']
        },
        password:{
            type:String,
            minlength:8,
            select:false
        },
        passwordConfirm:{
            type:String,
            validate:{
                validator:function(el)
                {
                    return el===this.password
                },
                message:'Passwords are not the same'
            }
        },
        passwordChangedAt:Date,
        passwordResetToken:String,
        passwordResetExpires:Date,
        otp:{
            type:Number
        },
        otpExpires:Date,
        timestamp:Date,
        user_address:{
            type:mongoose.Schema.ObjectId,
            ref:'UserAddress',
            autopopulate:true
    
        }

    }
)
userzSchema.pre('save', async function(next){
   if(!this.isModified('password'))
   return next()
//hash the password to the cost of 12
this.password=await bcrypt.hash(this.password,12)
//delete the confirm password field
this.passwordConfirm=undefined
next()
    
})
userzSchema.pre('save',function(next){
    if(!this.isModified('password')||this.isNew)  return next()

    this.passwordChangedAt=Date.now()-1000
    next()
    
})

userzSchema.methods.correctPassword= async function(candidatePassword,userPassword)
{
    return await  bcrypt.compare(candidatePassword,userPassword)
}
userzSchema.methods.changedPasswordAfter=function(JWTTimestamp)
{
    if(this.passwordChangedAt)
    {   
        const changedTimeStamp=parseInt(this.passwordChangedAt.getTime()/1000,10)
        console.log(this.passwordChangedAt,JWTTimestamp)
        return JWTTimestamp<changedTimeStamp
    }
    return false
}
userzSchema.methods.createPasswordResetToken=function()
{
    const resetToken=crypto.randomBytes(32).toString('hex')
    this.passwordResetToken=crypto.createHash('sha256').update(resetToken).digest('hex')
    console.log({resetToken},this.passwordResetToken)
    this.passwordResetExpires=Date.now()+10*60*1000
    return resetToken
}
userzSchema.plugin(require('mongoose-autopopulate'))
const userz=mongoose.model('UsersGar',userzSchema)
module.exports=userz