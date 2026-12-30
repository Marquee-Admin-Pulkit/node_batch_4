const fs = require('fs')
const users = fs.readFileSync('users.json','utf-8')

const bcrypt = require('bcrypt')

function postregister(req,res){
   console.log(req.body) 
    let usersarray = JSON.parse(users)
    let user = usersarray.find(usr=>usr.email == req.body.useremail)
    if(user != undefined){
        res.send("you are already registered")
    }else{

let hash  = bcrypt.hashSync(req.body.userpassword,6)
usersarray.push({
        id: usersarray.length +1,
        name: req.body.username,
        email: req.body.useremail,
        password: hash
    })
    fs.writeFileSync('users.json',JSON.stringify(usersarray),'utf-8')

    res.send("hogyay")
    }
    
}

module.exports = postregister