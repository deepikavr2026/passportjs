import express from 'express';

const isAuthenticated=(req,res,next)=>{
    if(req.isAuthenticated()){
        return next();
    }
    return res.status(401).json({
        message:"Access denied. please Login"
    })
}

export default isAuthenticated;