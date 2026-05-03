import React, { useContext, useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Context } from "../main";
import axios from "axios";
import "./Login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState("Admin");
  const [animate, setAnimate] = useState(false);

  const { isAuthenticated, setIsAuthenticated, setAdmin } = useContext(Context);
  const navigateTo = useNavigate();

  useEffect(() => {
    setAnimate(true);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5000/api/v1/user/login",
        { 
          email, 
          password, 
          role 
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      
      toast.success(response.data.message);
      setIsAuthenticated(true);
      setAdmin(response.data.user);
      navigateTo("/");
      setEmail("");
      setPassword("");
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Login failed. Please try again.";
      toast.error(errorMessage);
      console.error("Login error:", error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) {
    return <Navigate to={"/"} />;
  }

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
        </div>
      </div>
      
      <div className={`login-card ${animate ? 'animate-in' : ''}`}>
        <div className="login-header">
          <div className="logo-container">
            <img src="/logo.png" alt="logo" className="logo" />
          </div>
          <h1 className="login-title">Welcome to Zeecare</h1>
          <p className="login-subtitle">Access your dashboard</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="role-selector">
            <label className="role-label">Select Role:</label>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)}
              className="role-select"
            >
              <option value="Admin">Admin</option>
              <option value="Doctor">Doctor</option>
            </select>
          </div>

          <div className="input-group">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="login-input"
            />
            <div className="input-icon">📧</div>
          </div>

          <div className="input-group">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="login-input"
            />
            <div className="input-icon">🔒</div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`login-button ${loading ? 'loading' : ''}`}
          >
            {loading ? (
              <div className="spinner">
                <div className="spinner-inner"></div>
              </div>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="login-footer">
          <p className="demo-credentials">
            <strong>Demo Credentials:</strong><br/>
            Email: admin@hospital.com<br/>
            Password: admin123
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
