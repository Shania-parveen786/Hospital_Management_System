import express from "express";
import {
  bookAppointment,
  getPendingAppointments,
  getDoctorAppointments,
  getPatientAppointments,
  confirmAppointment,
  startConsultation,
  endConsultation,
  uploadPrescription,
  getAvailableSlots,
  cancelAppointment,
  getAppointmentStats,
  searchAppointments,
} from "../controller/telemedicineController.js";

import {
  chatWithAI,
  getChatSession,
  clearChatSession,
  getChatAnalytics,
  aiHealthCheck,
} from "../controller/aiChatController.js";

import { isAdminAuthenticated, isPatientAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

// Telemedicine Appointment Routes
router.post("/appointment/book", bookAppointment);
router.get("/appointment/pending", isAdminAuthenticated, getPendingAppointments);
router.get("/appointment/doctor/:doctorId", getDoctorAppointments);
router.get("/appointment/patient/:email", getPatientAppointments);
router.put("/appointment/:appointmentId/confirm", isAdminAuthenticated, confirmAppointment);
router.put("/appointment/:appointmentId/start", isAdminAuthenticated, startConsultation);
router.put("/appointment/:appointmentId/end", isAdminAuthenticated, endConsultation);
router.put("/appointment/:appointmentId/prescription", isAdminAuthenticated, uploadPrescription);
router.get("/appointment/slots/:doctorId/:date", getAvailableSlots);
router.put("/appointment/:appointmentId/cancel", cancelAppointment);
router.get("/appointment/stats", isAdminAuthenticated, getAppointmentStats);
router.get("/appointment/search", searchAppointments);

// AI Chat Routes
router.post("/chat", chatWithAI);
router.get("/chat/session/:userId", getChatSession);
router.delete("/chat/session/:userId", clearChatSession);
router.get("/chat/analytics/:userId", getChatAnalytics);
router.get("/chat/health", aiHealthCheck);

export default router;
