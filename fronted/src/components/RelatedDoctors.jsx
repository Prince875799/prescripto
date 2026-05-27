import { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

const RelatedDoctors = ({ docId, speciality }) => {

    const { doctors } = useContext(AppContext)
    const navigate = useNavigate();

    const [relDoc, setRelDocs] = useState([])

    useEffect(() => {
        if (doctors.length > 0 && speciality) {
            const doctorsData = doctors.filter((doc) => doc.speciality === speciality && doc._id != docId);
            setRelDocs(doctorsData);
        }
    }, [doctors, docId, speciality])
    return (
        <div className="flex flex-col items-center gap-4 my-16 text-gray-900 md:mx-10">
            <h1 className="text-3xl font-medium "> Top Doctors to Book </h1>
            <p className="sm:w-1/3 text-center text-sm ">Simply browse our extensive list of trusted doctors.</p>
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-5 px-3 sm:px-0">
                {
                    relDoc.slice(0, 5).map((items, index) => (
                        <div
                            onClick={() =>{navigate(`/appointment/${items._id}`);scrollTo(0,0)}}
                            key={index}
                            className="border border-blue-200 rounded-xl overflow-hidden cursor-pointer hover:-translate-y-2 transition-all duration-500 w-[225px] bg-white"
                        >
                            <img
                                src={items.image}
                                alt=""
                                className="h-60 w-full object-cover bg-blue-50"
                            />

                            <div className="p-3">
                                <div className="flex items-center gap-2 text-sm text-green-500">
                                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                    <p>Available</p>
                                </div>

                                <p className="text-gray-900 text-lg font-medium mt-1">{items.name}</p>
                                <p className="text-gray-600 text-sm">{items.speciality}</p>
                            </div>
                        </div>

                    ))
                }
            </div>
            <button onClick={() => { navigate('/doctors'); scrollTo(0, 0) }} className="bg-blue-100 text-gray-800 px-12 rounded-full mt-10 ">more</button>
        </div>
    )
}
export default RelatedDoctors;