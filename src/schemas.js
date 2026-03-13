import {Schema,model} from 'mongoose'

const userSchema = new Schema({
    username: {
        type:String,
        required:true,
        unique:true,
        lowercase:true
    },
    password:{
        type:String,
        required:true,
    }
})


const contentSchema = new Schema({
    link: String,
    type:{type:String,enum:['document','tweet','youtube','link']},
    title:{type:String,required:true},
    tags:[{
        type:Schema.Types.ObjectId,
        ref:"Tags"
    }],
    userId:{
        type:Schema.Types.ObjectId,
        ref:"User"
    }
})

const tagSchema = new Schema({
    title:{
        type:String,
        required:true
    }
})

const linkSchema = new Schema({
    hash:String,
    userId:{
        type:Schema.Types.ObjectId,
        ref:"User"
    }
})

const User = model('User',userSchema)
const Content = model('Content',contentSchema)
const Tags = model('Tags',tagSchema)
const Link = model('Link',linkSchema)


export {User,Content,Tags,Link}