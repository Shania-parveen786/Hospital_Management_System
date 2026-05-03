import React, { useEffect, useRef, useState } from "react";
import { getSocket } from "../socket";

const rtcConfig = { iceServers: [{ urls: ["stun:stun.l.google.com:19302"] }] };

const Consult = ({ user }) => {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const [inCallWith, setInCallWith] = useState("");
  const [callId, setCallId] = useState("");
  const [mediaStream, setMediaStream] = useState(null);

  useEffect(() => {
    const socket = getSocket();
    const onOffer = async ({ callId, fromUserId, offer }) => {
      setInCallWith(fromUserId);
      setCallId(callId);
      await ensurePeer(socket, fromUserId);
      await peerRef.current.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await peerRef.current.createAnswer();
      await peerRef.current.setLocalDescription(answer);
      socket.emit("call:answer", { toUserId: fromUserId, callId, answer });
    };
    const onAnswer = async ({ fromUserId, callId, answer }) => {
      await peerRef.current?.setRemoteDescription(new RTCSessionDescription(answer));
    };
    const onIce = async ({ fromUserId, callId, candidate }) => {
      try { await peerRef.current?.addIceCandidate(new RTCIceCandidate(candidate)); } catch {}
    };
    const onEnd = () => { endCall(); };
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
  }, []);

  const ensurePeer = async (socket, toUserId) => {
    if (peerRef.current) return peerRef.current;
    const peer = new RTCPeerConnection(rtcConfig);
    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("call:ice-candidate", { toUserId, callId, candidate: event.candidate });
      }
    };
    peer.ontrack = (ev) => {
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = ev.streams[0];
    };
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    setMediaStream(stream);
    if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    stream.getTracks().forEach((t) => peer.addTrack(t, stream));
    peerRef.current = peer;
    return peer;
  };

  const startCall = async () => {
    const toUserId = inCallWith.trim();
    if (!toUserId) return;
    const socket = getSocket();
    await ensurePeer(socket, toUserId);
    const offer = await peerRef.current.createOffer();
    await peerRef.current.setLocalDescription(offer);
    socket.emit("call:initiate", { toUserId, offer });
  };

  const endCall = () => {
    const socket = getSocket();
    if (inCallWith && callId) socket.emit("call:end", { toUserId: inCallWith, callId });
    peerRef.current?.getSenders().forEach((s) => peerRef.current.removeTrack(s));
    peerRef.current?.close();
    peerRef.current = null;
    mediaStream?.getTracks().forEach((t) => t.stop());
    setMediaStream(null);
    setCallId("");
  };

  return (
    <div className="container" style={{ padding: 20 }}>
      <h2>Video Consultation</h2>
      <div style={{ display: "flex", gap: 20, marginTop: 10, alignItems: "center" }}>
        <input value={inCallWith} onChange={(e) => setInCallWith(e.target.value)} placeholder="Enter doctor/admin userId" style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: "8px 10px", width: 280 }} />
        <button onClick={startCall} className="btn">Start Call</button>
        <button onClick={endCall} className="btn" style={{ background: "#ef4444" }}>End</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 20 }}>
        <div>
          <div style={{ marginBottom: 6, fontWeight: 600 }}>You</div>
          <video ref={localVideoRef} autoPlay muted playsInline style={{ width: "100%", background: "#111", borderRadius: 12, minHeight: 220 }} />
        </div>
        <div>
          <div style={{ marginBottom: 6, fontWeight: 600 }}>Remote</div>
          <video ref={remoteVideoRef} autoPlay playsInline style={{ width: "100%", background: "#111", borderRadius: 12, minHeight: 220 }} />
        </div>
      </div>
    </div>
  );
};

export default Consult;


