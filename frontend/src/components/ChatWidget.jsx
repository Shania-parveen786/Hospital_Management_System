import React, { useEffect, useRef, useState } from "react";
import { getSocket } from "../socket";

const ChatWidget = ({ user }) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    const socket = getSocket();
    const onMsg = (payload) => {
      setMessages((prev) => [...prev, { ...payload, direction: "in" }]);
    };
    socket.on("chat:message", onMsg);
    return () => socket.off("chat:message", onMsg);
  }, []);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, open]);

  const send = () => {
    const socket = getSocket();
    if (!text.trim()) return;
    const toUserId = "admin"; // placeholder routing, replace with selected doctor/admin id
    socket.emit("chat:message", { toUserId, message: text, fromUserId: user?._id });
    setMessages((prev) => [...prev, { message: text, direction: "out", sentAt: Date.now() }]);
    setText("");
  };

  return (
    <div style={{ position: "fixed", right: 20, bottom: 20, zIndex: 40 }}>
      {!open && (
        <button onClick={() => setOpen(true)} style={{ padding: "10px 14px", borderRadius: 9999, background: "#2563eb", color: "#fff", border: 0 }}>Chat</button>
      )}
      {open && (
        <div style={{ width: 320, height: 420, background: "#fff", border: "1px solid #eaeaea", borderRadius: 12, boxShadow: "0 10px 30px rgba(0,0,0,0.1)", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: 10, borderBottom: "1px solid #f3f3f3", display: "flex", justifyContent: "space-between" }}>
            <strong>Support</strong>
            <button onClick={() => setOpen(false)} style={{ background: "transparent", border: 0, cursor: "pointer" }}>✕</button>
          </div>
          <div style={{ flex: 1, padding: 10, overflowY: "auto" }}>
            {messages.map((m, idx) => (
              <div key={idx} style={{ display: "flex", justifyContent: m.direction === "out" ? "flex-end" : "flex-start", marginBottom: 8 }}>
                <div style={{ maxWidth: "80%", background: m.direction === "out" ? "#2563eb" : "#f1f5f9", color: m.direction === "out" ? "#fff" : "#111", padding: "6px 10px", borderRadius: 10 }}>
                  {m.message}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div style={{ padding: 10, borderTop: "1px solid #f3f3f3", display: "flex", gap: 8 }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 8, padding: "8px 10px" }} />
            <button onClick={send} style={{ background: "#2563eb", color: "#fff", border: 0, borderRadius: 8, padding: "8px 12px" }}>Send</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatWidget;


