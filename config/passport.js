import LocalStrategy from 'passport-local';
import bcrypt from 'bcryptjs';
import User from '../models.User.js'

export default function configurePassport(passport){
    //local strategy
    passport.use(new LocalStrategy(
        {
            usernameField:'email',
            passwordField:'password'
        },
        async(email,password,done)=>{
            try{
                const user=await User.findOne({email:email.toLowerCase()});
                if(!user){
                    return done(null,false,{
                        message:"Invalid username or password"
                    })
                }
                const isMatch=await bcrypt.compare(password,user.password);
                if(!isMatch){
                    return done(null,false,{
                        message:"Invalid email or password"
                    })
                }
                return done(null,user)

            }catch(error){
                return done(error)
            }
        }
    ));

    //serialize
    passport.serializeUser((user,done)=>{
        done(null,user.id)
    })

    //deserialize
    passport.deserialize(async(id,done)=>{
        try{
            const user=await User.findById(id);
            if(!user){
                return done(null,false)
            }
            done(null,user)

        }catch(error){
            done(error);
        }
    })
}