import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import { use } from "react";
import RelatedDoctors from "../components/RelatedDoctors";
import { toast } from "react-toastify";
import axios from "axios";

const Appointment = () => {
    const { docId } = useParams();
    const { doctors, getDoctorData, token, backendUrl, } = useContext(AppContext);
    const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

    const [docInfo, setDocInfo] = useState(null)
    const [docSlots, setDocSlots] = useState([])
    const [slotIndex, setSlotIndex] = useState(0)
    const [slotTime, setSlotTime] = useState("")

    const navigate = useNavigate()

    //this function give me one pariticular doctor info in the all of doctor through docId when user click on any particular doctor for booking appointment
    const fetchDocInfo = async () => {
        const docInfo = doctors.find(doc => doc._id === docId);
        setDocInfo(docInfo);
        console.log('docInfo', docInfo);

    }


    const getAvailableSlot = async () => {
          if (!docInfo || !docInfo.slots_booked) return;
        setDocSlots([])

        //getting current date
        const today = new Date()

        for (let i = 0; i < 7; i++) {
            //getting date with index 
            let currentDate = new Date(today);
            currentDate.setDate(today.getDate() + i);

            //setting end time of the date with index
            let endTime = new Date();
            endTime.setDate(today.getDate() + i)
            endTime.setHours(21, 0, 0, 0)

            //setteing hours 
            if (today.getDate() === currentDate.getDate()) {
                currentDate.setHours(currentDate.getHours() > 10 ? currentDate.getHours() + 1 : 10)
                currentDate.setMinutes(currentDate.getMinutes() > 30 ? 30 : 0)
            }
            else {
                currentDate.setHours(10)
                currentDate.setMinutes(0)
            }

            let timeSlots = [];

            while (currentDate < endTime) {
                let formattedTime = currentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) //it hide the second in time

                //this is for the hide the slot if any one booked the slot of any particular time
                let day = currentDate.getDate()
                let month = currentDate.getMonth() + 1
                let year = currentDate.getFullYear()

                const slotDate = day + "_" + month + "_" + year
                const slotTime = formattedTime

                const isSlotAvailable = docInfo.slots_booked[slotDate] && docInfo.slots_booked[slotDate].includes(slotTime) ? false : true

                if (isSlotAvailable) {
                    //add slot to array
                    timeSlots.push({
                        datetime: new Date(currentDate),
                        time: formattedTime
                    })
                }


                //Increment current time by 30 minutes
                currentDate.setMinutes(currentDate.getMinutes() + 30)
            }
            setDocSlots(prev => ([...prev, timeSlots]))
        }
    }

    //when we click on the bookappoitnment button then this function will call
    const bookAppointment = async () => { //this function need to understand again

        if (!token) { //checking user is login or not
            toast.warn('Login to book appointment')
            return navigate('/login') //login nhi h to login page pe le jao
        }

        try {
            const date = docSlots[slotIndex][0].datetime//they return {datetime: Tue Jan 27 2026 20:00:12 GMT+0530 (India Standard Time)

            let day = date.getDate() //they return day like 27 tarika ,28 tarika , and  29 tarika
            let month = date.getMonth() + 1 //ex- january=0+1=1 and feb=1+1=2
            let year = date.getFullYear()

            const slotDate = day + "_" + month + "_" + year  //retun in this formate ex-1_2_2026

            const { data } = await axios.post(backendUrl + '/api/user/book-appointment', { docId, slotDate, slotTime }, { headers: { token } })

            if (data.success) {
                toast.success(data.message)
                getDoctorData()//all doctor info data is call because modify we book the appointment so these doctoer data is modify so we need to current modify version for all doc info
                navigate('/myappointment')
            }
            else {
                toast.error(data.message)
            }


        } catch (error) {
            console.log(error);
            toast.error(error.message)

        }
    }


    useEffect(() => {
        fetchDocInfo();
    }, [doctors, docId])


    useEffect(() => {
        getAvailableSlot()
    }, [docInfo])


    useEffect(() => {
        console.log(docSlots);
    }, [docSlots])


    return docInfo && (
        <div>
            {/*---------- Doctor Details -----------*/}
            <div className="flex flex-col sm:flex-row gap-4">
                <div>
                    < img className="bg-purple-300 w-full sm:max-w-72 rounded-lg" src={docInfo.image} alt="" />
                </div>


                <div className="flex-1 border border-gray-400 rounded-lg p-8 py-7 bg-white mx-2 sm:mx-0 mt-[-80px] sm:mt-0">
                    {/*----------- Doc Info : name, degree, experience ------------ */}
                    <p className="flex items-center gap-2 text-2xl font-medium text-gray-900">
                        {docInfo.name}
                        < img className="w-5" src={assets.verified_icon} alt="" />
                    </p>
                    <div className="flex items-center gap-2 text-sm mt-1 text-gray-600">
                        <p>{docInfo.degree}-{docInfo.speciality}</p>
                        <button className="py-0.5 px-2 border text-xs rounded-full ">{docInfo.experience}</button>
                    </div>
                    {/*-----------Doctor About ---------- */}
                    <div >
                        <p className="flex items-center gap-1 text-sm  font-medium text-gray-900 mt-3">
                            About <img src={assets.info_icon} alt="" />
                        </p>
                        <p className="text-sm text-gray-500 max-w-[700px] mt-1 ">{docInfo.about}</p>
                    </div>
                    <p className="text-gray-500 font-medium mt-6">Appointment fee: <span className="text-gray-600">&#8377;{docInfo.fees}</span></p>
                </div>
            </div>

            {/*--------- booking slots------- */}
            <div className="sm:ml-72 sm:pl-4 mt-4 font-medium text-gray-700">
                <p>Booking slots</p>
                <div className="flex gap-3 items-center w-full overflow-x-scroll mt-4 ">
                    {
                        docSlots.length > 0 && docSlots.map((item, index) => (
                            <div onClick={() => setSlotIndex(index)} className={`text-center py-6 min-w-16  rounded-full cursor-pointer ${slotIndex === index ? 'bg-blue-600 text-white' : 'border border-gray-200'}`} key={index}>
                                <p>{item[0] && daysOfWeek[item[0].datetime.getDay()]}</p>
                                <p>{item[0] && item[0].datetime.getDate()}</p>
                            </div>
                        )

                        )
                    }
                </div>
                <div className="flex items-center gap-2 w-full overflow-x-scroll mt-4 ">
                    {docSlots.length && docSlots[slotIndex].map((item, index) => (
                        <p onClick={() => setSlotTime(item.time)} className={`text-sm font-light shrink-0 px-5 py-2 rounded-full cursor-pointer ${item.time === slotTime ? 'bg-blue-500 text-white' : 'text-gray-400 border border-gray-300'}`} key={index}>
                            {item.time}
                        </p>
                    ))}
                </div>
                <button onClick={bookAppointment} className="bg-blue-500 text-white text-l font-medium px-14 py-3 rounded-full  my-6">Book an Appointment</button>
            </div>

            {/*-- Listing Related Doctors --*/}
            <RelatedDoctors docId={docId} speciality={docInfo.speciality}></RelatedDoctors>
        </div>
    )
}

export default Appointment;