import { toast } from "react-toastify";
import { createContext,  useEffect, useState } from "react";
import axios from "axios";

export const AppContext=createContext();

const AppContextProvider=(props)=>{

  const backendUrl=import.meta.env.VITE_BACKEND_URL

  const [doctors,setDoctors]=useState([])
  //const [token,setToken]=useState('')  //jab hum page ko reload kar rahe to hum ape ap log out ho ja rahe h isliye isko sahi kar rahe h
    const [token,setToken]=useState(localStorage.getItem('token')?localStorage.getItem('token'):false) 
    const[userData,setUserData]=useState(false)


    const loadUserProfileData=async()=>{
      try {
        const {data}=await axios.get(backendUrl+'/api/user/get-profile',{headers:{token}})
          console.log("PROFILE RESPONSE ", data)
        if(data.success){
          setUserData(data.userData)
        }
        else{
          toast.error(data.message)
        }
      } catch (error) {
        console.log(error);
        toast.error(error.message)
      }
    }




//this function give the all docter  info who is save in data-base 
  const getDoctorData=async()=>{
    try {
       const {data}=await axios.get(backendUrl+'/api/doctor/list') 
       if(data.success){
        setDoctors(data.doctors)
       }
       else{
        toast.error(data.message)
       }
    } catch (error) {
        console.log(error);
        toast.error(error.message)
        
    }
  }


  useEffect(()=>{
    getDoctorData()
  },[])


  useEffect(()=>{
    if(token){
      loadUserProfileData()
    }
    else{
      setUserData(false) //jab user logout ho jaiye ga to token rahe ga hi ni to user profile data false kar denge taki kuchh logout hone ke bad user ka data nhi dikhe
    }
  },[token])

    const value={
         doctors,getDoctorData,
         token,
         setToken,
         backendUrl,
         userData,
         setUserData,
         loadUserProfileData
    }

    return(
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}

export default AppContextProvider;