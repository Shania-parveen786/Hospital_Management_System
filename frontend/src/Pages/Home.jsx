import React, { useState, useEffect } from "react";
import "./Home.css";

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  // Auto-sliding hero
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Fade in effect
  useEffect(() => {
    setIsVisible(true);
  }, []);

  const heroSlides = [
    {
      title: "AI-Powered Healthcare",
      subtitle: "Experience the future of medicine with our intelligent healthcare assistant",
      image: "/hero.png",
      color: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
    },
    {
      title: "Telemedicine Excellence",
      subtitle: "Connect with top doctors from anywhere in the world",
      image: "/hero.png",
      color: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
    },
    {
      title: "24/7 Health Support",
      subtitle: "Get instant medical advice and support whenever you need it",
      image: "/hero.png",
      color: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
    }
  ];

  const features = [
    {
      icon: "🧠",
      title: "AI Health Assistant",
      description: "Get instant medical guidance powered by advanced AI technology",
      color: "#667eea"
    },
    {
      icon: "📹",
      title: "Video Consultations",
      description: "High-quality video calls with healthcare professionals",
      color: "#f093fb"
    },
    {
      icon: "🛡️",
      title: "Secure & Private",
      description: "Your health data is protected with enterprise-grade security",
      color: "#4facfe"
    },
    {
      icon: "❤️",
      title: "Personalized Care",
      description: "Tailored healthcare plans designed just for you",
      color: "#43e97b"
    }
  ];

  const stats = [
    { number: "50K+", label: "Happy Patients" },
    { number: "200+", label: "Expert Doctors" },
    { number: "24/7", label: "Support Available" },
    { number: "99.9%", label: "Uptime" }
  ];

  return (
    <div className={`home-page ${isVisible ? 'visible' : ''}`}>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="floating-shapes">
            <div className="shape shape-1"></div>
            <div className="shape shape-2"></div>
            <div className="shape shape-3"></div>
          </div>
        </div>

        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title slide-in-left">
              {heroSlides[currentSlide].title}
            </h1>
            
            <p className="hero-subtitle slide-in-left">
              {heroSlides[currentSlide].subtitle}
            </p>

            <div className="hero-buttons slide-in-left">
              <button className="btn btn-primary">
                Get Started
              </button>
              <button className="btn btn-secondary">
                Watch Demo
              </button>
            </div>
          </div>

          <div className="hero-visual slide-in-right">
            <div className="hero-image-container">
              <img src={heroSlides[currentSlide].image} alt="Healthcare" />
              <div 
                className="hero-image-overlay"
                style={{ background: heroSlides[currentSlide].color }}
              ></div>
            </div>
          </div>
        </div>

        <div className="hero-indicators">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              className={`indicator ${currentSlide === index ? 'active' : ''}`}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-header fade-in">
          <h2>Why Choose Zeecare?</h2>
          <p>Experience healthcare reimagined with cutting-edge technology</p>
        </div>

        <div className="features-grid">
          {features.map((feature, index) => (
            <div
              key={index}
              className="feature-card fade-in-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="feature-icon" style={{ color: feature.color }}>
                {feature.icon}
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="stats-container">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="stat-item scale-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="stat-number">{stat.number}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* AI Demo Section */}
      <section className="ai-demo-section">
        <div className="ai-demo-content">
          <div className="ai-demo-text fade-in-left">
            <h2>Meet Your AI Health Assistant</h2>
            <p>Powered by advanced AI technology, our healthcare assistant provides instant medical guidance, appointment booking, and symptom analysis.</p>
            <ul className="ai-features-list">
              <li>✅ Instant symptom analysis</li>
              <li>✅ Smart appointment scheduling</li>
              <li>✅ 24/7 medical guidance</li>
              <li>✅ Personalized health tips</li>
            </ul>
            <button className="btn btn-primary">
              Try AI Assistant
            </button>
          </div>
          
          <div className="ai-demo-visual fade-in-right">
            <div className="chat-demo">
              <div className="chat-header">
                <div className="chat-avatar">🤖</div>
                <div className="chat-status">Online</div>
              </div>
              <div className="chat-messages">
                <div className="message ai-message">
                  Hello! I'm your AI health assistant. How can I help you today?
                </div>
                <div className="message user-message">
                  I have a headache and fever
                </div>
                <div className="message ai-message">
                  I understand you're experiencing headache and fever. Let me ask a few questions to better assess your situation...
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content fade-in">
          <h2>Ready to Experience the Future of Healthcare?</h2>
          <p>Join thousands of patients who trust Zeecare for their healthcare needs</p>
          <div className="cta-buttons">
            <button className="btn btn-primary">Get Started Now</button>
            <button className="btn btn-outline">Schedule Demo</button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
