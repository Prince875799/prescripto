import mongoose from 'mongoose'
const appoitmentSchema=new mongoose.Schema({
    userId:{type:String,required:true},
    docId:{type:String,required:true},
    slotDate:{type:String,required:true},
    slotTime:{type:String,required:true},
    userData:{type:Object,required:true},
    docData:{type:Object,required:true},
    amount:{type:Number,required:true},
    date:{type:Number,required:true},
    cancelled:{type:Boolean,default:false}, //if any one cancel the appoitment it is for this
    payment:{type:Boolean,default:false},  //for online paymnet if any do online payment then payment is true
    isCompleted:{type:Boolean,default:false}  //when the appointment is completed then doctor mark is copleted true
})

const appointmentModel=mongoose.models.appointments || mongoose.model('appointment',appoitmentSchema)

export default appointmentModel;