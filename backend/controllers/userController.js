import validator from 'validator'
import bcrypt from 'bcrypt'
import userModel from '../models/userModel.js'
import jwt from 'jsonwebtoken'
import { v2 as cloudinary } from 'cloudinary'
import doctorModel from '../models/doctorModel.js'
import appointmentModel from '../models/appoitmenModel.js'
import razorPay from 'razorpay'

//Api to register user
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body
        if (!name || !email || !password) {
            return res.json({ success: false, message: "Missing Details" })
        }

        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Enter a valid email" })
        }

        if (password.length < 8) {
            return res.json({ success: false, message: "Enter a strong password" })
        }

        //hashing user password
        const salt = await bcrypt.genSalt(10)
        const hashPassword = await bcrypt.hash(password, salt)

        const userData = {
            name,
            email,
            password: hashPassword
        }

        const newUser = new userModel(userData)
        const user = await newUser.save()

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET)

        res.json({ success: true, token })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}


//API for user Login

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body
        const user = await userModel.findOne({ email })

        if (!user) {
            return res.json({ success: false, message: "user does not exit" })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (isMatch) {
            const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET)
            res.json({ success: true, token })
        }
        else {
            res.json({ success: false, message: "Enter correct password" })
        }

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}


//API for user profile Data
const getProfile = async (req, res) => {
    try {
        const userId = req.user.id;


        const userData = await userModel.findById(userId).select('-password')//selecte tab use karte h jab mujhe data koi nhi vejna ho 
        res.json({ success: true, userData })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}


//API For Update the user Profile

const updateProfile = async (req, res) => {
    try {
        const { name, phone, dob, gender, address } = req.body;//yahs pe userId auth middlerWare se aaye ga kayo ki hum ne user token userId se hum banaya to to jab user profileUpdate ka request bheje ga wo token bhi bheje ga or hum token se user id nikal lenge authentication ke time
        const imageFile = req.file
        const userId = req.user.id;


        if (!name || !phone || !dob || !gender) {
            return res.json({ success: false, message: "Data Missing" })
        }

        const data = {
            name,
            phone,
            address: JSON.parse(address), //string ko object me change kar rahe h
            dob,
            gender
        }

        await userModel.findByIdAndUpdate(userId, data)

        if (imageFile) {

            //upload image to cloudinary
            const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: 'image' })
            const imageURL = imageUpload.secure_url

            await userModel.findByIdAndUpdate(userId, { image: imageURL })
        }
        res.json({ success: true, message: "updated succesfully" })


    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}



//API to book appointment

const bookAppointment = async (req, res) => {
    try {
        const userId = req.user.id;
        const { docId, slotDate, slotTime } = req.body;

        const docData = await doctorModel.findById(docId).select('-password')

        if (!docData.available) {
            return res.json({ success: false, message: "Doctor is not available" })
        }

        let slots_booked = docData.slots_booked //object h ye

        //checking for slot availablity
        if (slots_booked[slotDate]) {      //slot book is date pe ye checking kar rahe h
            if (slots_booked[slotDate].includes(slotTime)) {   //slot is date pe or is time bhi yahi h matlab is date pe is time pe slote booked h to response bhej do ki slot is not avialable 
                return res.json({ success: false, message: "Slot is not available" })
            }
            else {
                slots_booked[slotDate].push(slotTime)
            }
        }
        else {
            slots_booked[slotDate] = []        //slot is date pe booked nhi hai to object ke under is date ka key banao or usko empty array assing kar do
            slots_booked[slotDate].push(slotTime) // ab us array ke under slote time add akr do
        }

        const userData = await userModel.findById(userId).select('-password')

        delete docData.slots_booked // hum appointment model ke under doctor data bhi save kar rahe h lekin hum unnessary data save nhi kar rahe hai,

        const appointmentData = {
            userId,
            docId,
            userData,
            docData,
            amount: docData.fees,
            slotTime,
            slotDate,
            date: Date.now()
        }

        const newAppointment = new appointmentModel(appointmentData)
        await newAppointment.save()

        //save new slot data in docData
        await doctorModel.findByIdAndUpdate(docId, { slots_booked })

        res.json({ success: true, message: 'Appointment Booked' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

//Api for all appointment user has booked

const listAppointment = async (req, res) => {
    try {
        const userId = req.user.id;
        const appointments = await appointmentModel.find({ userId })

        res.json({ success: true, appointments })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}


//API for cancel the appointment isme kaya hoga jab hum api call akrenge to ye doctor collection/table me user ka appoinnment hata dega or appointment collection/table me us appointment me cancel ko true kar dega jo bydefault false h

const cancelAppointment = async (req, res) => {
    try {

        const userId = req.user.id;
        const { appointmentId } = req.body

        const appointmentData = await appointmentModel.findById(appointmentId)//appointmen Id se user appointment data  nikal rahe hai

        //verify appointment user 
        if (appointmentData.userId !== userId) {
            return req.json({ success: false, message: "Unauthorized acction" })
        }

        await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })  //koi bhi appointment book karta h to usko cancelled ko false kar ke book karte or jab user appointment cancel button pe booked karta h isko true kar dete h or true hote h jo slot time user bboked kiya tha usko phir se open kar dete h booking ke liye

        //releasing doctor slot when any user cancel the appointment

        const { docId, slotDate, slotTime } = appointmentData

        const doctorData = await doctorModel.findById(docId)

        //doctor ke under save appointment ko update kar rahe hu or jo appoitment cancel hu use hata kar update kar raha hau
        let slots_booked = doctorData.slots_booked
        slots_booked[slotDate] = slots_booked[slotDate].filter(item => item !== slotTime)
        await doctorModel.findByIdAndUpdate(docId, { slots_booked })

        res.json({ success: true, message: "Appointment Cancelled" })


    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}



const razorPayInstance = new razorPay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
})

//API to make payment of appointment using razorpay
const paymentRazorpay = async (req, res) => {

    try {

        const { appointmentId } = req.body

        const appointmentData = await appointmentModel.findById(appointmentId)

        if (!appointmentData || appointmentData.cancelled) {
            return res.json({ success: false, message: "Appointment cancel or not found" })
        }

        // creating option for razorpay payment
        const option = {
            amount: appointmentData.amount * 100,
            currency: process.env.CURRENCY,
            receipt: appointmentId
        }

        //creation of an order
        const order = await razorPayInstance.orders.create(option)
        res.json({ success: true, order })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }


}


// API to verify payment of razorpay
const verifyRazorpay = async (req, res) => {
    try {
        const { razorpay_order_id } = req.body
        const orderInfo = await razorPayInstance.orders.fetch(razorpay_order_id)

        if (orderInfo.status === 'paid') {
            await appointmentModel.findByIdAndUpdate(orderInfo.receipt, { payment: true })
            res.json({ success: true, message: "payment Successful" })
        }
        else {
            res.json({ success: false, message: "payment failed" })
        }

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}


export { registerUser, loginUser, getProfile, updateProfile, bookAppointment, listAppointment, cancelAppointment, paymentRazorpay, verifyRazorpay }