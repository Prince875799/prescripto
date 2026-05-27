

import jwt from "jsonwebtoken"

//doctor Authentication middleawre
const authDoctor=async (req,res,next)=>{
    try {
        const {dtoken}=req.headers
        if(!dtoken){
            return res.json({success:false,message:"Not Authorized Login Again"})
        }
        const token_decode=jwt.verify(dtoken,process.env.JWT_SECRET)  //it provide the object .object me wo data rahta jo tum token create karte wakt diya tha isme humne id diya tha token create karte wakt ye mujhe id dega
        
        //req.body.userId=token_decode.id // jab decode karte h to id mil jati h kayo ki token bante wakt hum id use kiye the phir use id ko hum req ke under add kar dete h or wo id ko hum nikal lete h controller ke uder phir us id se database se data nikal lete h 
         req.doc = { id: token_decode.id };// hum route get method se banay h to get ke under body nhi hota lekin mujhe req ke under id bhejna h jo decode kar ke token se nikala h to hum use req ke hunder ek object user bana kar dal rahe h kayo kai requset bhi object hi hote h phir use id ko controler ke under nikal lenge
        next()

    } catch (error) {
    console.log(error);
     res.json({success:false,message:error.message})
    }
}

export default authDoctor