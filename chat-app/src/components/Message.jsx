import React, { useState, useRef, useEffect } from "react";
import "./Message.css";
import { useAuth } from "../contexts/AuthContext";
import { pinMessage } from "../services/rocketchat";
import { toast } from "react-toastify"

const Message = ({ message, isOwn }) => {
  const { authToken, userId } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const messageRef = useRef(null);

  const handlePin = async () => {
    const result = await pinMessage(message._id, authToken, userId);
    if (result.success) {
      toast.success("📌 Message pinned successfully!");
    } else {
      toast.error("Failed to pin message: " + result.error);
    }
    setShowMenu(false);
  };

  const handleStar = () => {
    toast.info("⭐ Star message clicked (API can be added later)");
    setShowMenu(false);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Close menu if clicked outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (messageRef.current && !messageRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      ref={messageRef}
      className={`message-container ${isOwn ? "own" : "other"}`}
    >
      <div className="message-bubble">
        <div className="message-header">
          <span className="sender-name">
            {message.u?.name || message.u?.username || "Unknown User"}
          </span>
          <span className="message-time">{formatTime(message.ts)}</span>
        </div>

        <div className="message-content">{message.msg}</div>

        {/* Three dots button */}
        <button
          className="three-dots"
          onClick={() => setShowMenu((prev) => !prev)}
        >
          ⋮
        </button>

        {/* Modal beside message */}
        {showMenu && (
          <div className={`message-modal ${isOwn ? "own-modal" : "other-modal"}`}>
            <button onClick={handlePin}>📌 Pin </button>
            <button onClick={handleStar}>⭐ Star </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Message;
