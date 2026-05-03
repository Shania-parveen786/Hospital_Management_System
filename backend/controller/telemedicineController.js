import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import { Appointment } from "../models/appointmentSchema.js";
import { User } from "../models/userSchema.js";
import ErrorHandler from "../middlewares/error.js";

// Book appointment
export const bookAppointment = catchAsyncErrors(async (req, res, next) => {
  const {
    patientName,
    patientEmail,
    patientPhone,
    patientAge,
    patientGender,
    symptoms,
    medicalHistory,
    currentMedications,
    requestedDate,
    requestedTime,
    doctorId,
    consultationType = "Video",
    amount
  } = req.body;

  // Validate required fields
  if (!patientName || !patientEmail || !patientPhone || !patientAge || !patientGender || !symptoms || !requestedDate || !requestedTime || !doctorId || !amount) {
    return next(new ErrorHandler("Please fill all required fields!", 400));
  }

  try {
    // Check if doctor exists
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== "Doctor") {
      return next(new ErrorHandler("Doctor not found!", 404));
    }

    // Check if requested slot is available
    const existingAppointment = await Appointment.findOne({
      "doctor.id": doctorId,
      "appointment.confirmedDate": new Date(requestedDate),
      "appointment.confirmedTime": requestedTime,
      "appointment.status": { $in: ["Confirmed", "In Progress"] }
    });

    if (existingAppointment) {
      return next(new ErrorHandler("This time slot is already booked!", 400));
    }

    // Create appointment
    const appointment = await Appointment.create({
      patient: {
        name: patientName,
        email: patientEmail,
        phone: patientPhone,
        age: patientAge,
        gender: patientGender,
        symptoms,
        medicalHistory: medicalHistory || "None",
        currentMedications: currentMedications || "None",
      },
      doctor: {
        id: doctorId,
        name: `${doctor.firstName} ${doctor.lastName}`,
        specialization: doctor.doctorDepartment || "General",
        availableSlots: [
          {
            date: new Date(requestedDate),
            time: requestedTime,
            isBooked: false,
          }
        ],
      },
      appointment: {
        status: "Pending",
        requestedDate: new Date(requestedDate),
        requestedTime,
        consultationType,
      },
      payment: {
        amount,
        currency: "USD",
        status: "Pending",
      },
      communication: {
        messages: [
          {
            sender: "System",
            message: `Appointment request submitted for ${new Date(requestedDate).toLocaleDateString()} at ${requestedTime}`,
            timestamp: new Date(),
          }
        ],
        notifications: [
          {
            type: "Appointment Confirmed",
            message: "Your appointment request has been submitted and is under review",
            timestamp: new Date(),
          }
        ],
      },
      metadata: {
        createdBy: req.user?._id,
        ipAddress: req.ip,
        userAgent: req.get("User-Agent"),
      },
    });

    res.status(201).json({
      success: true,
      message: "Appointment request submitted successfully!",
      appointment,
    });

  } catch (error) {
    return next(new ErrorHandler("Failed to book appointment!", 500));
  }
});

// Get pending appointments (for doctors)
export const getPendingAppointments = catchAsyncErrors(async (req, res, next) => {
  try {
    const appointments = await Appointment.findPendingAppointments()
      .populate("doctor.id", "firstName lastName doctorDepartment")
      .sort({ "metadata.createdAt": 1 });

    res.status(200).json({
      success: true,
      appointments,
      total: appointments.length,
    });

  } catch (error) {
    return next(new ErrorHandler("Failed to fetch pending appointments!", 500));
  }
});

// Get doctor's appointments
export const getDoctorAppointments = catchAsyncErrors(async (req, res, next) => {
  const { doctorId } = req.params;

  try {
    const appointments = await Appointment.findByDoctorId(doctorId)
      .populate("doctor.id", "firstName lastName doctorDepartment")
      .sort({ "metadata.createdAt": -1 });

    res.status(200).json({
      success: true,
      appointments,
      total: appointments.length,
    });

  } catch (error) {
    return next(new ErrorHandler("Failed to fetch doctor appointments!", 500));
  }
});

// Get patient appointments
export const getPatientAppointments = catchAsyncErrors(async (req, res, next) => {
  const { email } = req.params;

  try {
    const appointments = await Appointment.findByPatientEmail(email)
      .populate("doctor.id", "firstName lastName doctorDepartment")
      .sort({ "metadata.createdAt": -1 });

    res.status(200).json({
      success: true,
      appointments,
      total: appointments.length,
    });

  } catch (error) {
    return next(new ErrorHandler("Failed to fetch patient appointments!", 500));
  }
});

// Confirm appointment (doctor action)
export const confirmAppointment = catchAsyncErrors(async (req, res, next) => {
  const { appointmentId } = req.params;
  const { confirmedDate, confirmedTime } = req.body;

  if (!confirmedDate || !confirmedTime) {
    return next(new ErrorHandler("Confirmed date and time are required!", 400));
  }

  try {
    const appointment = await Appointment.findById(appointmentId);
    
    if (!appointment) {
      return next(new ErrorHandler("Appointment not found!", 404));
    }

    // Check if slot is available
    const conflictingAppointment = await Appointment.findOne({
      _id: { $ne: appointmentId },
      "doctor.id": appointment.doctor.id,
      "appointment.confirmedDate": new Date(confirmedDate),
      "appointment.confirmedTime": confirmedTime,
      "appointment.status": { $in: ["Confirmed", "In Progress"] }
    });

    if (conflictingAppointment) {
      return next(new ErrorHandler("This time slot is already booked!", 400));
    }

    // Confirm appointment
    await appointment.confirmAppointment(new Date(confirmedDate), confirmedTime);

    res.status(200).json({
      success: true,
      message: "Appointment confirmed successfully!",
      appointment,
    });

  } catch (error) {
    return next(new ErrorHandler("Failed to confirm appointment!", 500));
  }
});

// Start consultation
export const startConsultation = catchAsyncErrors(async (req, res, next) => {
  const { appointmentId } = req.params;

  try {
    const appointment = await Appointment.findById(appointmentId);
    
    if (!appointment) {
      return next(new ErrorHandler("Appointment not found!", 404));
    }

    if (appointment.appointment.status !== "Confirmed") {
      return next(new ErrorHandler("Appointment must be confirmed before starting consultation!", 400));
    }

    await appointment.startConsultation();

    res.status(200).json({
      success: true,
      message: "Consultation started successfully!",
      appointment,
    });

  } catch (error) {
    return next(new ErrorHandler("Failed to start consultation!", 500));
  }
});

// End consultation
export const endConsultation = catchAsyncErrors(async (req, res, next) => {
  const { appointmentId } = req.params;
  const { notes, diagnosis } = req.body;

  try {
    const appointment = await Appointment.findById(appointmentId);
    
    if (!appointment) {
      return next(new ErrorHandler("Appointment not found!", 404));
    }

    if (appointment.appointment.status !== "In Progress") {
      return next(new ErrorHandler("Consultation must be in progress to end it!", 400));
    }

    await appointment.endConsultation(notes, diagnosis);

    res.status(200).json({
      success: true,
      message: "Consultation ended successfully!",
      appointment,
    });

  } catch (error) {
    return next(new ErrorHandler("Failed to end consultation!", 500));
  }
});

// Upload prescription
export const uploadPrescription = catchAsyncErrors(async (req, res, next) => {
  const { appointmentId } = req.params;
  const { prescription } = req.body;

  if (!prescription) {
    return next(new ErrorHandler("Prescription data is required!", 400));
  }

  try {
    const appointment = await Appointment.findById(appointmentId);
    
    if (!appointment) {
      return next(new ErrorHandler("Appointment not found!", 404));
    }

    if (appointment.appointment.status !== "Completed") {
      return next(new ErrorHandler("Consultation must be completed before uploading prescription!", 400));
    }

    await appointment.addPrescription(prescription);

    res.status(200).json({
      success: true,
      message: "Prescription uploaded successfully!",
      appointment,
    });

  } catch (error) {
    return next(new ErrorHandler("Failed to upload prescription!", 500));
  }
});

// Get available time slots for a doctor
export const getAvailableSlots = catchAsyncErrors(async (req, res, next) => {
  const { doctorId, date } = req.params;

  if (!doctorId || !date) {
    return next(new ErrorHandler("Doctor ID and date are required!", 400));
  }

  try {
    const requestedDate = new Date(date);
    const dayOfWeek = requestedDate.getDay();

    // Check if it's a weekend
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return res.status(200).json({
        success: true,
        message: "No appointments available on weekends",
        availableSlots: [],
      });
    }

    // Get booked slots for the date
    const bookedAppointments = await Appointment.find({
      "doctor.id": doctorId,
      "appointment.confirmedDate": {
        $gte: requestedDate,
        $lt: new Date(requestedDate.getTime() + 24 * 60 * 60 * 1000),
      },
      "appointment.status": { $in: ["Confirmed", "In Progress"] }
    });

    const bookedTimes = bookedAppointments.map(apt => apt.appointment.confirmedTime);

    // Available time slots
    const allSlots = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];
    const availableSlots = allSlots.filter(time => !bookedTimes.includes(time));

    res.status(200).json({
      success: true,
      availableSlots,
      totalAvailable: availableSlots.length,
      date: requestedDate.toLocaleDateString(),
    });

  } catch (error) {
    return next(new ErrorHandler("Failed to get available slots!", 500));
  }
});

// Cancel appointment
export const cancelAppointment = catchAsyncErrors(async (req, res, next) => {
  const { appointmentId } = req.params;
  const { reason } = req.body;

  try {
    const appointment = await Appointment.findById(appointmentId);
    
    if (!appointment) {
      return next(new ErrorHandler("Appointment not found!", 404));
    }

    if (["Completed", "Cancelled"].includes(appointment.appointment.status)) {
      return next(new ErrorHandler("Appointment cannot be cancelled!", 400));
    }

    appointment.appointment.status = "Cancelled";
    appointment.communication.messages.push({
      sender: "System",
      message: `Appointment cancelled. Reason: ${reason || "No reason provided"}`,
      timestamp: new Date(),
    });

    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully!",
      appointment,
    });

  } catch (error) {
    return next(new ErrorHandler("Failed to cancel appointment!", 500));
  }
});

// Get appointment statistics
export const getAppointmentStats = catchAsyncErrors(async (req, res, next) => {
  try {
    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ "appointment.status": "Pending" });
    const confirmedAppointments = await Appointment.countDocuments({ "appointment.status": "Confirmed" });
    const completedAppointments = await Appointment.countDocuments({ "appointment.status": "Completed" });
    const cancelledAppointments = await Appointment.countDocuments({ "appointment.status": "Cancelled" });

    const todayAppointments = await Appointment.findTodayAppointments();
    const todayCount = todayAppointments.length;

    const stats = {
      total: totalAppointments,
      pending: pendingAppointments,
      confirmed: confirmedAppointments,
      completed: completedAppointments,
      cancelled: cancelledAppointments,
      today: todayCount,
      completionRate: totalAppointments > 0 ? ((completedAppointments / totalAppointments) * 100).toFixed(2) : 0,
    };

    res.status(200).json({
      success: true,
      stats,
    });

  } catch (error) {
    return next(new ErrorHandler("Failed to get appointment statistics!", 500));
  }
});

// Search appointments
export const searchAppointments = catchAsyncErrors(async (req, res, next) => {
  const { query, status, date, doctorId, patientEmail } = req.query;

  try {
    let searchCriteria = {};

    if (query) {
      searchCriteria.$or = [
        { "patient.name": { $regex: query, $options: "i" } },
        { "patient.email": { $regex: query, $options: "i" } },
        { "patient.phone": { $regex: query, $options: "i" } },
        { "doctor.name": { $regex: query, $options: "i" } },
      ];
    }

    if (status) {
      searchCriteria["appointment.status"] = status;
    }

    if (date) {
      const searchDate = new Date(date);
      searchCriteria["appointment.confirmedDate"] = {
        $gte: searchDate,
        $lt: new Date(searchDate.getTime() + 24 * 60 * 60 * 1000),
      };
    }

    if (doctorId) {
      searchCriteria["doctor.id"] = doctorId;
    }

    if (patientEmail) {
      searchCriteria["patient.email"] = patientEmail;
    }

    const appointments = await Appointment.find(searchCriteria)
      .populate("doctor.id", "firstName lastName doctorDepartment")
      .sort({ "metadata.createdAt": -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      appointments,
      total: appointments.length,
    });

  } catch (error) {
    return next(new ErrorHandler("Failed to search appointments!", 500));
  }
});
