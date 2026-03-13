import express from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {verifyJWT} from './middleware.js'

import { Content, Link, Tags, User } from "./schemas.js";

const app = express();

app.use(express.json());

app.post("/api/v1/signup", async (req, res) => {
  const requiredBody = z.object({
    username: z
      .string()
      .min(3, "Username must be atleast 3 characters long !")
      .max(10, "Username must be atmost 10 characters long !"),
    password: z
      .string()
      .min(8, "Password must be atlease 8 characters long !")
      .max(20, "Password must be atmost 20 characters long!")
      .regex(/[A-Z]/, "Password must contain atleast one uppercase letter !")
      .regex(/[a-z]/, "Password must contain atleast one lowercase letter !")
      .regex(/\d/, "Password must contain atleast one number !")
      .regex(
        /[@$!%*?&]/,
        "Password must contain atleast one special characters !",
      ),
  });

  const parsedContent = requiredBody.safeParse(req.body);

  if (!parsedContent.success) 
    return res.status(411).json({
      message: "Incorrect format",
      error: JSON.parse(parsedContent.error.message)[0]?.message,
    });

  const username = req.body.username;
  const password = req.body.password;

  const userExist = await User.findOne({ username });

  if (userExist)
    return res.status(403).json({ message: "User already exists with this username" });
  
    
  try {
    const slatRounds = 10;
    let user;
    bcrypt.hash(password, slatRounds, async (err, hash) => {
      if (err) {
        return res.status(500).json({ message: "Password hashing error ! " + err });
      }
      user = await User.create({ username, password: hash });
      console.log("user data : " + user);
    });

    return res.status(200).json({ message: "User Signed Up" });
  } catch (error) {
    return res.status(500).json({ message: "Server error : " + error });
  }
});

app.post("/api/v1/signin", async (req, res) => {
  const dataFormat = z.object({
    username: z.string().min(3).max(10),
    password: z.string().min(8).max(20),
  });
  const isDataCorrect = dataFormat.safeParse(req.body);

  if (!isDataCorrect.success) 
    return res
      .status(403)
      .json({ message: "Invalid credentials !", error: isDataCorrect });
  

  try {
    const username = req.body.username;
    const password = req.body.password;

    const user = await User.findOne({ username });

    if (!user) 
      return res.status(403).json({message:'Wrong email password !'})
    
    const hashedPassword = user.password;

    bcrypt.compare(password, hashedPassword, (err, result) => {
      if (err) 
        return res.status(511).json({ message: "Error in passowrd verification !" });
      

      if (!result)
        return res.status(403).json({ message: "Wrong email password !" });
      

      const token = jwt.sign(username, process.env.JWT_SECRET);
      return res.status(200).json({ token });
    });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server error ! " + error });
  }
});

// app.use(verifyJWT)

app.post('/api/v1/content',verifyJWT,async (req,res) => {
  const requiredFormat = z.object({
    link:z.string().optional(),
    type:z.enum(["document","tweet","youtube","link"]),
    title:z.string(),
    tags:z.array(z.string())
  })

  const isDataCorrect = requiredFormat.safeParse(req.body)
  
  if (!isDataCorrect.success) return res.status(411).json({message:"Error in inputs !",error:isDataCorrect})

  try {
    const link = req.body.link 
    const type = req.body.type
    const title = req.body.title 
    const tags = req.body.tags 

    const userId = req.userId 
    
    const linkId = await Link.create({hash:link,userId})
    console.log('linkId:'+linkId);
    

    let tagIds = []

    for (let i = 0; i < tags.length; i++) {
      const tagCreated = await Tags.create({title:tags[i]})
      tagIds.push(tagCreated._id)
    }
    
    const content = await Content.create({link:linkId,type:type,title:title,tags:tagIds,userId:userId})
    
    return res.status(200).json({message:"Content created.",content})
  } catch (error) {
    return res.status(500).json({message:"Server error ! " + error})
  }
})

app.get('/api/v1/content',verifyJWT,async (req,res) => {
  try {
  const allContents = await Content.find().populate('tags','title slug').populate('link','hash slug')
  return res.status(200).json({message:'All contents',allContents})
} catch (error) {
    return res.status(511).json({message:'Server error ! '+error})
  }
})

app.delete('/api/v1/content/:contentId',verifyJWT,async (req,res) => {
  const contentId = req.params.contentId

  if (!contentId) 
    return res.status(403).json({message:'Content id not found !'})

  try {
    const userId = req.userId 
    
    const content = await Content.findOneAndDelete({_id:contentId,userId})
    console.log('deleted content : '+ content);
    
    if (content) {
      return res.status(200).json({message:'Delete suceeded ! '})
    } else {
      return res.status(403).json({message:"Trying to delete a doc you don't own ! "})
    }
    
  } catch (error) {
    return res.status(511).json({message:'Server Error ! ' + error})
  }

})

export { app };
