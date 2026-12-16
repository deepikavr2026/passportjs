import express from 'express';
import mongoose from 'mongoose';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import passport from 'passport';
import env from 'dotenv';

import configurePassport from './config/passport.js';
import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRouter.js';

dotenv.config();

const app=express();

app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.use(express.static('public'));

//session
app.use(
    session({
        secret:process.env.SESSION_SECRET,
        resave:false,
        saveUninitialized:false,
        store:MongoStore.create({
            mongoUrl:process.env.MONGO_URI
        }),
        COOKIE:{
            httpOnly:true,
            maxAge:1000 * 60 * 60
        }
    })
);

//passport
app.use(passport.initialize());
app.use(passport.session());

configurePassport(passport);

//routes
app.use('/auth',authRoutes);
app.use('/api',dashboardRoutes);

//home
app.get('/',(req,res)=>{
    res.sendFile(process.cwd()+'/`public/index.html');
})

//Dashboard+server
mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log("MongoDB connected successfully");
    app.listen(process.env.PORT,()=>{
        console.log(`Server running at http://localhost:${process.env.PORT}`); 
    })
})
.catch(err=>{
    console.log("MongoDB connection error:",err);
})