const http = require('http')
const fs = require('fs')
const loginpage= fs.readFileSync('login.html','utf-8')
const homepage = fs.readFileSync('home.html','utf-8')
const coursespage = fs.readFileSync('courses.html','utf-8')
const allcourses = fs.readFileSync('courses.json','utf-8')
const members = fs.readFileSync('instructors.json','utf-8')
const registerpage = fs.readFileSync('register.html','utf-8')
const users = fs.readFileSync('users.json','utf-8')
const enrollments = fs.readFileSync('enrollments.json','utf-8')
const cookieparser = require('cookie-parser')
const profilepage = fs.readFileSync('profile.html','utf-8')
const jwt = require('jsonwebtoken')
const chabi = "tumsabbath4waleho"
const bcrypt = require('bcrypt')
const postregister = require('./controllers/postregister')
const express = require('express')

const server = express();

server.use(express.json({ limit: '100kb' }));
server.use(express.urlencoded({ extended: true }));
server.use(cookieparser())

server.use('/courses',(req,res,next)=>{
    let payload = jwt.verify(req.cookies.jwttoken,chabi)
   let curuser = JSON.parse(users).find(usr=>usr.email == payload.useremail)
if(curuser != undefined){
    next(); 
}else{
    res.send("pahle login karke aao ")
}

})

server.use('/enrolluser',(req,res,next)=>{
    let payload = jwt.verify(req.cookies.jwttoken,chabi)
   let curuser = JSON.parse(users).find(usr=>usr.email == payload.useremail)
if(curuser != undefined){
    req.loggedinuser = curuser
    next(); 
}else{
    res.send("pahle login karke aao ")
}

})

server.get('/register',(req,res)=>{
    res.send(registerpage)
})




server.post('/register',postregister)




server.post('/login',(req,res)=>{
    
    let currentuser = JSON.parse(users).find(usr=>usr.email == req.body.useremail)
    if(currentuser != undefined){

        let comparision = bcrypt.compareSync(req.body.userpassword,currentuser.password)
            console.log(comparision)
        if(comparision == true){
                let dibba = jwt.sign({useremail:currentuser.email},chabi,{expiresIn:'1d'})
                res.cookie('jwttoken',dibba,{ maxAge:300000,httpOnly:true})
                
                
                res.send('login succesfull')
            }else{  
                res.send('sahi password dal bhai ')
            }
    }else{
    res.send("pahle register karke aa")

    }



})
server.get('/login',(req,res)=>{
res.send(loginpage)
})


server.get('/home',(req,res)=>{
    res.send(homepage)
})

server.get('/courses',(req,res)=>{
    res.send(coursespage)
})

server.get('/getallcourses',(req,res)=>{
    res.send(allcourses)
})

server.get('/getallmembers',(req,res)=>{
    res.send(members)
})


server.post('/enrolluser',(req,res)=>{
let enrollmentsarray = JSON.parse(fs.readFileSync('enrollments.json','utf-8'))
let dibekeandarkasaman = jwt.verify(req.cookies.jwttoken, chabi)
console.log(dibekeandarkasaman)
let user = JSON.parse(users).find(usr => usr.email == dibekeandarkasaman.useremail)
enrollmentsarray.push({
    enrollmentid: enrollmentsarray.length +1,
    courseid: req.body.courseid,
    userid : user.id 
})

fs.writeFileSync('enrollments.json',JSON.stringify(enrollmentsarray),'utf-8')

res.send('user enroll ho gya hai ')



})




server.get('/profile',(req,res)=>{
    res.send(profilepage)
})

server.get('/getuserprofiledata',(req,res)=>{
let enrollmentsarray = JSON.parse(fs.readFileSync('enrollments.json','utf-8'))
let dibekeandarkasaman = jwt.verify(req.cookies.jwttoken, chabi)
console.log(dibekeandarkasaman)
let user = JSON.parse(users).find(usr => usr.email == dibekeandarkasaman.useremail)
let konsecoursesmeregisteredhai = JSON.parse(enrollments).filter(enrs=>enrs.userid == user.id) 


konsecoursesmeregisteredhai.forEach((enrollment) => {
    let course = JSON.parse(allcourses).find(crs => crs.courseid == enrollment.courseid)
    enrollment.coursedetails = course

});

    let userprofiledata = {
    username: user.name,
    useremail : user.email,
    enrolledcourses : konsecoursesmeregisteredhai
}

    res.send(userprofiledata)
})








server.listen(5000,()=>{
    console.log("server is listening")
})

