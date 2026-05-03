import mongoose from "mongoose";

const chatSessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true,
    default: () => `session_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
  },
  userId: {
    type: String, // Changed from ObjectId to String
    required: true,
    index: true
  },
  userType: {
    type: String,
    enum: ["Patient", "Doctor", "Admin"],
    default: "Patient"
  },
  context: {
    currentFlow: {
      type: String,
      enum: ["General", "Appointment", "Symptoms", "Prescription", "Emergency"],
      default: "General"
    },
    step: {
      type: Number,
      default: 1
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    isComplete: {
      type: Boolean,
      default: false
    }
  },
  messages: [{
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true
    },
    content: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  }],
  status: {
    type: String,
    enum: ["active", "archived", "deleted"],
    default: "active"
  },
  metadata: {
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    },
    lastActivity: {
      type: Date,
      default: Date.now
    },
    totalMessages: {
      type: Number,
      default: 0
    },
    sessionDuration: {
      type: Number, // in minutes
      default: 0
    }
  }
}, {
  timestamps: true
});

// Indexes for better performance
chatSessionSchema.index({ userId: 1, status: 1 });
chatSessionSchema.index({ "metadata.lastActivity": 1 });
chatSessionSchema.index({ sessionId: 1 });

// Instance methods
chatSessionSchema.methods.addMessage = function(role, content, metadata = {}) {
  this.messages.push({
    role,
    content,
    timestamp: new Date(),
    metadata
  });
  this.metadata.totalMessages = this.messages.length;
  this.metadata.lastActivity = new Date();
  return this.save();
};

chatSessionSchema.methods.updateContext = function(updates) {
  Object.assign(this.context, updates);
  this.metadata.updatedAt = new Date();
  this.metadata.lastActivity = new Date();
  return this.save();
};

chatSessionSchema.methods.getConversationHistory = function() {
  return this.messages.map(msg => ({
    role: msg.role,
    content: msg.content,
    timestamp: msg.timestamp
  }));
};

chatSessionSchema.methods.clearContext = function() {
  this.context = {
    currentFlow: "General",
    step: 1,
    data: {},
    isComplete: false
  };
  this.messages = [];
  this.metadata.totalMessages = 0;
  this.metadata.lastActivity = new Date();
  return this.save();
};

// Static methods
chatSessionSchema.statics.findActiveSession = function(userId) {
  return this.findOne({ userId, status: "active" });
};

chatSessionSchema.statics.createSession = function(userId, userType = "Patient") {
  return this.create({
    userId,
    userType,
    sessionId: `session_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
  });
};

chatSessionSchema.statics.archiveOldSessions = function(daysOld = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);
  
  return this.updateMany(
    { 
      "metadata.lastActivity": { $lt: cutoffDate },
      status: "active"
    },
    { status: "archived" }
  );
};

// Pre-save middleware
chatSessionSchema.pre("save", function(next) {
  this.metadata.updatedAt = new Date();
  this.metadata.lastActivity = new Date();
  
  if (this.messages.length > 0) {
    const firstMessage = this.messages[0].timestamp;
    const lastMessage = this.messages[this.messages.length - 1].timestamp;
    this.metadata.sessionDuration = Math.round((lastMessage - firstMessage) / (1000 * 60)); // Convert to minutes
  }
  
  next();
});

export const ChatSession = mongoose.model("ChatSession", chatSessionSchema);
