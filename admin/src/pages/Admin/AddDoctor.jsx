import { useContext, useState } from "react";
import { assets } from "../../assets/assets";
import { AdminContext } from "../../context/AdminContex";
import { toast } from "react-toastify";
import axios from "axios";

const AddDoctor = () => {

    const [docImg, setDocImg] = useState(false)
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [experience, setExperience] = useState('1 years')
    const [fees, setFees] = useState('')
    const [about, setAbout] = useState('')
    const [speciality, setSpeciality] = useState('General Physician')
    const [degree, setDegree] = useState('')
    const [address1, setAddress1] = useState('')
    const [address2, setAddress2] = useState('')

    const { aToken, backendUrl } = useContext(AdminContext)

    const onSubmitHandler = async (event) => {
        event.preventDefault()

        try {
            if (!docImg) {
                return toast.error('Image Not Selected')
            }

            const formData = new FormData() //file data binary form me hota jo ki json nhi samjh pata isliye file data ko bhejne ke liye hum formData() constuctor use karte h

            formData.append('image', docImg)
            formData.append('name', name)
            formData.append('email', email)
            formData.append('password', password)
            formData.append('experience', experience)
            formData.append('fees', Number(fees)) //fees is in string we convert it into number 
            formData.append('about', about)
            formData.append('speciality', speciality)
            formData.append('degree', degree) 
            formData.append('address', JSON.stringify({ line1: address1, line2: address2 })) //address always take some number thing like pincode that's why a changed it into string through stringyphy method 

            //console log form data
            formData.forEach((value, key) => {
                console.log(`${key}:${value}`);
            })

            const { data } = await axios.post(backendUrl + '/api/admin/add-doctor', formData, { headers: { aToken } }) //haeder ke under hum aToken provide kiye h jab server call hoga sabhi lower case me chala jaiye to hum server ke under aToken lowercase me hi likha h isliye dikat nhi hoga
            
                 
            if (data.success) {
                toast.success(data.message)
                setDocImg(false),
                setName(''),
                setEmail(''),
                setPassword(''),
                setAddress1('')
                setAddress2(''),
                setDegree(''),
                setAbout(''),
                setFees('')
            }
            else {
                toast.error(data.message)
            }

        } catch (error) {
           toast.error(error.message)
           console.log(error);  
        }

    }

    return (
        <form onSubmit={onSubmitHandler} className="m-3 w-full" >
            <p className="mb-3 text-2xl  font-bold">Add Doctor</p>

            <div className="bg-white px-8 py-8 border rounded w-full max-w-4xl max-h-[80vh] overflow-y-scroll">
                <div className="flex items-center gap-4 mb-8 text-gray-500">
                    <label htmlFor="doc-img">
                        <img className="w-16 bg-gray-100 rounded-full cursor-pointer" src={docImg ? URL.createObjectURL(docImg) : assets.upload_area} alt="" />
                    </label>
                    <input onChange={(e) => setDocImg(e.target.files[0])} type="file" id="doc-img" hidden />
                    <p>Upload doctor <br />picture</p>
                </div>

                <div className="flex flex-col lg:flex-row items-start gap-10 text-gray-600">

                    <div className="w-full lg:flex-1 flex flex-col gap-4" >

                        <div className="flex-1 flex flex-col gap-1 ">
                            <p>Doctor name</p>
                            <input onChange={(e) => setName(e.target.value)} value={name} className="border rounded px-3 py-2" type="text" placeholder="Name" required />
                        </div>

                        <div className="flex-1 flex flex-col gap-1 " >
                            <p>Doctor Email</p>
                            <input onChange={(e) => setEmail(e.target.value)} value={email} className="border rounded px-3 py-2" type="email" placeholder="Email" required />
                        </div>

                        <div className="flex-1 flex flex-col gap-1 ">
                            <p>Doctor Password</p>
                            <input onChange={(e) => setPassword(e.target.value)} value={password} className="border rounded px-3 py-2" type="password" placeholder="Password" required />
                        </div>

                        <div className="flex-1 flex flex-col gap-1 ">
                            <p>Doctor Experience</p>
                            <select onChange={(e) => setExperience(e.target.value)} value={experience} className="border rounded px-3 py-2" name="" id="">
                                <option value="1 years">1 years</option>
                                <option value="2 years">2 years</option>
                                <option value="3 years">3 years</option>
                                <option value="4 years">4 years</option>
                                <option value="5 years">5 years</option>
                                <option value="6 years">6 years</option>
                                <option value="7 years">7 years</option>
                                <option value="8 years">8 years</option>
                                <option value="9 years">9 years</option>
                                <option value="10 years">10 years</option>
                            </select>
                        </div>

                        <div className="flex-1 flex flex-col gap-1 ">
                            <p>Fees</p>
                            <input onChange={(e) => setFees(e.target.value)} value={fees} className="border rounded px-3 py-2" type="number" placeholder="Fees" required />
                        </div>

                    </div>

                    <div className="w-full lg:flex-1 flex flex-col gap-4">

                        <div className="flex-1 flex flex-col gap-1 ">
                            <p>Speciality</p>
                            <select onChange={(e) => setSpeciality(e.target.value)} value={speciality} className="border rounded px-3 py-2" name="" id="">
                                <option value="General Physician">General Physician</option>
                                <option value="Gynecologist">Gynecologist</option>
                                <option value="Dermatologist">Dermatologist</option>
                                <option value="Pediatricians">Pediatricians</option>
                                <option value="Neurologist">Neurologist</option>
                                <option value="Gastroenterologist">Gastroenterologist</option>
                            </select>
                        </div>

                        <div className="flex-1 flex flex-col gap-1 ">
                            <p>Education</p>
                            <input onChange={(e) => setDegree(e.target.value)} value={degree} className="border rounded px-3 py-2" type="text" placeholder="Education" required />
                        </div>

                        <div className="flex-1 flex flex-col gap-1 ">
                            <p>Address</p>
                            <input onChange={(e) => setAddress1(e.target.value)} value={address1} className="border rounded px-3 py-2" type="text" placeholder="Address 1" required />
                            <input onChange={(e) => setAddress2(e.target.value)} value={address2} className="border rounded px-3 py-2" type="text" placeholder="Address 2" required />
                        </div>

                    </div>
                </div>

                <div >
                    <p className="mt-4 mb-2">About Doctor</p>
                    <textarea onChange={(e) => setAbout(e.target.value)} value={about} className="w-full px-4 pt-2 border rounded" placeholder="write about doctor" rows={5} required />
                </div>

                <button type="submit" className="bg-blue-500 px-10 py-3 mt-4 text-white rounded-full">Add doctors</button>

            </div>
        </form>
    )
}

export default AddDoctor;