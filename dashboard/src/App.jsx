import React, { useContext, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";
import AddNewDoctor from "./components/AddNewDoctor";
import Messages from "./components/Messages";
import Doctors from "./components/Doctors";
import { Context } from "./main";
import axios from "axios";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Sidebar from "./components/Sidebar";
import AddNewAdmin from "./components/AddNewAdmin";
import NotificationBell from "./components/NotificationBell";
import VideoConsult from "./components/VideoConsult";
import "./App.css";
import { getSocket, registerUserOnSocket } from "./socket";

const App = () => {
  const { isAuthenticated, setIsAuthenticated, admin, setAdmin } =
    useContext(Context);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Only try to fetch admin if we have a token (check if any auth cookie exists)
        const hasToken = document.cookie.includes('adminToken=');
        
        if (!hasToken) {
          setIsAuthenticated(false);
          setAdmin({});
          return;
        }

        const response = await axios.get(
          "http://localhost:5000/api/v1/user/admin/me",
          {
            withCredentials: true,
          }
        );
        setIsAuthenticated(true);
        setAdmin(response.data.user);
        registerUserOnSocket(response.data.user);
      } catch (error) {
        console.log("Authentication error:", error.response?.data?.message || error.message);
        setIsAuthenticated(false);
        setAdmin({});
      }
    };
    fetchUser();
  }, []); // Remove isAuthenticated from dependency to prevent infinite loop

  useEffect(() => {
    // Ensure socket connects early
    getSocket();
  }, []);

  if (!isAuthenticated) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <ToastContainer position="top-center" />
      </Router>
    );
  }

  return (
    <Router>
      <div className="dashboard-container">
        <Sidebar />
        <div className="main-content">
          <div className="content-header">
            <div className="header-left">
              <h1 className="page-title">Dashboard</h1>
              <p className="page-subtitle">Welcome back, {admin?.firstName || 'Admin'}!</p>
            </div>
            <div className="header-right">
              <NotificationBell />
            </div>
          </div>
          
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="/doctor/addnew" element={<AddNewDoctor />} />
            <Route path="/admin/addnew" element={<AddNewAdmin />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/doctors" element={<Doctors />} />
            <Route path="/video-consult" element={<VideoConsult user={admin} />} />
          </Routes>
        </div>
      </div>
      <ToastContainer position="top-center" />
    </Router>
  );
};

export default App;
