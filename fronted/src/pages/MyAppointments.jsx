import { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";


const MyAppointments = () => {
    const { backendUrl, token, getDoctorData } = useContext(AppContext)

    const [appointment, setAppointment] = useState([])
    const months = [" ", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]//"" empty string isliye add kiye h kayo ki array 0 index se start hota h or 0 mahiana aayega nhi to phir bhi mera month ek mahina age ja raha tha isliye january ko 1 se satrt kiye the

  

    const slotDateFormate = (slotDate) => {
        const dateArray = slotDate.split('_')//split method aise "10_12_2025" se ["10", "12", "2025"] is trah array return karega matlb jaha bi _ h waha se hata do or string bana do
        return dateArray[0] + " " + months[Number(dateArray[1])] + " " + dateArray[2]
    }

     const navigate=useNavigate()

    const getUserAppointment = async () => {
        try {

            const { data } = await axios.get(backendUrl + '/api/user/appointments', { headers: { token } })

            if (data.success) {
                setAppointment(data.appointments.reverse()) //new appointment is on top  or object ko array ke under store kar rahe h
                console.log(data.appointments);

            }

        } catch (error) {
            console.log(error);
            toast.error(error.message)
        }
    }


    const cancelAppointment = async (appointmentId) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/user/cancel-appointment', { appointmentId }, { headers: { token } })
            if (data.success) {
                toast.success(data.message)
                getUserAppointment()
                getDoctorData() //jab appointment cancel akrte h wo cancel to ho jata h lekin wo jo slot cancel hua h wo reload karne ke bad wapas aata h phir se boking ke liye isliye is function ko call kiye h
            }
            else {
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error);
            toast.error(error.message)
        }
    }

    const initPay = (order) => {
        const options = {
            key: import.meta.env.VITE_RAZORPAY_KEY_ID,
            amount: order.amount,
            currency: order.currency,
            name: 'Appointment Payment',
            description: 'Appointment Payment',
            order_id: order.id,
            receipt: order.receipt,
            handler: async (response) => {
             try {
                const {data}=await axios.post(backendUrl+'/api/user/verifyRazorpay',response,{headers:{token}})
                console.log(data);
                
                if(data.success){
                  getUserAppointment()
                  navigate('/myappointment')
                }
            } catch (error) {
                console.log(error)
                toast.error(error.message)
             } 
            }
        }

        const rzp=new window.Razorpay(options)
        rzp.open()
    }

    const appointmentRazorPay = async (appointmentId) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/user/payment-razorpay', { appointmentId }, { headers: { token } })
            if (data.success) {
                initPay(data.order)

            }
        } catch (error) {

        }
    }

    useEffect(() => {
        if (token) {
            getUserAppointment()
        }
    }, [token])


    return (

        <div>
            <p className="pb-3 mt-12 font-medium text-zinc-700 border-b">My Appointments</p>
            <div>
                {
                    appointment.slice(0, 5).map((item, index) => (
                        <div className="grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-2 border-b " key={index}>
                            <div>
                                < img className="w-32 bg-indigo-50" src={item.docData.image} alt="" />
                            </div>
                            <div className="flex-1 text-sm text-zinc-600 ">
                                <p className="text-neutral-800 font-semibold">{item.docData.name}</p>
                                <p>{item.docData.speciality}</p>
                                <p className="text-zinc-700 font-medium mt-1">Address:</p>
                                <p className="tetx-xs">{item.docData.address.line1}</p>
                                <p className="tetx-xs">{item.docData.address.line2}</p>
                                <p className="text-xs mt-1"><span className="text-sm text-neutral-700 font-medium">Date & Time:</span> {slotDateFormate(item.slotDate)} | {item.slotTime}</p>
                            </div>
                            <div></div>
                            <div className="flex flex-col gap-2 justify-end">
                                {!item.cancelled && item.payment && !item.isCompleted && <button className="sm:min-w-48 py-2 border rounded text-stone-600 bg-indigo-50 ">Paid</button>}
                                {!item.cancelled && !item.payment && !item.isCompleted && <button onClick={() => appointmentRazorPay(item._id)} className="text-sm text-gray-500 text-center sm:min-w-48 py-2 border rounded hover hover:bg-blue-600 hover:text-white transition-all duration-500">Pay Online</button>}
                                {!item.cancelled && !item.isCompleted && <button onClick={() => cancelAppointment(item._id)} className="text-sm text-gray-500 sm:min-w-48 py-2 border rounded hover hover:bg-red-600 hover:text-white">Cancel appointment</button>}
                                {item.cancelled && !item.isCompleted && <button className="sm:min-w-48 py-2 border border-red-500 rounded text-red-500">Appointment cancelled</button>}
                                {item.isCompleted && <button className="sm:min-w-48 py-2 border border-green-500 rounded text-green-500">Completed</button>}
                            </div>
                        </div>
                    ))
                }
            </div>
        </div>
    )
}

export default MyAppointments;