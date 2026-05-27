import { useContext, useState } from "react"
import { assets } from "../assets/assets"
import { AdminContext } from "../context/AdminContex"

import axios from "axios"
import { toast } from "react-toastify"
import { DoctorContext } from "../context/DoctorContext"

const Login = () => {

    const [state, setState] = useState('Admin')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')


    const { setAToken, backendUrl } = useContext(AdminContext)
    const { setDToken } = useContext(DoctorContext)

    const onSubmitHandler = async (event) => {
        event.preventDefault() //jab form submit karenge to page ko reload nhi hone de ga
        try {
            if (state === 'Admin') {
                const { data } = await axios.post(backendUrl + '/api/admin/login', { email, password })
                if (data.success) {
                    localStorage.setItem('aToken', data.token)
                    setAToken(data.token)
                }
                else {
                    toast.error(data.message)
                }

            }
            else {//ye doctor login ke liye h jab state doctor rahe ga to ye else statment cahle ga
                const {data} = await axios.post(backendUrl + "/api/doctor/login", { email, password })
                if (data.success) {
                    localStorage.setItem('dToken', data.token)
                    setDToken(data.token)
                    console.log("Doctor Token:", data.token)
                }
                else {
                    toast.error(data.message)
                }
            }


        } catch (error) {

        }

    }

    return (
        <form onSubmit={onSubmitHandler} className="min-h-screen flex items-center justify-center">
            <div className="flex flex-col gap-3 items-start p-8 min-w-85 sm:min-w-96 border border-white rounded-xl text-sm shadow-2xl">
                <p className="text-2xl font-semibold m-auto"><span className="text-blue-400">{state}</span> Login</p>

                <div className="w-full">
                    <p>Email</p>
                    <input onChange={(e) => setEmail(e.target.value)} value={email} className="border border-gray-400 rounded w-full p-2 mt-1" type="email" required />
                </div>

                <div className="w-full">
                    <p>Password</p>
                    <input onChange={(e) => setPassword(e.target.value)} value={password} className="border border-gray-400 rounded w-full p-2 mt-1" type="password" required />
                </div>

                <button className="bg-blue-500 text-white w-full py-2 rounded-md text-base">Login</button>
                {
                    state === "Admin"
                        ? <p>Doctor Login? <span onClick={() => setState("Doctor")} className="text-blue-600 underline cursor-pointer">Click here</span></p>
                        : <p>Admin Login? <span onClick={() => setState("Admin")} className="text-blue-600 underline cursor-pointer">Click here</span></p>

                }
            </div>
        </form>
    )
}

export default Login
