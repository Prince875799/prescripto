import validator from "validator"
import bcrypt from 'bcrypt'
import { v2 as cloudinary } from "cloudinary";
import doctorModel from "../models/doctorModel.js";
import jwt from 'jsonwebtoken'
import appointmentModel from "../models/appoitmenModel.js";
import userModel from "../models/userModel.js";


//API for adding doctor
const addDoctor = async (req, res) => {
    try {
        const { name, email, password, speciality, degree, experience, about, fees, address } = req.body;
        const imageFile = req.file;

        console.log(name, email, password, speciality, degree, experience, about, `fees:${fees}`, address, imageFile)

        //checking for all data to add doctor
        if (!name || !email || !password || !speciality || !degree || !experience || !about || !fees || !address) {
            return res.json({ success: false, message: "Missing Details" })
        }

        //validating email formate
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" })
        }

        //validating strong password
        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password" })
        }

        //hashing doctor password
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt);

        //upload image to cloudinary
        const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: "image" })
        const imageUrl = imageUpload.secure_url  //clodinary file ko upload kar ke object deta h or us object se hum url nikalte h us image ka 

        const doctorData = {
            name,
            email,
            image: imageUrl,
            password: hashedPassword,
            speciality,
            degree,
            experience,
            about,
            fees,
            address: JSON.parse(address),
            date: Date.now()
        }

        const newDocter = new doctorModel(doctorData);
        await newDocter.save();

        res.json({ success: true, message: "Doctor Added" })


    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
};


//API for Admin Login

const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body

        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {

            const token = jwt.sign(email + password, process.env.JWT_SECRET)
            res.json({ success: true, token })

        }
        else {
            res.json({ success: false, message: "Invalid User and Password" })
        }

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}



//API to get all doctors list for Admin panel 
const allDoctors = async (req, res) => {
    try {
        const doctors = await doctorModel.find({}).select('-password') //select('-password') is se password response me nhi jaiye ga
        res.json({ success: true, doctors })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}


//API to get appointments list

const appointmentsAdmin = async (req, res) => {
    try {
        const appointments = await appointmentModel.find({})

        res.json({ success: true, appointments })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}


//API for appointment cancellation

const appointmentCancel = async (req, res) => {
    try {

        const { appointmentId } = req.body


        const appointmentData = await appointmentModel.findById(appointmentId)//appointmen Id se user appointment data  nikal rahe hai

        await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })  //koi bhi appointment book karta h to usko cancelled ko false kar ke book karte or jab user appointment cancel button pe booked karta h isko true kar dete h or true hote h jo slot time user bboked kiya tha usko phir se open kar dete h booking ke liye

        //releasing doctor slot when any admin cancel the appointment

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

//API to get dashboard data for admin panel

const adminDashboard = async (req, res) => {
    try {

        const doctors = await doctorModel.find({})
        const users = await userModel.find({})
        const appointments = await appointmentModel.find({})

        const dashData={
            doctors:doctors.length,
            appointments:appointments.length,
            patients:users.length,
            latestAppointments:appointments.reverse().slice(0,5)
        }

        res.json({success:true,dashData})

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

export { addDoctor, loginAdmin, allDoctors, appointmentsAdmin, appointmentCancel, adminDashboard };
