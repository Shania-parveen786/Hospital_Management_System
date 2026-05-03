import axios from "axios";
import React, { useContext, useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Context } from "../main";
import { Link, useNavigate, Navigate } from "react-router-dom";
import "./Auth.css";

const Login = () => {
  const { isAuthenticated, setIsAuthenticated, setUser } = useContext(Context);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);

  const navigateTo = useNavigate();

  useEffect(() => {
    setVisible(true);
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
          role: "Patient" 
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      
      toast.success(response.data.message);
      setIsAuthenticated(true);
      setUser(response.data.user);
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
    <>
      <section className={`auth-page ${visible ? 'visible' : ''}`}>
        <div className="auth-bg">
          <div className="orbit orbit-1" />
          <div className="orbit orbit-2" />
          <div className="grid-overlay" />
        </div>

        <div className="auth-container">
          <div className="auth-intro slide-in-left">
            <h1 className="headline">Welcome Back</h1>
            <p className="subtitle">Access your health records and appointments securely.</p>
            <ul className="auth-highlights">
              <li>Encrypted sessions and secure login</li>
              <li>One-click tele-consultation access</li>
              <li>Smart appointment reminders</li>
            </ul>
          </div>

          <div className="auth-card slide-in-right">
            <h2>Sign In</h2>
            <p className="muted">Please login to continue</p>
            <form onSubmit={handleLogin} className="auth-form">
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="form-options">
                <label className="remember">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>
                <a className="forgot-link" href="#">Forgot password?</a>
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>
            <div className="auth-footer">
              <span>Not registered?</span>
              <Link to={"/register"}>Create an account</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Login;
