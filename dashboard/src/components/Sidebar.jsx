import React, { useContext, useState } from "react";
import { TiHome } from "react-icons/ti";
import { RiLogoutBoxFill } from "react-icons/ri";
import { AiFillMessage } from "react-icons/ai";
import { GiHamburgerMenu } from "react-icons/gi";
import { FaUserDoctor } from "react-icons/fa6";
import { MdAddModerator } from "react-icons/md";
import { IoPersonAddSharp } from "react-icons/io5";
import { BiVideo } from "react-icons/bi";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { Context } from "../main";
import { useNavigate } from "react-router-dom";
import "./Sidebar.css";

const Sidebar = () => {
  const [show, setShow] = useState(false);
  const location = useLocation();
  const { isAuthenticated, setIsAuthenticated, admin } = useContext(Context);

  const handleLogout = async () => {
    await axios
      .get("http://localhost:5000/api/v1/user/admin/logout", {
        withCredentials: true,
      })
      .then((res) => {
        toast.success(res.data.message);
        setIsAuthenticated(false);
      })
      .catch((err) => {
        toast.error(err.response.data.message);
      });
  };

  const navigateTo = useNavigate();

  const gotoHomePage = () => {
    navigateTo("/");
    setShow(false);
  };
  
  const gotoDoctorsPage = () => {
    navigateTo("/doctors");
    setShow(false);
  };
  
  const gotoMessagesPage = () => {
    navigateTo("/messages");
    setShow(false);
  };
  
  const gotoAddNewDoctor = () => {
    navigateTo("/doctor/addnew");
    setShow(false);
  };
  
  const gotoAddNewAdmin = () => {
    navigateTo("/admin/addnew");
    setShow(false);
  };

  const gotoVideoConsult = () => {
    navigateTo("/video-consult");
    setShow(false);
  };

  const isActive = (path) => location.pathname === path;

  if (!isAuthenticated) return null;

  return (
    <>
      <nav className={`sidebar ${show ? 'show' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <img src="/logo.png" alt="Zeecare" />
            <span className="sidebar-title">Zeecare</span>
          </div>
          
          {admin && (
            <div className="sidebar-user">
              <div className="user-avatar">
                {admin.firstName?.charAt(0) || 'A'}
              </div>
              <div className="user-info">
                <h4>{admin.firstName} {admin.lastName}</h4>
                <p>{admin.role}</p>
              </div>
            </div>
          )}
        </div>

        <div className="sidebar-nav">
          <div 
            className={`nav-item ${isActive('/') ? 'active' : ''}`}
            onClick={gotoHomePage}
          >
            <TiHome className="nav-icon" />
            <span>Dashboard</span>
          </div>
          
          <div 
            className={`nav-item ${isActive('/doctors') ? 'active' : ''}`}
            onClick={gotoDoctorsPage}
          >
            <FaUserDoctor className="nav-icon" />
            <span>Doctors</span>
          </div>
          
          <div 
            className={`nav-item ${isActive('/video-consult') ? 'active' : ''}`}
            onClick={gotoVideoConsult}
          >
            <BiVideo className="nav-icon" />
            <span>Video Consult</span>
          </div>
          
          <div 
            className={`nav-item ${isActive('/messages') ? 'active' : ''}`}
            onClick={gotoMessagesPage}
          >
            <AiFillMessage className="nav-icon" />
            <span>Messages</span>
          </div>
          
          <div 
            className={`nav-item ${isActive('/admin/addnew') ? 'active' : ''}`}
            onClick={gotoAddNewAdmin}
          >
            <MdAddModerator className="nav-icon" />
            <span>Add Admin</span>
          </div>
          
          <div 
            className={`nav-item ${isActive('/doctor/addnew') ? 'active' : ''}`}
            onClick={gotoAddNewDoctor}
          >
            <IoPersonAddSharp className="nav-icon" />
            <span>Add Doctor</span>
          </div>
          
          <div className="nav-item logout-item" onClick={handleLogout}>
            <RiLogoutBoxFill className="nav-icon" />
            <span>Logout</span>
          </div>
        </div>
      </nav>
      
      <div className="mobile-toggle">
        <GiHamburgerMenu 
          className="hamburger" 
          onClick={() => setShow(!show)} 
        />
      </div>
    </>
  );
};

export default Sidebar;
