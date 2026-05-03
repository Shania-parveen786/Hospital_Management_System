import React, { useEffect, useState } from "react";
import { getSocket } from "../socket";

const NotificationBell = () => {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);

  useEffect(() => {
    console.log("🔔 NotificationBell: Setting up socket listeners...");
    const socket = getSocket();
    
    const onNotify = ({ notification }) => {
      console.log("🔔 NotificationBell: Received notification:", notification);
      setItems((prev) => [{ id: Date.now(), ...notification }, ...prev].slice(0, 20));
      setCount((c) => c + 1);
    };
    
    socket.on("notification", onNotify);
    console.log("🔔 NotificationBell: Socket listeners set up successfully");
    
    return () => {
      console.log("🔔 NotificationBell: Cleaning up socket listeners");
      socket.off("notification", onNotify);
    };
  }, []);

  const handleClick = () => {
    console.log("🔔 NotificationBell: Bell clicked, current count:", count);
    setOpen(!open);
    setCount(0);
  };

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={handleClick}
        style={{
          background: "transparent",
          border: "none",
          cursor: "pointer",
          position: "relative",
          fontSize: 18,
        }}
        aria-label="Notifications"
        title="Notifications"
      >
        🔔
        {count > 0 && (
          <span style={{
            position: "absolute",
            top: -6,
            right: -6,
            background: "#e11d48",
            color: "#fff",
            borderRadius: 9999,
            padding: "2px 6px",
            fontSize: 10,
          }}>{count}</span>
        )}
      </button>
      {open && (
        <div style={{
          position: "absolute",
          right: 0,
          marginTop: 8,
          width: 280,
          maxHeight: 320,
          overflowY: "auto",
          background: "#fff",
          border: "1px solid #eee",
          borderRadius: 8,
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          zIndex: 50,
        }}>
          {items.length === 0 ? (
            <div style={{ padding: 12, color: "#666" }}>No notifications</div>
          ) : (
            items.map((n) => (
              <div key={n.id} style={{ padding: 12, borderBottom: "1px solid #f3f3f3" }}>
                <div style={{ fontWeight: 600 }}>{n.title || "Notification"}</div>
                <div style={{ fontSize: 12, color: "#555" }}>{n.body || ""}</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
