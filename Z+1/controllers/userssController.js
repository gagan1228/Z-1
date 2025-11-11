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
exports.login=async (req,res,next)=>{
    try{
    const{email,password}=req.body
    if(!email||!password)
    {
        // console.log("Please provide email and password")
        // return  res.status(400).json({
        //     status:'fail',
        //     message:'Please provide email and password'
        // })
        return next(new AppError('Please provide email and password!',400))
    }
    const user= await User.findOne({email}).select('+password')
    console.log(user)
   // console.log(email,password)
    if(!user||!(await user.correctPassword(password,user.password)))
    {
        return next(new AppError('Incorrect Email or Password',401))
    //    return  res.status(400).json({
    //     status:'fail',
    //     message:'Incorrect email or password'
   // })

    }
    const token=signToken(user._id)
    res.status(200).json({
        status:'success',
        token
    })
}catch(err)
{
    res.status(400).json({
        status:'fail',
        message:err.message
    })
}

}
exports.protect=catchAsync(async(req,res,next)=>{
    let token;
    if(req.headers.authorization && req.headers.authorization.startsWith('Bearer'))
    {
        token=req.headers.authorization.split(' ')[1]
    }
    console.log(token)
    if(!token)
    {
        return next(new AppError('You are not logged in Please log in to get access',401))
    }
    const decoded=await promisify(jwt.verify)(token,process.env.JWT_SECRET)
    console.log(decoded)
    console.log(decoded.id)
    const freshUser=await User.findById(decoded.id)
    console.log(freshUser)
    if(!freshUser)
    {
        return new AppError('The user belonging to this token does no longer exist',401)
    }
    if(freshUser.changedPasswordAfter(decoded.iat))
    {
        return next(new AppError('User recently changed password! Please login again',401))
    }
     req.user=freshUser
    next()
})
exports.signuporloginwithgoogle=catchAsync(async(req,res,next)=>{
    // const {tokenId}=req.body
    // client.verifyIdToken({tokenId,audience:""}).then(response=>{
    //     const {email_verified,name,email} =response.getPayload
    //     console.log(response.getPayload)
    // })
    var ifuser=await User.findOne({email:req.body.email})
    console.log(ifuser)
   // var sumnetoken
    var userr
    if(!ifuser)
    {
        userr=await User.create(req.body)
       ifuser=await User.findOne({email:userr.email})
       // console.log(used)
        //console.log(` here ide ${signToken(userr._id)}`)
        //sumnetoken=signToken(User._id)
       // console.log(`go ${signToken(used._id)}`)
       // const ifuser=await User.find({email:req.body.email})
    }else
    {
    ifuser=await User.findByIdAndUpdate(ifuser._id,{fidtoken:req.body.fidtoken},{
        new:true,
        runValidators:true
    })
    console.log("jhshjs")
    }
    
    const tokenn=signToken(ifuser._id)
    console.log(tokenn)

   // const token1=signToken(userr.id)
    res.status(200).json({
        status:200,
        userrr:ifuser,
        msg:"Signed in",
        token:tokenn


    })

})
exports.getAllUsers=catchAsync(async(req,res,next)=>{
    const allusers=await User.find()
    res.status(200).json({
        status:'success',
        users:allusers

    })
})
exports.addaddress=catchAsync(async(req,res,next)=>{
    const address=await Address.create(req.body)
    await User.findByIdAndUpdate(req.user._id,{user_address:address._id},{
                    runValidators:true,
                    new:true
                })
    res.status(200).json({
        status:'success',
        user_address:address
    })
})
exports.forgotPassword=catchAsync(async (req,res,next)=>{
    const user=await User.findOne({email:req.body.email})
    if(!user)
    {
        return next(new AppError('There is no user with email address',404))
    }
    const resetToken=user.createPasswordResetToken()
    await user.save({validateBeforeSave:false})
    const reseturl=`${req.protocol}://${req.get('host')}/api/v1/zuser/resetpassword/${resetToken}`
    const message=`Forgot your password ? Submit a Patch request with your new password and confirm password to :
    ${reseturl}.\n If you dint forget your password please ignore it`
    try{
    await sendEmail({
        email:user.email,
        //"gagand1902@gmail.com",
        //
        subject:'Your password reset token (valid for 10 mins',
        message
    })
    res.status(200).json({
        status:'success',
        message:'Token sent to email'
    })}
    catch(err)
    {
       user.passwordResetToken=undefined
       user.passResetExpires=undefined
       await user.save({validateBeforeSave:false})
       return next(new AppError(err.message,500))

    }
})
exports.ResetPassword=catchAsync(async (req,res,next)=>{
    console.log("sdasda")
const hashedToken=crypto.createHash('sha256').update(req.params.token).digest('hex')
const user=await User.findOne({passwordResetToken:hashedToken,passwordResetExpires:{$gt:Date.now()}})
user
if(!user)
{
    return next(new AppError('Token is invalid or has  expired',400))
}
user.password=req.body.password
user.passwordConfirm=req.body.passwordConfirm
user.passwordResetToken=undefined
user.passwordResetExpires=undefined
await user.save()
const token=signToken(user._id)
res.status(200).json({
    status:'success',
    token
})
})