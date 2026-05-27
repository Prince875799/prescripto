import React, { useContext } from "react";
import Login from "./pages/Login.jsx";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AdminContext } from "./context/AdminContex";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import { Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Admin/Dashboard";
import AllApointments from "./pages/Admin/AllApointments";
import AddDoctor from "./pages/Admin/AddDoctor";
import DoctorsList from "./pages/Admin/DoctorsList";
import { DoctorContext } from "./context/DoctorContext.jsx";
import DoctorDashBoard from "./pages/Doctor/DoctorDashBoard.jsx";
import DoctorAppointments from "./pages/Doctor/DoctorAppointments.jsx";
import DoctorProfile from "./pages/Doctor/DoctorProfile.jsx";

const App = () => {

  const { aToken } = useContext(AdminContext)
  const { dToken } = useContext(DoctorContext)

  return aToken || dToken ? (
    <div>
      <ToastContainer />
      <Navbar></Navbar>
      <div className="flex items-start">
        <Sidebar></Sidebar>
        <Routes>
          {/* Admin Routes*/}
          <Route path="/" element={<></>} ></Route>
          <Route path="/admin-dashboard" element={<Dashboard></Dashboard>} ></Route>
          <Route path="/all-appointments" element={<AllApointments></AllApointments>} ></Route>
          <Route path="/add-doctor" element={<AddDoctor></AddDoctor>} ></Route>
          <Route path="/doctor-list" element={<DoctorsList></DoctorsList>} ></Route>

          {/* Doctor Routes */}
          <Route path="/doctor-dashboard" element={<DoctorDashBoard></DoctorDashBoard>}></Route>
          <Route path="/doctor-appointments" element={<DoctorAppointments></DoctorAppointments>}></Route>
          <Route path="/doctor-profile" element={<DoctorProfile></DoctorProfile>}></Route>
        </Routes>
      </div>
    </div>
  ) : (
    <>
      <Login></Login>
      <ToastContainer></ToastContainer>
    </>
  )
};

export default App;
