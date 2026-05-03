import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className={`navbar ${isScrolled ? "scrolled" : ""}`}>
      <div className="nav-container">
        <Link to="/" className="nav-logo" onClick={closeMobileMenu}>
          <img src="/logo.png" alt="Zeecare" />
          <span>Zeecare</span>
        </Link>

        <div className={`nav-menu ${isMobileMenuOpen ? "active" : ""}`}>
          <Link 
            to="/" 
            className={`nav-link ${isActive("/") ? "active" : ""}`}
            onClick={closeMobileMenu}
          >
            Home
          </Link>
          <Link 
            to="/about" 
            className={`nav-link ${isActive("/about") ? "active" : ""}`}
            onClick={closeMobileMenu}
          >
            About
          </Link>
          <Link 
            to="/appointment" 
            className={`nav-link ${isActive("/appointment") ? "active" : ""}`}
            onClick={closeMobileMenu}
          >
            Appointments
          </Link>
          <Link 
            to="/telemedicine" 
            className={`nav-link ${isActive("/telemedicine") ? "active" : ""}`}
            onClick={closeMobileMenu}
          >
            Telemedicine
          </Link>
          <Link 
            to="/modern-appointment" 
            className={`nav-link ${isActive("/modern-appointment") ? "active" : ""}`}
            onClick={closeMobileMenu}
          >
            Book Now
          </Link>
          <Link 
            to="/login" 
            className={`nav-link ${isActive("/login") ? "active" : ""}`}
            onClick={closeMobileMenu}
          >
            Login
          </Link>
          <Link 
            to="/register" 
            className={`nav-link ${isActive("/register") ? "active" : ""}`}
            onClick={closeMobileMenu}
          >
            Register
          </Link>
        </div>

        <div className="nav-toggle" onClick={toggleMobileMenu}>
          <span className={`bar ${isMobileMenuOpen ? "active" : ""}`}></span>
          <span className={`bar ${isMobileMenuOpen ? "active" : ""}`}></span>
          <span className={`bar ${isMobileMenuOpen ? "active" : ""}`}></span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
