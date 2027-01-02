const fs  = require('fs')

const users = fs.readFileSync('users.json','utf-8') 
const jwt = require("jsonwebtoken")
const express = require('express')
const cookieparser = require('cookie-parser')
const chabi = "yemerichabihai"
const mongoose = require('mongoose')
const server = express();
const bcrypt = require('bcrypt')
const usermodel = require('./models/userschema')

server.use(express.json({ limit: '100kb' }));
server.use(express.urlencoded({ extended: true }));
server.use(cookieparser())
server.set('view engine','ejs')
server.use(express.static('public'))

server.get('/login',(req,res)=>{
    res.render('login.ejs')
})

server.post('/login',(req,res)=>{
    let user = JSON.parse(users).find(usr =>usr.email = req.body.loginemail)
if(user != undefined){

    if(user.password == req.body.loginpassword){
        let token = jwt.sign({useremail : user.email},chabi,{expiresIn: '1d'})
        res.cookie('jwttoken',token,{maxAge:50000,httpOnly:true})
        res.send('you are logged in succesfully')
     }else {
        res.send( 'invalid password')
    }

}else{
    res.send('user not found')
}
})

server.get('/courses',(req,res)=>{

    let allcourses = fs.readFileSync('courses.json','utf-8')



 if(req.cookies.jwttoken != undefined){
        const jwtunboxed = jwt.verify(req.cookies.jwttoken, chabi)
        const user = JSON.parse(users).find(usr=>usr.email==jwtunboxed.useremail)
        
    res.render('courses.ejs', {isloggedin: true, user: user, allcoursesarray: JSON.parse(allcourses)} )


    }else{
        res.render('courses.ejs', {isloggedin:false,  allcoursesarray: JSON.parse(allcourses)} )

    }
})




server.get('/home',(req,res)=>{
    if(req.cookies.jwttoken != undefined){
        const jwtunboxed = jwt.verify(req.cookies.jwttoken, chabi)
        const user = JSON.parse(users).find(usr=>usr.email==jwtunboxed.useremail)
        
        res.render('home.ejs',{ user: user, isloggedin: true })

    }else{
    res.render('home.ejs',{isloggedin : false })

    }


})


server.get('/enrolluser:courseid',(req,res)=>{
console.log(req.params.courseid)
    
res.send('kuch bhi')

})

server.get('/register',(req,res)=>{
    res.render('userregister.ejs')
})
server.post("/userregister",async (req,res)=>{
const usersarr = JSON.parse(users)
const hash = bcrypt.hashSync(req.body.userpassword, 6)

let newuser = new usermodel({
    name: req.body.username,
    email: req.body.useremail,
    password : hash 
})
await newuser.save(); 
    
res.send('user is regereddd a d')


})




mongoose.connect('mongodb://localhost:27017/brightpath_db').then((err,data)=>{
    console.log('mongodb server is connect!!! ')
})

server.listen(5000,()=>{console.log("mai sun raha hun")})