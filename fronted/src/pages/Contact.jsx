import { assets } from "../assets/assets"

const Contact=()=>{
    return (
        <div>
           <div className="text-center text-2xl pt-10 text-gray-500">
             <p>CONTACT <span className="text-gray-700 font-semibold">US</span></p>
           </div>
           <div className="my-10 flex flex-col justify-center md:flex-row gap-10 mb-28 text-sm">
             <div>
                <img className="w-full md:max-w-[360px]" src={assets.contact_image} alt="" />
             </div>
             <div className="flex flex-col justify-center items-start gap-6">
                <p className="font-semibold text-lg text-gray-600">Our OFFICE</p>
                <p className=" text-gray-600">Near Fortis Escorts Heart Hospital on <br /> Okhla Road, New Delhi, INDIA. </p>
                <p className=" text-gray-600">Tel:(+91) 6202-12-7335 <br />Email: mdaftabalam@97836@gmail.com</p>
                <p className="font-semibold text-lg text-gray-600" >CAREERS AT PRESCRIPTO</p>
                <p className=" text-gray-600">Learn more about teams and job opening.</p>
                <button className="border border-black px-7 py-3 text-sm hover:bg-black hover:text-white transition-all duration-500 cursor-pointer">Explore Jobs </button>
             </div>
           </div>
        </div>
    )

}


export default Contact