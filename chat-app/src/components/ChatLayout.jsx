import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import {
  getRooms,
  getMessages,
  getUsersInRoom,
  getUsersStatus,
  getGroupMembers,
  getChannelMembers,
  getUsersPresence,
} from "../services/rocketchat";
import { FaUsers, FaRegCommentDots, FaEllipsisV } from "react-icons/fa";
import RoomList from "./RoomList";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import RoomCreation from "./RoomCreation";
import UserStatus, { StatusSelector } from "./UserStatus";
import RoomMembers from "./RoomMembers";
import "./ChatLayout.css";

const ChatLayout = () => {
  const {
    authToken,
    userId,
    user,
    logout,
    userStatus,
    userPresence,
    updateUserStatus,
  } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showRoomCreation, setShowRoomCreation] = useState(false);
  const [showStatusSelector, setShowStatusSelector] = useState(false);
  const [roomMembers, setRoomMembers] = useState([]);
  const [membersStatus, setMembersStatus] = useState({});
  const [showMembersPanel, setShowMembersPanel] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Load rooms on mount
  useEffect(() => {
    const loadRooms = async () => {
      if (!authToken || !userId) return;

      try {
        const result = await getRooms(authToken, userId);

        if (result.success) {
          setRooms(result.rooms);
          // Select the first room by default
          if (result.rooms.length > 0) {
            setCurrentRoom(result.rooms[0]);
          }
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError("Failed to load rooms");
      } finally {
        setLoading(false);
      }
    };

    loadRooms();
  }, [authToken, userId]);

  // Load messages when room changes
  useEffect(() => {
    const loadMessages = async () => {
      if (!currentRoom || !authToken || !userId) return;

      try {
        const result = await getMessages(currentRoom, authToken, userId);
        if (result.success) {
          setMessages(result.messages.reverse());
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError("Failed to load messages");
      }
    };

    loadMessages();
  }, [currentRoom, authToken, userId]);

  // Poll for new messages
  useEffect(() => {
    if (!currentRoom || !authToken || !userId) return;

    const pollMessages = async () => {
      try {
        const result = await getMessages(currentRoom, authToken, userId);
        if (result.success) {
          const newMessages = result.messages.reverse();
          setMessages((prevMessages) => {
            if (newMessages.length !== prevMessages.length) {
              return newMessages;
            }
            return prevMessages;
          });
        }
      } catch (err) {
        console.error("Error polling messages:", err);
      }
    };

    const interval = setInterval(pollMessages, 3000);
    return () => clearInterval(interval);
  }, [currentRoom, authToken, userId]);

  const handleViewMembers = async () => {
    if (!currentRoom || !authToken || !userId) return;

    try {
      let result;
      if (currentRoom.t === "p") {
        result = await getGroupMembers(currentRoom._id, authToken, userId);
      } else if (currentRoom.t === "c") {
        result = await getChannelMembers(currentRoom._id, authToken, userId);
      } else {
        console.error("Unknown room type:", currentRoom.t);
        return;
      }

      if (result.success) {
        const members = result.members;
        setRoomMembers(members);
        setShowMembersPanel(true);

        const memberIds = members.map((m) => m._id);

        const presenceResult = await getUsersPresence(
          memberIds,
          authToken,
          userId
        );

        const statusMap = {};
        if (presenceResult.success) {
          presenceResult.users.forEach((u) => {
            statusMap[u._id] = {
              presence: u.status || "offline",
              status: u.status || "offline",
            };
          });
        } else {
          members.forEach((m) => {
            statusMap[m._id] = { presence: "offline", status: "offline" };
          });
        }

        setMembersStatus(statusMap);
      } else {
        console.error(result.error);
      }
    } catch (err) {
      console.error("Failed to fetch members:", err);
    }
  };

  const handleRoomSelect = async (room) => {
    setCurrentRoom(room);
    setMessages([]);
  };

  const handleNewMessage = (message) => {
    setMessages((prevMessages) => [...prevMessages, message]);
  };

  const handleLogout = () => {
    logout();
  };

  const handleRoomCreated = (newRoom) => {
    // Add the new room to the rooms list
    setRooms((prevRooms) => [...prevRooms, newRoom]);
    // Select the new room
    setCurrentRoom(newRoom);
    setShowRoomCreation(false);
  };

  const handleCloseRoomCreation = () => {
    setShowRoomCreation(false);
  };

  const handleStatusChange = async (status) => {
    await updateUserStatus(status);
    setShowStatusSelector(false);
  };

  const handleToggleStatusSelector = () => {
    setShowStatusSelector(!showStatusSelector);
  };

  if (loading) {
    return (
      <div className="chat-layout">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading chat...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="chat-layout">
        <div className="error-container">
          <h2>Error</h2>
          <p>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="retry-button"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-layout">
      <div className="chat-header">
        <div className="user-info">
          <div className="user-avatar">
            <span>
              {user?.name?.charAt(0) || user?.username?.charAt(0) || "U"}
            </span>
          </div>
          <div className="user-details">
            <span className="user-name">{user?.name || user?.username}</span>
            <StatusSelector
              currentStatus={userStatus || "online"}
              onStatusChange={handleStatusChange}
              isOpen={showStatusSelector}
              onToggle={handleToggleStatusSelector}
            />
          </div>
        </div>
        <button onClick={handleLogout} className="logout-button">
          Logout
        </button>
      </div>

      <div className="chat-content">
        <div className="sidebar">
          <div className="sidebar-header">
            <h3>Channels</h3>
            <div className="sidebar-actions">
              <span className="room-count">{rooms.length}</span>
              <button
                onClick={() => setShowRoomCreation(true)}
                className="create-room-button"
                title="Create new room"
              >
                +
              </button>
            </div>
          </div>
          <RoomList
            rooms={rooms}
            currentRoom={currentRoom}
            onRoomSelect={handleRoomSelect}
          />

          {/* Room Members with Status */}
          <RoomMembers
            members={roomMembers}
            membersStatus={membersStatus}
            currentUserId={userId}
          />
        </div>

        <div className="chat-area">
          {currentRoom ? (
            <>
              <div className="chat-header-room">
                <div className="room-info">
                  <div className="room-icon">
                    #{currentRoom.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="room-details">
                    <h3>#{currentRoom.name}</h3>
                    <p>{currentRoom.topic || "No topic set"}</p>
                  </div>
                </div>

                <div className="room-actions">
                  {/* Members icon */}
                  <button
                    className="action-button"
                    title="View Members"
                    onClick={handleViewMembers}
                  >
                    <FaUsers />
                  </button>

                  {/* Messages icon */}
                  <button
                    className="action-button"
                    title="Messages"
                    onClick={() => alert("Show messages or message info")}
                  >
                    <FaRegCommentDots />
                  </button>

                  {/* More options icon */}
                  <button
                    className="action-button"
                    title="More options"
                    onClick={() => setShowDropdown((prev) => !prev)}
                  >
                    <FaEllipsisV />
                  </button>
                </div>
              </div>

              <MessageList messages={messages} currentUserId={userId} />

              <MessageInput
                roomId={currentRoom._id}
                onNewMessage={handleNewMessage}
              />
            </>
          ) : (
            <div className="no-room-selected">
              <h3>Select a room to start chatting</h3>
              <p>Choose a room from the sidebar to view messages</p>
            </div>
          )}
        </div>
        {/* Members Side Panel */}
        {showMembersPanel && (
          <div className="members-panel">
            <div className="members-header">
              <h3>Group Members</h3>
              <button
                className="close-panel-button"
                onClick={() => setShowMembersPanel(false)}
              >
                ✖
              </button>
            </div>

            <div className="members-list">
              {roomMembers.length > 0 ? (
                roomMembers.map((member) => (
                  <div key={member._id} className="member-item">
                    <div className="member-avatar">
                      {member.username?.charAt(0).toUpperCase()}
                    </div>
                    <span>{member.username}</span>
                  </div>
                ))
              ) : (
                <p>No members found</p>
              )}
            </div>

            <div className="add-member-section">
              <button
                className="add-member-button"
                onClick={() => alert("Add member clicked")}
              >
                + Add Member
              </button>
            </div>
          </div>
        )}

        {showDropdown && (
          <div className="dropdown-menu">
            <button
              className="dropdown-item"
              onClick={() => {
                setShowDropdown(false);
                alert("Show Pinned Messages clicked");
              }}
            >
              📌 Show Pinned Messages
            </button>
            <button
              className="dropdown-item"
              onClick={() => {
                setShowDropdown(false);
                alert("Show Starred Messages clicked");
              }}
            >
              ⭐ Show Starred Messages
            </button>
          </div>
        )}
      </div>

      {/* Room Creation Modal */}
      {showRoomCreation && (
        <RoomCreation
          onRoomCreated={handleRoomCreated}
          onClose={handleCloseRoomCreation}
        />
      )}
    </div>
  );
};

export default ChatLayout;
