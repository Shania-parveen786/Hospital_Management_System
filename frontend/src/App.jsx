import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import NotificationBell from "./components/NotificationBell";
import ChatWidget from "./components/ChatWidget";
import AIChatWidget from "./components/AIChatWidget";
import TelemedicineAppointment from "./components/TelemedicineAppointment";
import ModernAppointment from "./components/ModernAppointment";

// Pages
import Home from "./Pages/Home";
import About from "./Pages/AboutUs";
import Appointment from "./Pages/Appointment";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import Consult from "./Pages/Consult";

// Socket.IO setup
import "./socket";

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <NotificationBell />
        <ChatWidget />
        <AIChatWidget />
        
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/appointment" element={<Appointment />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/consult" element={<Consult />} />
          <Route path="/telemedicine" element={<TelemedicineAppointment />} />
          <Route path="/modern-appointment" element={<ModernAppointment />} />
        </Routes>
        
        <Footer />
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
        />
      </div>
    </Router>
  );
}

export default App;
