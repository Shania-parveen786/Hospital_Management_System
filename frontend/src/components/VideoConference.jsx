import React, { useState, useRef, useEffect } from "react";
import "./VideoConference.css";

const VideoConference = ({ isOpen, onClose, appointmentData }) => {
  const [isConnecting, setIsConnecting] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [participants, setParticipants] = useState([
    { id: 1, name: "Dr. Smith", role: "Doctor", isSpeaking: false, isVideoOn: true },
    { id: 2, name: "You", role: "Patient", isSpeaking: true, isVideoOn: true }
  ]);

  const videoRef = useRef(null);
  const localVideoRef = useRef(null);
  const durationInterval = useRef(null);

  useEffect(() => {
    if (isOpen) {
      startConnection();
      startDurationTimer();
    }

    return () => {
      if (durationInterval.current) {
        clearInterval(durationInterval.current);
      }
    };
  }, [isOpen]);

  const startConnection = () => {
    // Simulate connection process
    setTimeout(() => {
      setIsConnecting(false);
      setIsConnected(true);
    }, 3000);
  };

  const startDurationTimer = () => {
    durationInterval.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn);
  };

  const toggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
  };

  const endCall = () => {
    if (durationInterval.current) {
      clearInterval(durationInterval.current);
    }
    onClose();
  };

  const handleParticipantClick = (participantId) => {
    setParticipants(prev => 
      prev.map(p => ({
        ...p,
        isSpeaking: p.id === participantId
      }))
    );
  };

  if (!isOpen) return null;

  return (
    <div className="video-conference-overlay">
      <div className="video-conference-container">
        {/* Header */}
        <div className="conference-header">
          <div className="call-info">
            <div className="call-status">
              <span className={`status-indicator ${isConnected ? 'connected' : 'connecting'}`}></span>
              <span className="status-text">
                {isConnecting ? 'Connecting...' : 'Connected'}
              </span>
            </div>
            <div className="call-duration">
              {formatDuration(callDuration)}
            </div>
          </div>
          <button className="close-button" onClick={onClose}>
            <span>×</span>
          </button>
        </div>

        {/* Main Video Area */}
        <div className="video-main-area">
          {isConnecting ? (
            <div className="connecting-screen">
              <div className="connecting-animation">
                <div className="pulse-ring"></div>
                <div className="pulse-ring"></div>
                <div className="pulse-ring"></div>
              </div>
              <h3>Connecting to Dr. {appointmentData?.doctorType || 'Smith'}</h3>
              <p>Please wait while we establish your secure connection...</p>
            </div>
          ) : (
            <>
              {/* Main Video */}
              <div className="main-video-container">
                <div className="main-video">
                  <div className="video-placeholder main">
                    <span className="participant-name">Dr. {appointmentData?.doctorType || 'Smith'}</span>
                    <div className="video-icon">👨‍⚕️</div>
                  </div>
                  {participants[0].isSpeaking && (
                    <div className="speaking-indicator">
                      <div className="speaking-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Participants Grid */}
              <div className="participants-grid">
                {participants.map((participant) => (
                  <div 
                    key={participant.id}
                    className={`participant-video ${participant.isSpeaking ? 'speaking' : ''}`}
                    onClick={() => handleParticipantClick(participant.id)}
                  >
                    <div className="video-placeholder">
                      <div className="video-icon">
                        {participant.role === 'Doctor' ? '👨‍⚕️' : '👤'}
                      </div>
                      <span className="participant-name">{participant.name}</span>
                      <span className="participant-role">{participant.role}</span>
                    </div>
                    {!participant.isVideoOn && (
                      <div className="video-off-overlay">
                        <span>📹</span>
                      </div>
                    )}
                    {participant.isSpeaking && (
                      <div className="speaking-indicator">
                        <div className="speaking-dots">
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Controls */}
        <div className="conference-controls">
          <div className="control-group">
            <button 
              className={`control-button ${isMuted ? 'active' : ''}`}
              onClick={toggleMute}
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? '🔇' : '🎤'}
            </button>
            <button 
              className={`control-button ${!isVideoOn ? 'active' : ''}`}
              onClick={toggleVideo}
              title={isVideoOn ? 'Turn off video' : 'Turn on video'}
            >
              {isVideoOn ? '📹' : '📵'}
            </button>
            <button 
              className={`control-button ${isScreenSharing ? 'active' : ''}`}
              onClick={toggleScreenShare}
              title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
            >
              {isScreenSharing ? '🖥️' : '💻'}
            </button>
          </div>

          <div className="control-group">
            <button className="control-button secondary" title="Chat">
              💬
            </button>
            <button className="control-button secondary" title="Record">
              ⏺️
            </button>
            <button className="control-button secondary" title="Settings">
              ⚙️
            </button>
          </div>

          <div className="control-group">
            <button 
              className="control-button end-call"
              onClick={endCall}
              title="End call"
            >
              📞
            </button>
          </div>
        </div>

        {/* Call Features */}
        <div className="call-features">
          <div className="feature-item">
            <span className="feature-icon">🔒</span>
            <span className="feature-text">End-to-end encrypted</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">📱</span>
            <span className="feature-text">HD Quality</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🌐</span>
            <span className="feature-text">Stable connection</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoConference;
