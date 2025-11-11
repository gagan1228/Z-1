const express=require('express');
const morgan = require('morgan');
const rateLimit=require('express-rate-limit')
const cors=require('cors')
const mongosanitize=require('express-mongo-sanitize')
const cookieparser=require('cookie-parser')
const AppError=require('./utils/appError')
const globalErrorHandler=require('./Z+1/controllers/errorController')
const ZuserRouter=require('././Z+1/routes/userssroutes')
const app=express();
app.use(cors(
    {origin: "http://localhost:5173",
    credentials : true,
})
)
app.use(function(req, res, next) {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "X-Requested-With");
    next();
    });
app.use(cookieparser())
app.use(express.json())
app.use(morgan('dev'))
app.use(mongosanitize())
app.use(express.static(`${__dirname}/public`))
app.use((req,res,next)=>{
    req.requestTime=new Date().toISOString()
    next()
})

const limiter=rateLimit({
    max:100,
    windowMs:60*60*1000,
    message:'Too many requests from this Ip , please try again in an hour'
})

app.use((req,res,next)=>{
    console.log('Hello from middle ware')
    next();
})
app.get('/',(req,res)=>{
    res.status(200).send("Hello from server side")
})
// app.post('/api/v1/tours',(req,res)=>{
//     console.log(req.body)
//     res.send('Done')
// })
//Routes
app.use('/api',limiter)
app.use('/api/v1/zuser',ZuserRouter)
app.all('*',(req,res,next)=>{
    res.status(400).json({
        status:fail,
        message:`Can't find ${req.originalUrl} on the server`
    })

})
//if use other than the specifies url routes
app.use(globalErrorHandler)
module.exports=app