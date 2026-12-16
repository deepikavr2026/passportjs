import express from 'express';
import bcrypt from 'bcrypt';
import passport, { authenticate } from 'passport';
import User from '../models/User.js';

const router=express.Router();

//register
router.post('/register',async(req,res)=>{
    try{
        const {name,email,password}=req.body;
        if(!name || !email || !password){
            return res.status(400).json({
                message:"All fields are required"
            })
        }
        if(password.length<6){
            return res.status(400).json({
                message:"Password must be contain 6 characters"
            })
        }
        const existingUser=await User.findOne({
            email:email.toLowerCase()
        });

        if(existingUser){
            return res.status(400).json({
                message:"Email already exists"
            })
        }

        const hashedPassword=await bcrypt.hash(password,10);
        const user=new User({
            name,
            email:email.toLowerCase(),
            password:hashedPassword
        });

        await user.save();
        res.status(201).json({
            message:"Registration successful"
        })

    }catch(error){
        res.status(500).json({
            message:"Registration failed"
        })
    }
});

//login
router.post('/login',(req,res,next)=>{
    passport.authenticate('local',(err,user,info)=>{
        if(err){
            return next(err)
        }
        if(!user){
            return res.status(401).json({
                message:info?.message || 'Login failed'
            });
        }
        req.logIn(user,err=>{
            if(err){
                return next(err)
            }
            res.json({
                message:"Login successful",
                user:{
                    id:user._id,
                    name:user.name,
                    email:user.email
                }
            })
        })
    })(req,res,next)
})

//logout
router.post('/logout',(req,res,next)=>{
    req.logOut(err=>{
        if(err){
            return next(err)
        }
        req.session.destroy(err=>{
            if(err){
                return next(err)
            }
            res.clearCookie('connect.sid')
            res.json({
                message:"Logout successful"
            })
        })
    })
})

//check login status
router.get('status',(req,res)=>{
    if(!req.isAuthenticated()){
        return res.json({
            authenticated:false
        })
    }
    res.json({
        authenticated:true,
        user:{
            id:req.user._id,
            name:req.user.name,
            email:req.user.email
        }
    })
})

export default router;