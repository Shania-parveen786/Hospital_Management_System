import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "./TelemedicineAppointment.css";

const TelemedicineAppointment = () => {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    patientName: "",
    patientEmail: "",
    patientPhone: "",
    patientAge: "",
    patientGender: "",
    symptoms: "",
    medicalHistory: "",
    currentMedications: "",
    consultationType: "Video",
    amount: 50,
  });

  // Get available dates (next 30 days, excluding weekends)
  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      // Skip weekends
      if (date.getDay() !== 0 && date.getDay() !== 6) {
        dates.push({
          value: date.toISOString().split('T')[0],
          label: date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })
        });
      }
    }
    return dates;
  };

  // Fetch doctors
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/v1/user/doctors");
        setDoctors(response.data.doctors);
      } catch (error) {
        console.error("Error fetching doctors:", error);
        toast.error("Failed to fetch doctors");
      }
    };
    fetchDoctors();
  }, []);

  // Fetch available slots when doctor and date are selected
  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedDoctor, selectedDate]);

  const fetchAvailableSlots = async () => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/v1/telemedicine/appointment/slots/${selectedDoctor}/${selectedDate}`
      );
      setAvailableSlots(response.data.availableSlots);
    } catch (error) {
      console.error("Error fetching slots:", error);
      toast.error("Failed to fetch available slots");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedDoctor || !selectedDate || !selectedTime) {
      toast.error("Please select doctor, date, and time");
      return;
    }

    setLoading(true);
    try {
      const appointmentData = {
        ...formData,
        doctorId: selectedDoctor,
        requestedDate: selectedDate,
        requestedTime: selectedTime,
      };

      const response = await axios.post(
        "http://localhost:5000/api/v1/telemedicine/appointment/book",
        appointmentData
      );

      toast.success("Appointment booked successfully!");
      setStep(4); // Show confirmation
      
      // Reset form
      setFormData({
        patientName: "",
        patientEmail: "",
        patientPhone: "",
        patientAge: "",
        patientGender: "",
        symptoms: "",
        medicalHistory: "",
        currentMedications: "",
        consultationType: "Video",
        amount: 50,
      });
      setSelectedDoctor("");
      setSelectedDate("");
      setSelectedTime("");
      
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to book appointment";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (step < 4) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const renderStep1 = () => (
    <div className="step-content">
      <h3>Select Doctor & Date</h3>
      <div className="form-group">
        <label>Choose Doctor</label>
        <select
          value={selectedDoctor}
          onChange={(e) => setSelectedDoctor(e.target.value)}
          className="form-select"
        >
          <option value="">Select a doctor</option>
          {doctors.map((doctor) => (
            <option key={doctor._id} value={doctor._id}>
              Dr. {doctor.firstName} {doctor.lastName} - {doctor.doctorDepartment}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Select Date</label>
        <select
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="form-select"
        >
          <option value="">Choose a date</option>
          {getAvailableDates().map((date) => (
            <option key={date.value} value={date.value}>
              {date.label}
            </option>
          ))}
        </select>
      </div>

      {selectedDoctor && selectedDate && (
        <div className="form-group">
          <label>Available Time Slots</label>
          <div className="time-slots">
            {availableSlots.length > 0 ? (
              availableSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={`time-slot ${selectedTime === slot ? 'selected' : ''}`}
                  onClick={() => setSelectedTime(slot)}
                >
                  {slot}
                </button>
              ))
            ) : (
              <p className="no-slots">No available slots for this date</p>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const renderStep2 = () => (
    <div className="step-content">
      <h3>Patient Information</h3>
      <div className="form-row">
        <div className="form-group">
          <label>Full Name</label>
          <input
            type="text"
            name="patientName"
            value={formData.patientName}
            onChange={handleInputChange}
            className="form-input"
            placeholder="Enter your full name"
            required
          />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="patientEmail"
            value={formData.patientEmail}
            onChange={handleInputChange}
            className="form-input"
            placeholder="Enter your email"
            required
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Phone Number</label>
          <input
            type="tel"
            name="patientPhone"
            value={formData.patientPhone}
            onChange={handleInputChange}
            className="form-input"
            placeholder="Enter your phone number"
            required
          />
        </div>
        <div className="form-group">
          <label>Age</label>
          <input
            type="number"
            name="patientAge"
            value={formData.patientAge}
            onChange={handleInputChange}
            className="form-input"
            placeholder="Enter your age"
            min="1"
            max="120"
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label>Gender</label>
        <select
          name="patientGender"
          value={formData.patientGender}
          onChange={handleInputChange}
          className="form-select"
          required
        >
          <option value="">Select gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="step-content">
      <h3>Medical Information</h3>
      <div className="form-group">
        <label>Describe Your Symptoms</label>
        <textarea
          name="symptoms"
          value={formData.symptoms}
          onChange={handleInputChange}
          className="form-textarea"
          placeholder="Please describe your symptoms in detail..."
          rows="4"
          required
        />
      </div>

      <div className="form-group">
        <label>Medical History</label>
        <textarea
          name="medicalHistory"
          value={formData.medicalHistory}
          onChange={handleInputChange}
          className="form-textarea"
          placeholder="Any relevant medical history (optional)"
          rows="3"
        />
      </div>

      <div className="form-group">
        <label>Current Medications</label>
        <textarea
          name="currentMedications"
          value={formData.currentMedications}
          onChange={handleInputChange}
          className="form-textarea"
          placeholder="List any current medications (optional)"
          rows="3"
        />
      </div>

      <div className="form-group">
        <label>Consultation Type</label>
        <select
          name="consultationType"
          value={formData.consultationType}
          onChange={handleInputChange}
          className="form-select"
        >
          <option value="Video">Video Consultation</option>
          <option value="Audio">Audio Consultation</option>
          <option value="Chat">Chat Consultation</option>
        </select>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="step-content confirmation">
      <div className="confirmation-icon">✅</div>
      <h3>Appointment Confirmed!</h3>
      <p>Your telemedicine appointment has been successfully booked.</p>
      
      <div className="appointment-details">
        <h4>Appointment Details:</h4>
        <div className="detail-item">
          <span className="label">Doctor:</span>
          <span className="value">
            {doctors.find(d => d._id === selectedDoctor)?.firstName} {doctors.find(d => d._id === selectedDoctor)?.lastName}
          </span>
        </div>
        <div className="detail-item">
          <span className="label">Date:</span>
          <span className="value">{selectedDate}</span>
        </div>
        <div className="detail-item">
          <span className="label">Time:</span>
          <span className="value">{selectedTime}</span>
        </div>
        <div className="detail-item">
          <span className="label">Type:</span>
          <span className="value">{formData.consultationType}</span>
        </div>
      </div>

      <div className="next-steps">
        <h4>Next Steps:</h4>
        <ul>
          <li>You will receive a confirmation email shortly</li>
          <li>Join the video consultation 5 minutes before your scheduled time</li>
          <li>Have your ID and insurance information ready</li>
        </ul>
      </div>

      <button
        type="button"
        onClick={() => setStep(1)}
        className="btn btn-primary"
      >
        Book Another Appointment
      </button>
    </div>
  );

  const renderStepContent = () => {
    switch (step) {
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      case 4: return renderStep4();
      default: return renderStep1();
    }
  };

  return (
    <div className="telemedicine-appointment">
      <div className="appointment-header">
        <h2>Book Telemedicine Appointment</h2>
        <p>Get professional medical consultation from the comfort of your home</p>
      </div>

      {step < 4 && (
        <div className="step-indicator">
          {[1, 2, 3].map((stepNumber) => (
            <div
              key={stepNumber}
              className={`step ${step >= stepNumber ? 'active' : ''}`}
            >
              <span className="step-number">{stepNumber}</span>
              <span className="step-label">
                {stepNumber === 1 ? 'Select' : stepNumber === 2 ? 'Patient Info' : 'Medical Info'}
              </span>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="appointment-form">
        {renderStepContent()}

        {step < 4 && (
          <div className="form-actions">
            {step > 1 && (
              <button
                type="button"
                onClick={prevStep}
                className="btn btn-secondary"
              >
                Previous
              </button>
            )}
            
            {step < 3 ? (
              <button
                type="button"
                onClick={nextStep}
                className="btn btn-primary"
                disabled={!selectedDoctor || !selectedDate || !selectedTime}
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? "Booking..." : "Book Appointment"}
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );
};

export default TelemedicineAppointment;
