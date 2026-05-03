import { GoogleGenerativeAI } from "@google/generative-ai";
import { ChatSession } from "../models/chatSession.js";
import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";

// Initialize Gemini AI with the provided API key
let genAI = null;
let model = null;

try {
  // Use the provided API key
  const apiKey = "AIzaSyBb-zLgP3PtRSl6qz9Ao2yYMiZG-tGwi5I";
  genAI = new GoogleGenerativeAI(apiKey);
  model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  console.log("✅ Gemini AI initialized successfully with API key");
} catch (error) {
  console.log("❌ Gemini API initialization failed:", error.message);
}

// Agentic flow configurations
const FLOW_CONFIGS = {
  Appointment: {
    steps: [
      "collect_symptoms",
      "collect_preferred_date",
      "collect_preferred_time",
      "collect_contact_info",
      "confirm_booking"
    ],
    prompts: {
      collect_symptoms: "Please describe your symptoms in detail so I can help you find the right doctor.",
      collect_preferred_date: "What date would you prefer for your appointment?",
      collect_preferred_time: "What time of day works best for you?",
      collect_contact_info: "Please provide your contact information for the appointment confirmation.",
      confirm_booking: "Perfect! I'll help you schedule your appointment. Please confirm the details."
    }
  },
  Symptoms: {
    steps: [
      "assess_symptoms",
      "provide_guidance",
      "recommend_action"
    ],
    prompts: {
      assess_symptoms: "I'm here to help assess your symptoms. Please describe what you're experiencing.",
      provide_guidance: "Based on your symptoms, here's what I recommend.",
      recommend_action: "Here's what you should do next."
    }
  },
  Prescription: {
    steps: [
      "verify_identity",
      "check_eligibility",
      "process_request"
    ],
    prompts: {
      verify_identity: "I need to verify your identity to help with prescription requests.",
      check_eligibility: "Let me check if you're eligible for prescription refills.",
      process_request: "I'll process your prescription request now."
    }
  }
};

// Fallback responses when Gemini API is not available
const FALLBACK_RESPONSES = {
  greeting: "👋 Hello! I'm Zeecare AI, your intelligent healthcare assistant. I can help you with:\n\n• **Symptom Analysis** - Describe your symptoms for guidance\n• **Appointment Booking** - Schedule consultations with doctors\n• **Health Information** - Get reliable medical advice\n• **Emergency Guidance** - Immediate health support\n\nHow can I assist you today?",
  
  appointment: "I'd be happy to help you book an appointment! To get started, please tell me:\n\n1. What symptoms are you experiencing?\n2. What type of doctor do you need?\n3. When would you like to schedule?\n\nI'll guide you through the process step by step.",
  
  symptoms: "I understand you're experiencing symptoms. While I can provide general guidance, please remember:\n\n⚠️ **Important**: I'm not a substitute for professional medical advice.\n\nFor serious symptoms, please:\n• Contact a healthcare provider immediately\n• Visit an emergency room if needed\n• Call emergency services for life-threatening situations\n\nWhat symptoms are you experiencing?",
  
  prescription: "I can help you with prescription-related questions. Please note:\n\n📋 **What I can help with**:\n• General information about medications\n• Prescription refill processes\n• Side effect information\n\n❌ **What I cannot do**:\n• Prescribe medications\n• Change dosages\n• Provide medical diagnosis\n\nWhat would you like to know about your prescription?",
  
  emergency: "🚨 **EMERGENCY SITUATION DETECTED**\n\nIf you're experiencing a medical emergency:\n\n1. **Call Emergency Services**: 911 (US) or your local emergency number\n2. **Go to the nearest emergency room**\n3. **Do not wait** for online advice\n\nFor non-emergency questions, I'm here to help. What's your situation?",
  
  general: "I'm here to help with your healthcare needs! I can assist with:\n\n• **General health questions**\n• **Appointment scheduling guidance**\n• **Healthcare information**\n• **Wellness tips**\n\nWhat would you like to know more about?",
  
  fallback: "I apologize, but I'm experiencing some technical difficulties with my AI responses. However, I can still help you with:\n\n• Basic healthcare guidance\n• Appointment booking information\n• General medical information\n• Emergency protocols\n\nPlease let me know how I can assist you, or contact our support team for immediate help."
};

// Generate contextual prompt for Gemini
const generateContextualPrompt = (userMessage, context) => {
  const basePrompt = `You are Zeecare AI, a professional healthcare assistant. You provide helpful, accurate, and safe medical guidance while always recommending professional medical consultation for serious concerns.

User Message: "${userMessage}"
Current Context: ${context.currentFlow} - Step ${context.step}

Please provide a helpful, professional response that:
1. Addresses the user's immediate concern
2. Provides safe, general guidance
3. Recommends professional consultation when appropriate
4. Maintains a caring, professional tone
5. Stays within healthcare assistant scope
6. Uses markdown formatting for better readability
7. Is conversational and helpful

Response:`;

  return basePrompt;
};

// Manage flow state transitions
const manageFlowState = (currentFlow, currentStep, userMessage) => {
  if (!FLOW_CONFIGS[currentFlow]) {
    return { currentFlow: "General", step: 1, data: {} };
  }

  const flow = FLOW_CONFIGS[currentFlow];
  const nextStep = Math.min(currentStep + 1, flow.steps.length);
  
  return {
    currentFlow,
    step: nextStep,
    data: { ...currentFlow.data, lastMessage: userMessage }
  };
};

// Main chat endpoint
export const chatWithAI = catchAsyncErrors(async (req, res, next) => {
  const { message, userId, userType } = req.body;

  if (!message || !userId) {
    return res.status(400).json({
      success: false,
      message: "Message and userId are required"
    });
  }

  try {
    // Find or create chat session
    let session = await ChatSession.findActiveSession(userId);
    
    if (!session) {
      session = await ChatSession.createSession(userId, userType);
    }

    // Add user message to session
    await session.addMessage("user", message);

    let aiResponse = "";
    let updatedContext = session.context;

    // Check if we have Gemini API access
    if (model && genAI) {
      try {
        console.log("🤖 Using Gemini AI for response...");
        
        // Use Gemini API for intelligent responses
        const prompt = generateContextualPrompt(message, session.context);
        const result = await model.generateContent(prompt);
        aiResponse = result.response.text();
        
        console.log("✅ Gemini AI response received successfully");
        
        // Update context based on user message
        if (message.toLowerCase().includes("appointment") || message.toLowerCase().includes("book")) {
          updatedContext = manageFlowState("Appointment", 1, message);
        } else if (message.toLowerCase().includes("symptom") || message.toLowerCase().includes("pain")) {
          updatedContext = manageFlowState("Symptoms", 1, message);
        } else if (message.toLowerCase().includes("prescription") || message.toLowerCase().includes("medication")) {
          updatedContext = manageFlowState("Prescription", 1, message);
        } else if (message.toLowerCase().includes("emergency") || message.toLowerCase().includes("urgent")) {
          updatedContext = manageFlowState("Emergency", 1, message);
        } else {
          updatedContext = { currentFlow: "General", step: 1, data: {} };
        }
      } catch (error) {
        console.error("❌ Gemini AI Error:", error.message);
        // Fall back to rule-based responses
        aiResponse = getFallbackResponse(message);
      }
    } else {
      console.log("⚠️ Using fallback responses - Gemini AI not available");
      // Use fallback responses when Gemini API is not available
      aiResponse = getFallbackResponse(message);
    }

    // Update session context
    await session.updateContext(updatedContext);

    // Add AI response to session
    await session.addMessage("assistant", aiResponse);

    res.status(200).json({
      success: true,
      message: aiResponse,
      context: updatedContext,
      sessionId: session.sessionId,
      aiSource: model && genAI ? "Gemini AI" : "Fallback System"
    });

  } catch (error) {
    console.error("❌ AI Chat Error:", error);
    
    // Provide fallback response even on errors
    const fallbackResponse = getFallbackResponse(message);
    
    res.status(200).json({
      success: true,
      message: fallbackResponse,
      context: { currentFlow: "General", step: 1, data: {} },
      note: "Using fallback response due to technical issues",
      aiSource: "Fallback System"
    });
  }
});

// Get fallback response based on user message
const getFallbackResponse = (message) => {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes("hello") || lowerMessage.includes("hi") || lowerMessage.includes("start")) {
    return FALLBACK_RESPONSES.greeting;
  } else if (lowerMessage.includes("appointment") || lowerMessage.includes("book") || lowerMessage.includes("schedule")) {
    return FALLBACK_RESPONSES.appointment;
  } else if (lowerMessage.includes("symptom") || lowerMessage.includes("pain") || lowerMessage.includes("feel")) {
    return FALLBACK_RESPONSES.symptoms;
  } else if (lowerMessage.includes("prescription") || lowerMessage.includes("medication") || lowerMessage.includes("medicine")) {
    return FALLBACK_RESPONSES.prescription;
  } else if (lowerMessage.includes("emergency") || lowerMessage.includes("urgent") || lowerMessage.includes("help")) {
    return FALLBACK_RESPONSES.emergency;
  } else if (lowerMessage.includes("health") || lowerMessage.includes("care") || lowerMessage.includes("doctor")) {
    return FALLBACK_RESPONSES.general;
  } else {
    return FALLBACK_RESPONSES.fallback;
  }
};

// Get chat session
export const getChatSession = catchAsyncErrors(async (req, res, next) => {
  const { userId } = req.params;

  try {
    let session = await ChatSession.findActiveSession(userId);
    
    if (!session) {
      session = await ChatSession.createSession(userId, "Patient");
    }

    const conversationHistory = session.getConversationHistory();

    res.status(200).json({
      success: true,
      session: {
        sessionId: session.sessionId,
        context: session.context,
        status: session.status
      },
      conversationHistory
    });

  } catch (error) {
    console.error("Error getting chat session:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get chat session"
    });
  }
});

// Clear chat session
export const clearChatSession = catchAsyncErrors(async (req, res, next) => {
  const { userId } = req.params;

  try {
    const session = await ChatSession.findActiveSession(userId);
    
    if (session) {
      await session.clearContext();
    }

    res.status(200).json({
      success: true,
      message: "Chat session cleared successfully"
    });

  } catch (error) {
    console.error("Error clearing chat session:", error);
    res.status(500).json({
      success: false,
      message: "Failed to clear chat session"
    });
  }
});

// Get chat analytics
export const getChatAnalytics = catchAsyncErrors(async (req, res, next) => {
  const { userId } = req.params;

  try {
    const session = await ChatSession.findActiveSession(userId);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: "No active chat session found"
      });
    }

    res.status(200).json({
      success: true,
      analytics: {
        totalMessages: session.metadata.totalMessages,
        sessionDuration: session.metadata.sessionDuration,
        lastActivity: session.metadata.lastActivity,
        currentFlow: session.context.currentFlow
      }
    });

  } catch (error) {
    console.error("Error getting chat analytics:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get chat analytics"
    });
  }
});

// AI health check
export const aiHealthCheck = catchAsyncErrors(async (req, res, next) => {
  const hasApiKey = !!genAI;
  const hasGemini = !!model;
  
  res.status(200).json({
    success: hasApiKey && hasGemini,
    message: hasApiKey && hasGemini 
      ? "AI service is operational with Gemini API" 
      : "AI service is experiencing issues",
    details: {
      hasApiKey,
      hasGemini,
      status: hasApiKey && hasGemini ? "operational" : "limited",
      aiProvider: "Google Gemini 1.5 Flash"
    },
    timestamp: new Date().toISOString()
  });
});
