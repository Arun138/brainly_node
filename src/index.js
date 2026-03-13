import {app} from './app.js'
import dbConnect from './db.js'

dbConnect()
.then(()=>{
    app.listen(process.env.PORT || 3000, ()=>{
        console.log('Server is connected on port ',process.env.PORT);
    })
})
.catch((error)=>{
    console.log('Server connection failed : ',error);  
})