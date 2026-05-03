import React, { useContext, useEffect, useState } from "react";
import { Context } from "../main";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { GoCheckCircleFill } from "react-icons/go";
import { AiFillCloseCircle } from "react-icons/ai";
import "./Dashboard.css";

const Dashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const navigate = useNavigate();

  const { isAuthenticated, admin, setIsAuthenticated, setAdmin } = useContext(Context);

  // Function to handle logout and cleanup
  const handleTokenExpiration = () => {
    setIsAuthenticated(false);
    setAdmin(null);
    // Clear any stored tokens or user data
    document.cookie = "adminToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    toast.error("Session expired. Please login again.");
    navigate("/login");
  };

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const { data } = await axios.get(
          "http://localhost:5000/api/v1/appointment/getall",
          { withCredentials: true }
        );
        
        console.log("API Response:", data);
        setAppointments(data.appointments || []);
      } catch (error) {
        console.error("Error fetching appointments:", error);
        
        if (error.response) {
          console.error("Response data:", error.response.data);
          console.error("Response status:", error.response.status);
          
          // Handle token expiration specifically
          if (error.response.status === 400 && 
              error.response.data.message === "Json Web Token is expired, Try again!") {
            handleTokenExpiration();
            return; // Exit early, don't set other error states
          }
          
          // Handle other authentication errors
          if (error.response.status === 401) {
            toast.error("Please login again");
            handleTokenExpiration();
            return;
          } else if (error.response.status === 403) {
            toast.error("Access denied");
            setError("Access denied");
          } else {
            toast.error(error.response.data.message || "Failed to fetch appointments");
            setError(`Server error: ${error.response.status} - ${error.response.data.message || 'Unknown error'}`);
          }
        } else if (error.request) {
          console.error("No response received:", error.request);
          setError("Network error: Unable to connect to server");
          toast.error("Unable to connect to server. Please check if the backend is running.");
        } else {
          console.error("Error:", error.message);
          setError(`Error: ${error.message}`);
          toast.error("An unexpected error occurred");
        }
        
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    };
    
    // Only fetch if authenticated
    if (isAuthenticated) {
      fetchAppointments();
    }
  }, [isAuthenticated]);

  const handleUpdateStatus = async (appointmentId, status, rejectionReason = "") => {
    try {
      const { data } = await axios.put(
        `http://localhost:5000/api/v1/appointment/update/${appointmentId}`,
        { status, rejectionReason },
        { withCredentials: true }
      );
      
      setAppointments((prevAppointments) =>
        prevAppointments.map((appointment) =>
          appointment._id === appointmentId
            ? { ...appointment, status, rejectionReason }
            : appointment
        )
      );
      toast.success(data.message);
    } catch (error) {
      console.error("Error updating appointment:", error);
      
      // Handle token expiration in update as well
      if (error.response && error.response.status === 400 && 
          error.response.data.message === "Json Web Token is expired, Try again!") {
        handleTokenExpiration();
        return;
      }
      
      if (error.response && error.response.data && error.response.data.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to update appointment status");
      }
    }
  };

  const handleRejectAppointment = (appointment) => {
    setSelectedAppointment(appointment);
    setShowRejectionModal(true);
  };

  const confirmRejection = () => {
    if (selectedAppointment && rejectionReason.trim()) {
      handleUpdateStatus(selectedAppointment._id, "Rejected", rejectionReason);
      setShowRejectionModal(false);
      setRejectionReason("");
      setSelectedAppointment(null);
    } else {
      toast.error("Please provide a rejection reason");
    }
  };

  const closeModal = () => {
    setShowRejectionModal(false);
    setRejectionReason("");
    setSelectedAppointment(null);
  };

  // Redirect if not authenticated
  if (!isAuthenticated) {
    return <Navigate to={"/login"} />;
  }

  return (
    <>
      <section className="dashboard page">
        <div className="banner">
          <div className="firstBox">
            <img src="/doc.png" alt="docImg" />
            <div className="content">
              <div>
                <p>Hello ,</p>
                <h5>
                  {admin && `${admin.firstName} ${admin.lastName}`}
                </h5>
              </div>
              <p>
                Lorem ipsum dolor sit, amet consectetur adipisicing elit.
                Facilis, nam molestias. Eaque molestiae ipsam commodi neque.
                Assumenda repellendus necessitatibus itaque.
              </p>
            </div>
          </div>
          <div className="secondBox">
            <p>Total Appointments</p>
            <h3>{appointments.length}</h3>
          </div>
          <div className="thirdBox">
            <p>Registered Doctors</p>
            <h3>10</h3>
          </div>
        </div>
        
        <div className="banner">
          <h5>Appointments</h5>
          
          {loading ? (
            <div style={{ textAlign: "center", padding: "20px" }}>
              Loading appointments...
            </div>
          ) : error ? (
            <div style={{ textAlign: "center", padding: "20px", color: "red" }}>
              {error}
              <br />
              <button 
                onClick={() => window.location.reload()}
                style={{ marginTop: "10px", padding: "5px 10px" }}
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Date</th>
                    <th>Doctor</th>
                    <th>Department</th>
                    <th>Status</th>
                    <th>Visited</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments && appointments.length > 0 ? (
                    appointments.map((appointment) => (
                      <tr key={appointment._id}>
                        <td>{`${appointment.firstName} ${appointment.lastName}`}</td>
                        <td>{appointment.appointment_date.substring(0, 16)}</td>
                        <td>
                          {appointment.doctor 
                            ? `${appointment.doctor.firstName} ${appointment.doctor.lastName}`
                            : 'N/A'
                          }
                        </td>
                        <td>{appointment.department}</td>
                        <td>
                          <select
                            className={
                              appointment.status === "Pending"
                                ? "value-pending"
                                : appointment.status === "Accepted"
                                ? "value-accepted"
                                : "value-rejected"
                            }
                            value={appointment.status}
                            onChange={(e) => {
                              const newStatus = e.target.value;
                              if (newStatus === "Rejected") {
                                handleRejectAppointment(appointment);
                              } else {
                                handleUpdateStatus(appointment._id, newStatus);
                              }
                            }}
                          >
                            <option value="Pending" className="value-pending">
                              Pending
                            </option>
                            <option value="Accepted" className="value-accepted">
                              Accepted
                            </option>
                            <option value="Rejected" className="value-rejected">
                              Rejected
                            </option>
                          </select>
                        </td>
                        <td>
                          {appointment.hasVisited === true ? (
                            <GoCheckCircleFill className="green" />
                          ) : (
                            <AiFillCloseCircle className="red" />
                          )}
                        </td>
                        <td>
                          {appointment.rejectionReason && (
                            <button 
                              className="view-reason-btn"
                              onClick={() => {
                                toast.info(`Rejection Reason: ${appointment.rejectionReason}`);
                              }}
                            >
                              View Reason
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" style={{ textAlign: "center" }}>
                        No Appointments Found!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Rejection Modal */}
        {showRejectionModal && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h3>Reject Appointment</h3>
              <p>Please provide a reason for rejection:</p>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter rejection reason..."
                rows="4"
                className="rejection-textarea"
              />
              <div className="modal-buttons">
                <button onClick={closeModal} className="cancel-btn">
                  Cancel
                </button>
                <button onClick={confirmRejection} className="reject-btn">
                  Confirm Rejection
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
};

export default Dashboard;