import React, { useEffect, useRef, useState } from "react";
import { getSocket } from "../socket";
import { toast } from "react-toastify";
import "./VideoConsult.css";

const VideoConsult = ({ user }) => {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const [incomingCalls, setIncomingCalls] = useState([]);
  const [activeCall, setActiveCall] = useState(null);
  const [mediaStream, setMediaStream] = useState(null);
  const [isCallActive, setIsCallActive] = useState(false);
  const [callHistory, setCallHistory] = useState([]);

  const rtcConfig = { 
    iceServers: [
      { urls: ["stun:stun.l.google.com:19302"] },
      { urls: ["stun:stun1.l.google.com:19302"] }
    ] 
  };

  useEffect(() => {
    const socket = getSocket();
    
    const onOffer = async ({ callId, fromUserId, offer }) => {
      console.log("📞 Incoming call from:", fromUserId);
      setIncomingCalls(prev => [...prev, { callId, fromUserId, offer, timestamp: Date.now() }]);
      toast.info(`Incoming call from patient ${fromUserId}`);
    };

    const onAnswer = async ({ fromUserId, callId, answer }) => {
      console.log("📞 Call answered by:", fromUserId);
      if (peerRef.current && activeCall?.callId === callId) {
        await peerRef.current.setRemoteDescription(new RTCSessionDescription(answer));
      }
    };

    const onIce = async ({ fromUserId, callId, candidate }) => {
      try {
        if (peerRef.current && activeCall?.callId === callId) {
          await peerRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        }
      } catch (error) {
        console.error("ICE candidate error:", error);
      }
    };

    const onEnd = ({ fromUserId, callId }) => {
      console.log("📞 Call ended by:", fromUserId);
      endCall();
      setCallHistory(prev => [...prev, {
        id: Date.now(),
        patientId: fromUserId,
        duration: activeCall ? Math.floor((Date.now() - activeCall.startTime) / 1000) : 0,
        timestamp: Date.now(),
        status: 'ended'
      }]);
    };

    socket.on("call:offer", onOffer);
    socket.on("call:answer", onAnswer);
    socket.on("call:ice-candidate", onIce);
    socket.on("call:end", onEnd);

    return () => {
      socket.off("call:offer", onOffer);
      socket.off("call:answer", onAnswer);
      socket.off("call:ice-candidate", onIce);
      socket.off("call:end", onEnd);
    };
  }, [activeCall]);

  const ensurePeer = async (socket, toUserId) => {
    if (peerRef.current) return peerRef.current;
    
    const peer = new RTCPeerConnection(rtcConfig);
    
    peer.onicecandidate = (event) => {
      if (event.candidate && activeCall) {
        socket.emit("call:ice-candidate", { 
          toUserId, 
          callId: activeCall.callId, 
          candidate: event.candidate 
        });
      }
    };

    peer.ontrack = (ev) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = ev.streams[0];
      }
    };

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      setMediaStream(stream);
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      
      stream.getTracks().forEach((track) => peer.addTrack(track, stream));
      peerRef.current = peer;
      return peer;
    } catch (error) {
      console.error("Media access error:", error);
      toast.error("Unable to access camera/microphone");
      return null;
    }
  };

  const acceptCall = async (call) => {
    try {
      const socket = getSocket();
      const peer = await ensurePeer(socket, call.fromUserId);
      
      if (!peer) return;

      await peer.setRemoteDescription(new RTCSessionDescription(call.offer));
      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);

      socket.emit("call:answer", { 
        toUserId: call.fromUserId, 
        callId: call.callId, 
        answer 
      });

      setActiveCall({
        callId: call.callId,
        patientId: call.fromUserId,
        startTime: Date.now()
      });
      setIsCallActive(true);
      setIncomingCalls(prev => prev.filter(c => c.callId !== call.callId));
      
      toast.success("Call accepted!");
    } catch (error) {
      console.error("Error accepting call:", error);
      toast.error("Failed to accept call");
    }
  };

  const rejectCall = (callId) => {
    setIncomingCalls(prev => prev.filter(c => c.callId !== callId));
    toast.info("Call rejected");
  };

  const endCall = () => {
    const socket = getSocket();
    if (activeCall) {
      socket.emit("call:end", { 
        toUserId: activeCall.patientId, 
        callId: activeCall.callId 
      });
    }

    if (peerRef.current) {
      peerRef.current.getSenders().forEach((sender) => {
        peerRef.current.removeTrack(sender);
      });
      peerRef.current.close();
      peerRef.current = null;
    }

    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
      setMediaStream(null);
    }

    setActiveCall(null);
    setIsCallActive(false);
    
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="video-consult-container">
      <div className="content-header">
        <h1 className="page-title">Video Consultation</h1>
        <div className="header-actions">
          {isCallActive && (
            <button onClick={endCall} className="btn btn-danger">
              📞 End Call
            </button>
          )}
        </div>
      </div>

      <div className="consult-grid">
        {/* Incoming Calls */}
        <div className="dashboard-card incoming-calls">
          <div className="card-header">
            <h3 className="card-title">Incoming Calls</h3>
            <span className="call-count">{incomingCalls.length}</span>
          </div>
          
          {incomingCalls.length === 0 ? (
            <div className="no-calls">
              <div className="no-calls-icon">📞</div>
              <p>No incoming calls</p>
            </div>
          ) : (
            <div className="calls-list">
              {incomingCalls.map((call) => (
                <div key={call.callId} className="call-item">
                  <div className="call-info">
                    <div className="caller-id">Patient: {call.fromUserId}</div>
                    <div className="call-time">
                      {new Date(call.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                  <div className="call-actions">
                    <button 
                      onClick={() => acceptCall(call)}
                      className="btn btn-primary btn-sm"
                    >
                      ✅ Accept
                    </button>
                    <button 
                      onClick={() => rejectCall(call.callId)}
                      className="btn btn-danger btn-sm"
                    >
                      ❌ Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Call */}
        {isCallActive && (
          <div className="dashboard-card active-call">
            <div className="card-header">
              <h3 className="card-title">Active Call</h3>
              <div className="call-duration">
                {activeCall && formatDuration(
                  Math.floor((Date.now() - activeCall.startTime) / 1000)
                )}
              </div>
            </div>
            
            <div className="video-grid">
              <div className="video-container">
                <div className="video-label">You</div>
                <video 
                  ref={localVideoRef} 
                  autoPlay 
                  muted 
                  playsInline 
                  className="video-element"
                />
              </div>
              <div className="video-container">
                <div className="video-label">Patient</div>
                <video 
                  ref={remoteVideoRef} 
                  autoPlay 
                  playsInline 
                  className="video-element"
                />
              </div>
            </div>
          </div>
        )}

        {/* Call History */}
        <div className="dashboard-card call-history">
          <div className="card-header">
            <h3 className="card-title">Call History</h3>
          </div>
          
          {callHistory.length === 0 ? (
            <div className="no-history">
              <div className="no-history-icon">📋</div>
              <p>No call history</p>
            </div>
          ) : (
            <div className="history-list">
              {callHistory.slice(0, 10).map((call) => (
                <div key={call.id} className="history-item">
                  <div className="history-info">
                    <div className="patient-id">Patient: {call.patientId}</div>
                    <div className="call-details">
                      <span className="duration">{formatDuration(call.duration)}</span>
                      <span className="timestamp">
                        {new Date(call.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="call-status">
                    <span className={`status-badge status-${call.status}`}>
                      {call.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoConsult;
