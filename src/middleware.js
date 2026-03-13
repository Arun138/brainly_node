import jwt from 'jsonwebtoken'

import {User} from './schemas.js'


const verifyJWT = async (req,res,next) => {
    
    const token = req.headers['authorization']
    
    if (!token) 
        return res.status(403).json({message:"Token couldn't be found !"})
    
    try {
        let username;
        try {
        username = jwt.verify(token,process.env.JWT_SECRET)
            
        } catch (error) {
        return res.status(500).json({error})
        }
        
        const user = await User.findOne({username})
        
        if (user) {
            req.userId = user._id
            next()
        } else {
            return res.status(403).json({message:'Unauthenticated access attempt !'})
        } 
    } catch (error) {
        return res.status(500).json({message:'Server Error ! ' + error})
    }
    
}

export {verifyJWT}
