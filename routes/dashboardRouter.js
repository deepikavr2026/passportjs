import express from "express";
import bcrypt from 'bcryptjs';
import User from "../models/User.js";
import isAuthenticated from "../middleware/authMiddleWare.js";

const router=express.Router();

//dashboard
router.get('/dashboard',isAuthenticated,(req,res)=>{
    res.json({
        message:"Welcome to Dashboard",
        user:{
            id:req.user._id,
            name:req.user.name,
            email:req.user.email
        }
    })
});

//profile
router.get('/profile',isAuthenticated,(req,res)=>{
    res.json({
        user:{
            id:req.user._id,
            name:req.user.name,
            email:req.user.email,
            createdAt:req.user.createdAt
        }
    })
})

//update profile
router.put('/profile',isAuthenticated,async(req,res)=>{
    try{
        const {name,email}=req.body;
        if(!name || !email){
            return res.status(400).json({
                message:"Name and email are required"
            })
        }
        const normalizedEmail=email.toLowerCase();
        const existingUser=await User.findOne({
            email:normalizedEmail,
            _id:{$ne:req.user._id}
        })
        if(existingUser){
            return res.status(400).json({
                message:"Email already exists"
            })
        }
        const user=await User.findIdAndUpdate(
            req.user._id,
            {
                name,email:normalizedEmail
            },
            {
                new:true,
                runValidators:true
            }
        );
        res.json({
            message:"Profile updated successfully",
            user:{
                id:user._id,
                name:user.name,
                email:user.email
            }
        })

    }catch(error){
        res.status(500).json({
            message:"Profile updated failed"
        })

    }
})

//change password
router.put('/change-password',isAuthenticated,async(req,res)=>{
    try{
        const {currentPassword,newPassword}=req.body;
        if(!currentPassword || !newPassword){
            return res.status(400).json({
                message:"Both passwords are required "
            })
        }
        if(newPassword.length<6){
            return res.status(400).json({
                message:"Password must contain atleast 6 characters"
            })
        }
        const isMatch=await bcrypt.compare(currentPassword,req.user.password);
        if(!isMatch){
            return res.status(400).json({
                message:"Current Password is incorrect"
            })
        }
        const hashedPassword=await bcrypt.hash(newPassword,10);
        await User.findIdAndUpdate(req.user._id,{
            password:hashedPassword
        })
        res.json({
            message:"Password cahnged successfully"
        })

    }catch(error){
        res.status(400).json({
            message:"Password change failed"
        })
    }
})

export default router;