import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { toast } from "react-toastify";
import { 
  BiBot, 
  BiSend, 
  BiX, 
  BiMinus, 
  BiExpand, 
  BiMessageRounded,
  BiMicrophone,
  BiMicrophoneOff,
  BiBrain,
  BiHeart,
  BiCalendar,
  BiUser,
  BiTime
} from "react-icons/bi";
import "./AIChatWidget.css";

const AIChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [context, setContext] = useState({
    currentFlow: "General",
    step: 1,
    data: {},
    isComplete: false,
  });

  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const recognitionRef = useRef(null);

  // Generate a temporary user ID (in production, this would come from auth)
  const userId = "temp_user_" + Math.random().toString(36).substring(2, 8);

  // Initialize chat session
  useEffect(() => {
    if (isOpen) {
      initializeChatSession();
    }
  }, [isOpen]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        toast.error('Speech recognition failed. Please try typing instead.');
      };
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const initializeChatSession = async () => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/v1/telemedicine/chat/session/${userId}`
      );
      
      if (response.data.success) {
        const { session, conversationHistory } = response.data;
        setSessionId(session.sessionId);
        setContext(session.context);
        
        if (conversationHistory && conversationHistory.length > 0) {
          setMessages(conversationHistory);
        } else {
          // Add welcome message
          setMessages([
            {
              role: "assistant",
              content: "👋 Hello! I'm Zeecare AI, your intelligent healthcare assistant. I can help you with:\n\n• **Symptom Analysis** - Describe your symptoms for guidance\n• **Appointment Booking** - Schedule consultations with doctors\n• **Health Information** - Get reliable medical advice\n• **Emergency Guidance** - Immediate health support\n\nHow can I assist you today?",
              timestamp: new Date(),
            }
          ]);
        }
      }
    } catch (error) {
      console.error("Error initializing chat session:", error);
      // Fallback welcome message
      setMessages([
        {
          role: "assistant",
          content: "👋 Hello! I'm Zeecare AI, your intelligent healthcare assistant. I can help you with:\n\n• **Symptom Analysis** - Describe your symptoms for guidance\n• **Appointment Booking** - Schedule consultations with doctors\n• **Health Information** - Get reliable medical advice\n• **Emergency Guidance** - Immediate health support\n\nHow can I assist you today?",
          timestamp: new Date(),
        }
      ]);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      role: "user",
      content: inputMessage,
      timestamp: new Date(),
    };

    // Add user message immediately
    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/v1/telemedicine/chat",
        {
          message: inputMessage,
          userId,
          userType: "Patient"
        }
      );

      if (response.data.success) {
        const aiMessage = {
          role: "assistant",
          content: response.data.message,
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, aiMessage]);
        setContext(response.data.context);
        
        // Auto-expand if this is a multi-step flow
        if (response.data.context.currentFlow !== "General" && !isExpanded) {
          setIsExpanded(true);
        }
      }
    } catch (error) {
      console.error("Error sending message:", error);
      
      // Add error message
      const errorMessage = {
        role: "assistant",
        content: "I apologize, but I'm experiencing some technical difficulties. Please try again in a moment, or contact our support team for immediate assistance.",
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
      toast.error("Failed to get AI response");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      toast.error('Speech recognition not supported in your browser');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
      toast.info('Listening... Speak now');
    }
  };

  const clearChat = async () => {
    try {
      await axios.delete(
        `http://localhost:5000/api/v1/telemedicine/chat/session/${userId}`
      );
      
      setMessages([
        {
          role: "assistant",
          content: "👋 Hello! I'm Zeecare AI, your intelligent healthcare assistant. I can help you with:\n\n• **Symptom Analysis** - Describe your symptoms for guidance\n• **Appointment Booking** - Schedule consultations with doctors\n• **Health Information** - Get reliable medical advice\n• **Emergency Guidance** - Immediate health support\n\nHow can I assist you today?",
          timestamp: new Date(),
        }
      ]);
      setContext({
        currentFlow: "General",
        step: 1,
        data: {},
        isComplete: false,
      });
      
      toast.success("Chat history cleared");
    } catch (error) {
      console.error("Error clearing chat:", error);
      toast.error("Failed to clear chat history");
    }
  };

  const formatMessage = (content) => {
    // Convert markdown-like formatting to HTML
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>')
      .replace(/•/g, '•');
  };

  const getFlowIndicator = () => {
    if (context.currentFlow === "General") return null;
    
    return (
      <motion.div 
        className="flow-indicator"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flow-badge">
          <BiBrain /> {context.currentFlow} - Step {context.step}
        </div>
        <div className="flow-progress">
          <motion.div 
            className="flow-progress-bar" 
            initial={{ width: 0 }}
            animate={{ width: `${(context.step / 5) * 100}%` }}
            transition={{ duration: 0.5, delay: 0.2 }}
          ></motion.div>
        </div>
      </motion.div>
    );
  };

  const getQuickActions = () => {
    const actions = [
      { 
        label: "Book Appointment", 
        flow: "Appointment",
        icon: <BiCalendar />,
        color: "#667eea"
      },
      { 
        label: "Check Symptoms", 
        flow: "Symptoms",
        icon: <BiHeart />,
        color: "#f093fb"
      },
      { 
        label: "Get Prescription", 
        flow: "Prescription",
        icon: <BiUser />,
        color: "#4facfe"
      },
      { 
        label: "Emergency Help", 
        flow: "Emergency",
        icon: <BiTime />,
        color: "#ff6b6b"
      },
    ];

    return (
      <motion.div 
        className="quick-actions"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p>Quick Actions:</p>
        <div className="action-buttons">
          {actions.map((action, index) => (
            <motion.button
              key={action.flow}
              className="action-btn"
              style={{ '--action-color': action.color }}
              onClick={() => {
                setInputMessage(`I want to ${action.label.toLowerCase()}`);
                // Auto-send the message
                setTimeout(() => {
                  const event = { preventDefault: () => {} };
                  setInputMessage(`I want to ${action.label.toLowerCase()}`);
                  sendMessage(event);
                }, 100);
              }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <span className="action-icon">{action.icon}</span>
              {action.label}
            </motion.button>
          ))}
        </div>
      </motion.div>
    );
  };

  const renderMessage = (message, index) => {
    const isUser = message.role === "user";
    const formattedContent = formatMessage(message.content);
    
    return (
      <motion.div
        key={index}
        className={`message ${isUser ? "user-message" : "ai-message"}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.1 }}
      >
        <div className="message-avatar">
          {isUser ? (
            <div className="user-avatar">👤</div>
          ) : (
            <div className="ai-avatar">
              <BiBot />
            </div>
          )}
        </div>
        <div className="message-content">
          <div 
            className="message-text"
            dangerouslySetInnerHTML={{ __html: formattedContent }}
          />
          <div className="message-time">
            {new Date(message.timestamp).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </div>
        </div>
      </motion.div>
    );
  };

  if (!isOpen) {
    return (
      <motion.div 
        className="chat-widget-trigger" 
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <BiMessageRounded />
        <span>AI Health Assistant</span>
        <div className="pulse-dot"></div>
      </motion.div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div 
        className={`chat-widget ${isMinimized ? 'minimized' : ''} ${isExpanded ? 'expanded' : ''}`}
        initial={{ opacity: 0, scale: 0.8, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8, y: 20 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <motion.div 
          className="chat-header"
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="chat-title">
            <BiBot className="bot-icon" />
            <span>Zeecare AI Assistant</span>
            {getFlowIndicator()}
          </div>
          <div className="chat-controls">
            <motion.button
              className="control-btn"
              onClick={() => setIsMinimized(!isMinimized)}
              title={isMinimized ? "Restore" : "Minimize"}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <BiMinus />
            </motion.button>
            <motion.button
              className="control-btn"
              onClick={() => setIsExpanded(!isExpanded)}
              title={isExpanded ? "Collapse" : "Expand"}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <BiExpand />
            </motion.button>
            <motion.button
              className="control-btn"
              onClick={() => setIsOpen(false)}
              title="Close"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <BiX />
            </motion.button>
          </div>
        </motion.div>

        {/* Chat Body */}
        <motion.div 
          className="chat-body" 
          ref={chatContainerRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <div className="messages-container">
            {messages.map((message, index) => renderMessage(message, index))}
            
            {isLoading && (
              <motion.div 
                className="message ai-message"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="message-avatar">
                  <div className="ai-avatar">
                    <BiBot />
                  </div>
                </div>
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </motion.div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          {messages.length === 1 && !isLoading && getQuickActions()}

          {/* Chat Actions */}
          <div className="chat-actions">
            <motion.button 
              className="clear-btn" 
              onClick={clearChat}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Clear Chat
            </motion.button>
          </div>
        </motion.div>

        {/* Input Area */}
        <motion.div 
          className="chat-input"
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <form onSubmit={sendMessage}>
            <div className="input-container">
              <motion.button
                type="button"
                className={`voice-btn ${isListening ? 'listening' : ''}`}
                onClick={toggleVoiceInput}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                title={isListening ? "Stop listening" : "Voice input"}
              >
                {isListening ? <BiMicrophoneOff /> : <BiMicrophone />}
              </motion.button>
              
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Type your message here..."
                className="message-input"
                disabled={isLoading}
              />
              
              <motion.button
                type="submit"
                className="send-btn"
                disabled={!inputMessage.trim() || isLoading}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <BiSend />
              </motion.button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AIChatWidget;
