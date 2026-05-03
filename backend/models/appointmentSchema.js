import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({
  patient: {
    name: {
      type: String,
      required: [true, "Patient name is required!"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Patient email is required!"],
      validate: {
        validator: function(v) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        },
        message: "Please provide a valid email!"
      }
    },
    phone: {
      type: String,
      required: [true, "Patient phone is required!"],
      minLength: [10, "Phone number must be at least 10 digits!"],
    },
    age: {
      type: Number,
      required: [true, "Patient age is required!"],
      min: [1, "Age must be greater than 0!"],
      max: [120, "Age must be less than 120!"],
    },
    gender: {
      type: String,
      required: [true, "Patient gender is required!"],
      enum: ["Male", "Female", "Other"],
    },
    symptoms: {
      type: String,
      required: [true, "Symptoms description is required!"],
      minLength: [10, "Symptoms must be at least 10 characters!"],
    },
    medicalHistory: {
      type: String,
      default: "None",
    },
    currentMedications: {
      type: String,
      default: "None",
    },
  },
  
  doctor: {
    id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Doctor ID is required!"],
    },
    name: {
      type: String,
      required: [true, "Doctor name is required!"],
    },
    specialization: {
      type: String,
      required: [true, "Doctor specialization is required!"],
    },
    availableSlots: [{
      date: {
        type: Date,
        required: true,
      },
      time: {
        type: String,
        required: true,
        enum: ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"],
      },
      isBooked: {
        type: Boolean,
        default: false,
      },
    }],
  },
  
  appointment: {
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "In Progress", "Completed", "Cancelled", "Rejected"],
      default: "Pending",
    },
    requestedDate: {
      type: Date,
      required: [true, "Requested date is required!"],
    },
    requestedTime: {
      type: String,
      required: [true, "Requested time is required!"],
    },
    confirmedDate: {
      type: Date,
    },
    confirmedTime: {
      type: String,
    },
    duration: {
      type: Number,
      default: 30, // minutes
    },
    consultationType: {
      type: String,
      enum: ["Video", "Audio", "Chat"],
      default: "Video",
    },
    videoLink: {
      type: String,
    },
    meetingId: {
      type: String,
    },
    meetingPassword: {
      type: String,
    },
  },
  
  consultation: {
    startTime: {
      type: Date,
    },
    endTime: {
      type: Date,
    },
    notes: {
      type: String,
    },
    diagnosis: {
      type: String,
    },
    prescription: {
      medications: [{
        name: {
          type: String,
          required: true,
        },
        dosage: {
          type: String,
          required: true,
        },
        frequency: {
          type: String,
          required: true,
        },
        duration: {
          type: String,
          required: true,
        },
        instructions: {
          type: String,
        },
      }],
      advice: {
        type: String,
      },
      followUp: {
        type: String,
      },
      nextAppointment: {
        type: Date,
      },
    },
    attachments: [{
      fileName: {
        type: String,
        required: true,
      },
      fileUrl: {
        type: String,
        required: true,
      },
      fileType: {
        type: String,
        required: true,
      },
      uploadedAt: {
        type: Date,
        default: Date.now,
      },
    }],
  },
  
  payment: {
    amount: {
      type: Number,
      required: [true, "Consultation fee is required!"],
    },
    currency: {
      type: String,
      default: "USD",
    },
    status: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Refunded"],
      default: "Pending",
    },
    paymentMethod: {
      type: String,
      enum: ["Credit Card", "Debit Card", "PayPal", "Bank Transfer", "Cash"],
    },
    transactionId: {
      type: String,
    },
    paidAt: {
      type: Date,
    },
  },
  
  communication: {
    messages: [{
      sender: {
        type: String,
        enum: ["Patient", "Doctor", "System"],
        required: true,
      },
      message: {
        type: String,
        required: true,
      },
      timestamp: {
        type: Date,
        default: Date.now,
      },
      isRead: {
        type: Boolean,
        default: false,
      },
    }],
    notifications: [{
      type: {
        type: String,
        enum: ["Appointment Confirmed", "Reminder", "Prescription Ready", "Payment Due"],
        required: true,
      },
      message: {
        type: String,
        required: true,
      },
      timestamp: {
        type: Date,
        default: Date.now,
      },
      isRead: {
        type: Boolean,
        default: false,
      },
    }],
  },
  
  ratings: {
    patientRating: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
      comment: {
        type: String,
      },
      timestamp: {
        type: Date,
      },
    },
    doctorRating: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
      comment: {
        type: String,
      },
      timestamp: {
        type: Date,
      },
    },
  },
  
  metadata: {
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    ipAddress: {
      type: String,
    },
    userAgent: {
      type: String,
    },
  },
}, {
  timestamps: true,
});

// Indexes for better query performance
appointmentSchema.index({ "patient.email": 1 });
appointmentSchema.index({ "doctor.id": 1 });
appointmentSchema.index({ "appointment.status": 1 });
appointmentSchema.index({ "appointment.confirmedDate": 1 });
appointmentSchema.index({ "metadata.createdAt": 1 });

// Pre-save middleware to update timestamps
appointmentSchema.pre("save", function(next) {
  this.metadata.updatedAt = Date.now();
  next();
});

// Virtual for appointment duration
appointmentSchema.virtual("durationInMinutes").get(function() {
  if (this.consultation.startTime && this.consultation.endTime) {
    return Math.round((this.consultation.endTime - this.consultation.startTime) / (1000 * 60));
  }
  return this.appointment.duration;
});

// Virtual for appointment status
appointmentSchema.virtual("isActive").get(function() {
  return ["Confirmed", "In Progress"].includes(this.appointment.status);
});

// Virtual for payment status
appointmentSchema.virtual("isPaid").get(function() {
  return this.payment.status === "Paid";
});

// Instance methods
appointmentSchema.methods.confirmAppointment = function(date, time) {
  this.appointment.status = "Confirmed";
  this.appointment.confirmedDate = date;
  this.appointment.confirmedTime = time;
  this.appointment.videoLink = `https://meet.jit.si/telemedicine-${this._id}`;
  this.appointment.meetingId = `telemedicine-${this._id}`;
  this.appointment.meetingPassword = Math.random().toString(36).substring(2, 8);
  
  // Add system message
  this.communication.messages.push({
    sender: "System",
    message: `Appointment confirmed for ${date.toLocaleDateString()} at ${time}`,
    timestamp: new Date(),
  });
  
  return this.save();
};

appointmentSchema.methods.startConsultation = function() {
  this.appointment.status = "In Progress";
  this.consultation.startTime = new Date();
  
  this.communication.messages.push({
    sender: "System",
    message: "Video consultation started",
    timestamp: new Date(),
  });
  
  return this.save();
};

appointmentSchema.methods.endConsultation = function(notes, diagnosis) {
  this.appointment.status = "Completed";
  this.consultation.endTime = new Date();
  this.consultation.notes = notes;
  this.consultation.diagnosis = diagnosis;
  
  this.communication.messages.push({
    sender: "System",
    message: "Video consultation completed",
    timestamp: new Date(),
  });
  
  return this.save();
};

appointmentSchema.methods.addPrescription = function(prescription) {
  this.consultation.prescription = prescription;
  
  this.communication.messages.push({
    sender: "Doctor",
    message: "Prescription uploaded successfully",
    timestamp: new Date(),
  });
  
  this.communication.notifications.push({
    type: "Prescription Ready",
    message: "Your prescription is ready for download",
    timestamp: new Date(),
  });
  
  return this.save();
};

// Static methods
appointmentSchema.statics.findByPatientEmail = function(email) {
  return this.find({ "patient.email": email }).sort({ "metadata.createdAt": -1 });
};

appointmentSchema.statics.findByDoctorId = function(doctorId) {
  return this.find({ "doctor.id": doctorId }).sort({ "metadata.createdAt": -1 });
};

appointmentSchema.statics.findPendingAppointments = function() {
  return this.find({ "appointment.status": "Pending" }).sort({ "metadata.createdAt": 1 });
};

appointmentSchema.statics.findConfirmedAppointments = function() {
  return this.find({ "appointment.status": "Confirmed" }).sort({ "appointment.confirmedDate": 1 });
};

appointmentSchema.statics.findTodayAppointments = function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  return this.find({
    "appointment.confirmedDate": {
      $gte: today,
      $lt: tomorrow,
    },
    "appointment.status": { $in: ["Confirmed", "In Progress"] },
  }).sort({ "appointment.confirmedDate": 1 });
};

export const Appointment = mongoose.model("Appointment", appointmentSchema);
