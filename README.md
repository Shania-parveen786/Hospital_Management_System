# 🏥 Zeecare - Modern Hospital Management System

A comprehensive, modern hospital management system built with the MERN stack, featuring telemedicine capabilities, AI-powered chat assistance, and real-time communication.

## ✨ Features

### 🎯 Core Features
- **User Management**: Patient, Doctor, and Admin roles
- **Appointment System**: Traditional and telemedicine appointments
- **Real-time Notifications**: Socket.IO powered notifications
- **Video Consultation**: WebRTC-based video calls
- **AI Chat Assistant**: Gemini API-powered healthcare assistant
- **Modern Dark UI**: Responsive design with glassmorphism effects

### 🚀 Telemedicine Module
- **Multi-step Appointment Booking**: Guided appointment creation
- **Doctor Availability**: Real-time slot management
- **Video Consultation**: Jitsi Meet integration
- **Prescription Management**: Digital prescription upload/download
- **Payment Integration**: Multiple payment methods support

### 🤖 AI Chat System
- **Gemini API Integration**: Powered by Google's latest AI model
- **Agentic Flow**: Multi-step conversation management
- **Context Awareness**: Maintains conversation state
- **Quick Actions**: Pre-defined healthcare workflows
- **Markdown Support**: Rich text formatting

## 🛠️ Tech Stack

### Backend
- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose**
- **Socket.IO** (Real-time communication)
- **JWT** (Authentication)
- **Google Generative AI** (Gemini API)
- **Cloudinary** (File uploads)

### Frontend
- **React 18** + **Vite**
- **Tailwind CSS** + **Custom CSS**
- **Socket.IO Client**
- **Axios** (HTTP client)
- **React Router DOM**
- **React Toastify**

### Dashboard
- **React 18** + **Vite**
- **Modern Dark Theme**
- **Responsive Design**
- **Real-time Updates**

## 📁 Project Structure

```
HOSPITAL MANAGEMENT SYSTEM/
├── backend/                    # Backend API server
│   ├── controller/            # Business logic controllers
│   ├── models/                # MongoDB schemas
│   ├── router/                # API routes
│   ├── middlewares/           # Custom middlewares
│   ├── utils/                 # Utility functions
│   └── server.js              # Main server file
├── frontend/                   # Patient-facing frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── Pages/             # Page components
│   │   └── socket.js          # Socket.IO client
├── dashboard/                  # Admin/Doctor dashboard
│   ├── src/
│   │   ├── components/        # Dashboard components
│   │   └── socket.js          # Dashboard Socket.IO client
└── README.md                   # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB 6+
- Google Gemini API key

### 1. Clone & Install
```bash
git clone <repository-url>
cd "HOSPITAL MANAGEMENT SYSTEM"

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Install dashboard dependencies
cd ../dashboard
npm install
```

### 2. Environment Setup
Create `.env` file in the backend directory:

```env
FRONTEND_URL_ONE=http://localhost:5173
FRONTEND_URL_TWO=http://localhost:5174
PORT=5000
JWT_SECRET=your_jwt_secret_key_here
COOKIE_EXPIRE=5
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Get Gemini API Key
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your `.env` file

### 4. Start Services
```bash
# Terminal 1: Start Backend
cd backend
npm start

# Terminal 2: Start Frontend
cd frontend
npm run dev

# Terminal 3: Start Dashboard
cd dashboard
npm run dev
```

### 5. Access URLs
- **Frontend**: http://localhost:5173
- **Dashboard**: http://localhost:5174
- **Backend API**: http://localhost:5000

## 🔐 Default Admin Credentials
- **Email**: `admin@hospital.com`
- **Password**: `admin123`
- **Role**: Admin

## 📱 Key Components

### TelemedicineAppointment
Multi-step appointment booking with:
- Doctor selection
- Date/time slot availability
- Patient information collection
- Medical history input
- Confirmation workflow

### AIChatWidget
Intelligent healthcare assistant featuring:
- Floating chat interface
- Multi-step conversation flows
- Quick action buttons
- Context-aware responses
- Markdown message formatting

### VideoConsult
WebRTC video consultation with:
- Real-time video/audio
- Screen sharing
- Chat during calls
- Call history
- Prescription management

## 🔌 API Endpoints

### Telemedicine Routes
```
POST   /api/v1/telemedicine/appointment/book          # Book appointment
GET    /api/v1/telemedicine/appointment/pending       # Get pending appointments
PUT    /api/v1/telemedicine/appointment/:id/confirm   # Confirm appointment
PUT    /api/v1/telemedicine/appointment/:id/start     # Start consultation
PUT    /api/v1/telemedicine/appointment/:id/end       # End consultation
GET    /api/v1/telemedicine/appointment/slots/:doctor/:date  # Get available slots
```

### AI Chat Routes
```
POST   /api/v1/telemedicine/chat                      # Send message to AI
GET    /api/v1/telemedicine/chat/session/:userId      # Get chat session
DELETE /api/v1/telemedicine/chat/session/:userId      # Clear chat history
GET    /api/v1/telemedicine/chat/analytics/:userId    # Get chat analytics
GET    /api/v1/telemedicine/chat/health               # AI service health check
```

## 🎨 UI/UX Features

### Modern Dark Theme
- Gradient backgrounds
- Glassmorphism effects
- Smooth animations
- Responsive design
- Accessibility features

### Interactive Elements
- Hover effects
- Loading states
- Toast notifications
- Progress indicators
- Smooth transitions

## 🔒 Security Features

- JWT token authentication
- Password hashing (bcrypt)
- CORS protection
- Input validation
- Rate limiting
- Secure file uploads

## 📊 Database Schemas

### Appointment Schema
Comprehensive appointment management with:
- Patient information
- Doctor details
- Appointment status tracking
- Consultation notes
- Prescription data
- Payment information
- Communication history

### Chat Session Schema
AI chat management with:
- User context tracking
- Conversation history
- Flow state management
- Session analytics
- Metadata storage

## 🚀 Deployment

### Backend Deployment
```bash
# Build and deploy
npm run build
npm start
```

### Frontend Deployment
```bash
# Build for production
npm run build

# Deploy to Netlify/Vercel
# Upload dist/ folder contents
```

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_production_jwt_secret
GEMINI_API_KEY=your_production_gemini_key
FRONTEND_URL_ONE=https://yourdomain.com
FRONTEND_URL_TWO=https://dashboard.yourdomain.com
```

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📈 Performance Optimization

- Database indexing
- Caching strategies
- Lazy loading
- Image optimization
- Bundle splitting
- CDN integration

## 🔧 Customization

### Adding New AI Flows
1. Update `FLOW_CONFIGS` in `aiChatController.js`
2. Add new flow steps and prompts
3. Implement flow logic in `manageFlowState`
4. Update frontend quick actions

### Custom Appointment Types
1. Modify `appointmentSchema.js`
2. Add new consultation types
3. Update booking flow
4. Extend video integration

## 🐛 Troubleshooting

### Common Issues

**Backend won't start**
- Check MongoDB connection
- Verify environment variables
- Check port availability

**AI Chat not working**
- Verify Gemini API key
- Check API quota limits
- Review network connectivity

**Video calls failing**
- Check WebRTC support
- Verify STUN/TURN servers
- Review firewall settings

### Debug Mode
Enable debug logging:
```bash
DEBUG=* npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests
5. Submit pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Google Gemini API for AI capabilities
- Socket.IO for real-time features
- Jitsi Meet for video consultation
- React and Node.js communities

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review troubleshooting guide

---

**Built with ❤️ for modern healthcare management**
