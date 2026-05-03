import React, { useState, useEffect, useRef } from "react";
import "./ModernAppointment.css";
import VideoConference from "./VideoConference";

const ModernAppointment = () => {
  const [activeTab, setActiveTab] = useState("appointment");
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    symptoms: "",
    preferredDate: "",
    preferredTime: "",
    doctorType: "",
    videoConsultation: false
  });
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showVideoConference, setShowVideoConference] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleNextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      if (formData.videoConsultation) {
        setShowVideoConference(true);
      } else {
        setShowVideoModal(true);
      }
    }, 2000);
  };

  const startVideoCall = () => {
    if (videoRef.current) {
      // Simulate video call start
      videoRef.current.play();
    }
  };

  const appointmentSteps = [
    { id: 1, title: "Personal Info", icon: "👤" },
    { id: 2, title: "Symptoms", icon: "🏥" },
    { id: 3, title: "Schedule", icon: "📅" },
    { id: 4, title: "Confirm", icon: "✅" }
  ];

  const doctorTypes = [
    "Cardiologist", "Dermatologist", "Neurologist", "Orthopedist",
    "Pediatrician", "Psychiatrist", "Surgeon", "General Physician"
  ];

  const timeSlots = [
    "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
    "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"
  ];

  return (
    <div className={`modern-appointment ${isVisible ? 'visible' : ''}`}>
      {/* Hero Section */}
      <div className="appointment-hero">
        <div className="hero-content">
          <h1 className="hero-title slide-in-left">
            Book Your <span className="gradient-text">Appointment</span>
          </h1>
          <p className="hero-subtitle fade-in-up">
            Experience world-class healthcare with our AI-powered appointment system
          </p>
          <div className="hero-stats">
            <div className="stat-item scale-in">
              <span className="stat-number">500+</span>
              <span className="stat-label">Doctors</span>
            </div>
            <div className="stat-item scale-in">
              <span className="stat-number">10k+</span>
              <span className="stat-label">Patients</span>
            </div>
            <div className="stat-item scale-in">
              <span className="stat-number">24/7</span>
              <span className="stat-label">Support</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="floating-cards">
            <div className="card card-1"></div>
            <div className="card card-2"></div>
            <div className="card card-3"></div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="appointment-tabs">
        <button 
          className={`tab ${activeTab === 'appointment' ? 'active' : ''}`}
          onClick={() => setActiveTab('appointment')}
        >
          <span className="tab-icon">📋</span>
          Book Appointment
        </button>
        <button 
          className={`tab ${activeTab === 'video' ? 'active' : ''}`}
          onClick={() => setActiveTab('video')}
        >
          <span className="tab-icon">📹</span>
          Video Consultation
        </button>
        <button 
          className={`tab ${activeTab === 'login' ? 'active' : ''}`}
          onClick={() => setActiveTab('login')}
        >
          <span className="tab-icon">🔐</span>
          Login
        </button>
        <button 
          className={`tab ${activeTab === 'register' ? 'active' : ''}`}
          onClick={() => setActiveTab('register')}
        >
          <span className="tab-icon">📝</span>
          Register
        </button>
      </div>

      {/* Content Sections */}
      <div className="appointment-content">
        {/* Appointment Booking Section */}
        {activeTab === 'appointment' && (
          <div className="appointment-section fade-in">
            <div className="step-indicator">
              {appointmentSteps.map((step, index) => (
                <div key={step.id} className={`step ${currentStep >= step.id ? 'active' : ''}`}>
                  <div className="step-icon">{step.icon}</div>
                  <span className="step-title">{step.title}</span>
                  {index < appointmentSteps.length - 1 && <div className="step-connector"></div>}
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="appointment-form">
              {/* Step 1: Personal Info */}
              {currentStep === 1 && (
                <div className="form-step slide-in-right">
                  <h3>Personal Information</h3>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Full Name</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Enter your email"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="Enter your phone number"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Symptoms */}
              {currentStep === 2 && (
                <div className="form-step slide-in-right">
                  <h3>Describe Your Symptoms</h3>
                  <div className="form-group">
                    <label>What symptoms are you experiencing?</label>
                    <textarea
                      name="symptoms"
                      value={formData.symptoms}
                      onChange={handleInputChange}
                      placeholder="Please describe your symptoms in detail..."
                      rows="4"
                      required
                    ></textarea>
                  </div>
                  <div className="symptoms-tags">
                    <span className="tag">Fever</span>
                    <span className="tag">Headache</span>
                    <span className="tag">Pain</span>
                    <span className="tag">Fatigue</span>
                    <span className="tag">Nausea</span>
                  </div>
                </div>
              )}

              {/* Step 3: Schedule */}
              {currentStep === 3 && (
                <div className="form-step slide-in-right">
                  <h3>Schedule Your Appointment</h3>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Doctor Type</label>
                      <select
                        name="doctorType"
                        value={formData.doctorType}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select doctor type</option>
                        {doctorTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Preferred Date</label>
                      <input
                        type="date"
                        name="preferredDate"
                        value={formData.preferredDate}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Preferred Time</label>
                      <select
                        name="preferredTime"
                        value={formData.preferredTime}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select time</option>
                        {timeSlots.map(time => (
                          <option key={time} value={time}>{time}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="form-group checkbox-group">
                    <label>
                      <input
                        type="checkbox"
                        name="videoConsultation"
                        checked={formData.videoConsultation}
                        onChange={handleInputChange}
                      />
                      <span>Enable video consultation</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Step 4: Confirmation */}
              {currentStep === 4 && (
                <div className="form-step slide-in-right">
                  <h3>Confirm Your Appointment</h3>
                  <div className="confirmation-card">
                    <div className="confirmation-item">
                      <span className="label">Name:</span>
                      <span className="value">{formData.name}</span>
                    </div>
                    <div className="confirmation-item">
                      <span className="label">Email:</span>
                      <span className="value">{formData.email}</span>
                    </div>
                    <div className="confirmation-item">
                      <span className="label">Phone:</span>
                      <span className="value">{formData.phone}</span>
                    </div>
                    <div className="confirmation-item">
                      <span className="label">Doctor Type:</span>
                      <span className="value">{formData.doctorType}</span>
                    </div>
                    <div className="confirmation-item">
                      <span className="label">Date:</span>
                      <span className="value">{formData.preferredDate}</span>
                    </div>
                    <div className="confirmation-item">
                      <span className="label">Time:</span>
                      <span className="value">{formData.preferredTime}</span>
                    </div>
                    <div className="confirmation-item">
                      <span className="label">Video Consultation:</span>
                      <span className="value">{formData.videoConsultation ? 'Yes' : 'No'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="form-navigation">
                {currentStep > 1 && (
                  <button type="button" onClick={handlePrevStep} className="btn-secondary">
                    ← Previous
                  </button>
                )}
                {currentStep < 4 ? (
                  <button type="button" onClick={handleNextStep} className="btn-primary">
                    Next →
                  </button>
                ) : (
                  <button type="submit" className="btn-primary" disabled={isLoading}>
                    {isLoading ? 'Booking...' : 'Confirm Appointment'}
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Video Consultation Section */}
        {activeTab === 'video' && (
          <div className="video-section fade-in">
            <div className="video-hero">
              <h2>Video Consultation</h2>
              <p>Connect with doctors from anywhere in the world</p>
            </div>
            <div className="video-features">
              <div className="feature-card scale-in">
                <div className="feature-icon">🔒</div>
                <h3>Secure & Private</h3>
                <p>End-to-end encrypted video calls</p>
              </div>
              <div className="feature-card scale-in">
                <div className="feature-icon">📱</div>
                <h3>Any Device</h3>
                <p>Works on mobile, tablet, and desktop</p>
              </div>
              <div className="feature-card scale-in">
                <div className="feature-icon">🌍</div>
                <h3>Global Access</h3>
                <p>Connect with specialists worldwide</p>
              </div>
            </div>
            <div className="video-demo">
              <div className="demo-screen">
                <div className="screen-header">
                  <span className="status-dot"></span>
                  <span className="status-text">Live Consultation</span>
                </div>
                <div className="screen-content">
                  <div className="doctor-video">
                    <div className="video-placeholder">👨‍⚕️</div>
                    <span>Dr. Smith</span>
                  </div>
                  <div className="patient-video">
                    <div className="video-placeholder">👤</div>
                    <span>You</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="video-actions">
              <button 
                className="btn-primary btn-large"
                onClick={() => setShowVideoConference(true)}
              >
                Start Video Consultation
              </button>
            </div>
          </div>
        )}

        {/* Login Section */}
        {activeTab === 'login' && (
          <div className="auth-section fade-in">
            <div className="auth-card">
              <h2>Welcome Back</h2>
              <p>Sign in to your account</p>
              <form className="auth-form">
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" placeholder="Enter your email" required />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input type="password" placeholder="Enter your password" required />
                </div>
                <div className="form-options">
                  <label>
                    <input type="checkbox" />
                    <span>Remember me</span>
                  </label>
                  <a href="#" className="forgot-link">Forgot password?</a>
                </div>
                <button type="submit" className="btn-primary">Sign In</button>
              </form>
              <div className="social-login">
                <p>Or continue with</p>
                <div className="social-buttons">
                  <button className="social-btn google">Google</button>
                  <button className="social-btn facebook">Facebook</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Register Section */}
        {activeTab === 'register' && (
          <div className="auth-section fade-in">
            <div className="auth-card">
              <h2>Create Account</h2>
              <p>Join thousands of patients worldwide</p>
              <form className="auth-form">
                <div className="form-grid">
                  <div className="form-group">
                    <label>First Name</label>
                    <input type="text" placeholder="Enter first name" required />
                  </div>
                  <div className="form-group">
                    <label>Last Name</label>
                    <input type="text" placeholder="Enter last name" required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" placeholder="Enter your email" required />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input type="tel" placeholder="Enter phone number" required />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input type="password" placeholder="Create a password" required />
                </div>
                <div className="form-group">
                  <label>Confirm Password</label>
                  <input type="password" placeholder="Confirm your password" required />
                </div>
                <div className="form-options">
                  <label>
                    <input type="checkbox" required />
                    <span>I agree to the terms and conditions</span>
                  </label>
                </div>
                <button type="submit" className="btn-primary">Create Account</button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Video Call Modal */}
      {showVideoModal && (
        <div className="video-modal" onClick={() => setShowVideoModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Appointment Confirmed!</h3>
              <button className="close-btn" onClick={() => setShowVideoModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="confirmation-success">
                <div className="success-icon">✅</div>
                <h4>Your appointment has been scheduled successfully!</h4>
                <p>You will receive a confirmation email with all the details.</p>
                <div className="appointment-details">
                  <p><strong>Date:</strong> {formData.preferredDate}</p>
                  <p><strong>Time:</strong> {formData.preferredTime}</p>
                  <p><strong>Doctor:</strong> {formData.doctorType}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Conference Component */}
      {showVideoConference && (
        <VideoConference
          isOpen={showVideoConference}
          onClose={() => setShowVideoConference(false)}
          appointmentData={formData}
        />
      )}
    </div>
  );
};

export default ModernAppointment;
