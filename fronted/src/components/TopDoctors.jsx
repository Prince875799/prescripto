
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext';

const TopDoctors = () => {
    const navigate = useNavigate();
    const { doctors } = useContext(AppContext);

    return (
        <div className="flex flex-col items-center gap-4 my-16 text-gray-900 md:mx-10">
            <h1 className="text-3xl font-medium "> Top Doctors to Book </h1>
            <p className="sm:w-1/3 text-center text-sm ">Simply browse our extensive list of trusted doctors.</p>
            <div className="w-full grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4 pt-5 gap-y-6 px-3 sm:px-0">
                {
                    doctors.slice(0, 10).map((items, index) => (

                        <div onClick={() => navigate(`/appointment/${items._id}`)} className="border border-blue-200 rounded-xl overflow-hidden cursor-pointer hover:-translate-y-2.5 transition-all duration-500 " key={index}>
                            <img className="bg-blue-50" src={items.image} alt="" />


                            <div className={`flex items-center gap-2 text-sm text-center ${items.available ? 'text-green-500' : 'text-gray-500'}`}>

                                <p className={`w-2 h-2 ${items.available ? 'bg-green-500' : 'bg-gray-500'} rounded-full`}></p>
                                <p>{items.available ? "Available" : "Not Available"}</p>

                            </div>
                            <p className="text-gray-900 text-lg font-medium">{items.name}</p>
                            <p className="text-gray-600 text-sm">{items.speciality}</p>
                        </div>
                    ))
                }
            </div>
            <button onClick={() => { navigate('/doctors'); scrollTo(0, 0) }} className="bg-blue-100 text-gray-800 px-12 rounded-full mt-10 ">more</button>
        </div>
    )
}

export default TopDoctors;