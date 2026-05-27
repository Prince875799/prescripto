import { createContext } from "react";


export const AppContext = createContext()

const AppContextProvider = (props) => {

    const calculateAge = (dob) => {
        const today = new Date()
        const birthDate = new Date(dob)

        let age = today.getFullYear() - birthDate.getFullYear()
        return age
    }


    const months = [" ", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]//"" empty string isliye add kiye h kayo ki array 0 index se start hota h or 0 mahiana aayega nhi to phir bhi mera month ek mahina age ja raha tha isliye january ko 1 se satrt kiye the

    const slotDateFormate = (slotDate) => {
        const dateArray = slotDate.split('_')//split method aise "10_12_2025" se ["10", "12", "2025"] is trah array return karega matlb jaha bi _ h waha se hata do or string bana do
        return dateArray[0] + " " + months[Number(dateArray[1])] + " " + dateArray[2]
    }


    const value = {
        calculateAge,slotDateFormate
    }
    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}

export default AppContextProvider