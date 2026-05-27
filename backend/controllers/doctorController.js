import doctorModel from "../models/doctorModel.js"
import appointmentModel from "../models/appoitmenModel.js"
import bycrypt from "bcrypt"
import jwt from "jsonwebtoken"


const changeAvailablity = async (req, res) => {
  try {
    const { docId } = req.body

    const docData = await doctorModel.findById(docId)
    await doctorModel.findByIdAndUpdate(docId, { available: !docData.available })  //1st parametr id leta h and 2nd parameter jo update karna h wo 
    res.json({ success: true, message: 'Availablity Changed' })

  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}



//all doctorlist for fronted

const doctorList = async (req, res) => {
  try {
    const doctors = await doctorModel.find({}).select(['-email', '-password']) // hum yaha pe email or password doctor ka nhi bhej rahe h  iske alawa sabhi bhej rahe h
    res.json({ success: true, doctors })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}


//API for doctor login

const loginDoctor = async (req, res) => {
  try {

    const { email, password } = req.body

    const doctor = await doctorModel.findOne({ email })

    if (!doctor) {
      return res.json({ success: false, message: "Invalid credentials" })
    }

    const isMatch = await bycrypt.compare(password, doctor.password)
    if (isMatch) {
      const token = jwt.sign({ id: doctor._id }, process.env.JWT_SECRET)

      return res.json({ success: true, token: token })
    }
    else {
      return res.json({ success: false, message: "Invalid credentials" })

    }

  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}


//Api to get doctor apointments for doctor panel
const appointmentsDoctor = async (req, res) => {
  try {

    const docId = req.doc.id;

    const appointments = await appointmentModel.find({ docId })

    res.json({ success: true, appointments })

  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}


//API mark the appointment completed for doctor panel

const appointmentComplete = async (req, res) => {
  try {

    const docId = req.doc.id;
    const { appointmentId } = req.body

    const appointmentData = await appointmentModel.findById(appointmentId)

    if (appointmentData && appointmentData.docId === docId) {
      await appointmentModel.findByIdAndUpdate(appointmentId, { isCompleted: true })
      return res.json({ success: true, message: 'Appointment Completed' })
    }
    else {
      return res.json({ success: false, message: 'Mark Failed' })
    }

  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

//API to cancel appointment for doctor panel

const appointmentCancel = async (req, res) => {
  try {

    const docId = req.doc.id;
    const { appointmentId } = req.body

    const appointmentData = await appointmentModel.findById(appointmentId)

    if (appointmentData && appointmentData.docId === docId) {
      await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })
      return res.json({ success: true, message: 'Appointment cancelled' })
    }
    else {
      return res.json({ success: false, message: 'Cancellation Failed' })
    }

  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

//API to get dashbord data for doctor panel 
const doctorDashboard = async (req, res) => {
  try {

    const docId = req.doc.id;

    const appointments = await appointmentModel.find({ docId })

    let earnings = 0;

    appointments.map((item) => {
      if (item.isCompleted || item.payment) {
        earnings = earnings + item.amount
      }
    })

    let patients=[]

    appointments.map((item)=>{
      if(!patients.includes(item.userId)){
        patients.push(item.userId)
      }
    })

    const dashData={
      earnings,
      appointments:appointments.length,
      patients:patients.length,
      latestAppointments:appointments.reverse().slice(0,5)
    }

    res.json({success:true,dashData})

  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}


//API for get doctor profile for doctor panel

 const doctorProfile = async (req,res)=>{
   try {
    
      const docId = req.doc.id;
      const profileData=await doctorModel.findById(docId).select('-password')
      
      res.json({success:true,profileData})

   } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
   }
 }



 //API for update doctor profileData from doctor panel

 const updateDoctorProfile=async(req,res)=>{
  try {

    const docId = req.doc.id;
    const {fees,address,available}=req.body

    await doctorModel.findByIdAndUpdate(docId,{fees,address,available})

    res.json({success:true,message:'Profile Updated'})

  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
 }

export { changeAvailablity, doctorList, loginDoctor, appointmentsDoctor, appointmentCancel, appointmentComplete,doctorDashboard,doctorProfile,updateDoctorProfile  }