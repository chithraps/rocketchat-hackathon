import axios from "axios";

const BASE_URL = import.meta.env.VITE_ROCKETCHAT_URL;

const api = axios.create({
  baseURL: `${BASE_URL}/api/v1`,
});

// Helper function to get auth headers
const getAuthHeaders = (authToken, userId) => ({
  "X-Auth-Token": authToken,
  "X-User-Id": userId,
  "Content-Type": "application/json",
});

// Authentication
export const login = async (username, password) => {
  try {
    const response = await api.post("/login", {
      user: username,
      password: password,
    });

    if (response.data.status === "success") {
      return {
        success: true,
        authToken: response.data.data.authToken,
        userId: response.data.data.userId,
        user: response.data.data.me,
      };
    } else {
      return {
        success: false,
        error: response.data.error || "Login failed",
      };
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Network error during login",
    };
  }
};

// Get user info
export const getUserInfo = async (authToken, userId) => {
  try {
    const response = await api.get("/me", {
      headers: getAuthHeaders(authToken, userId),
    });
    return {
      success: true,
      user: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to get user info",
    };
  }
};

// Get rooms/channels
export const getRooms = async (authToken, userId) => {
  try {
    const response = await api.get("/rooms.get", {
      headers: getAuthHeaders(authToken, userId),
    });
    return {
      success: true,
      rooms: response.data.update || [],
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to get rooms",
    };
  }
};

// Get messages for a room
export const getMessages = async (room, authToken, userId, count = 50) => {
  try {
    let endpoint = "";

    switch (room.t) {
      case "c": // public channel
        endpoint = `/channels.history?roomId=${room._id}&count=${count}`;
        break;
      case "p": // private group
        endpoint = `/groups.history?roomId=${room._id}&count=${count}`;
        break;
      case "d": // direct message
        endpoint = `/im.history?roomId=${room._id}&count=${count}`;
        break;
      default:
        throw new Error("Unsupported room type");
    }

    const response = await api.get(endpoint, {
      headers: getAuthHeaders(authToken, userId),
    });

    return {
      success: true,
      messages: response.data.messages || [],
    };
  } catch (error) {
    console.error("Error fetching messages:", error);
    return {
      success: false,
      error: error.response?.data?.error || "Failed to get messages",
    };
  }
};

// Send a message
export const sendMessage = async (roomId, message, authToken, userId) => {
  try {
    const response = await api.post(
      "/chat.sendMessage",
      {
        message: {
          rid: roomId,
          msg: message,
        },
      },
      {
        headers: getAuthHeaders(authToken, userId),
      }
    );
    return {
      success: true,
      message: response.data.message,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to send message",
    };
  }
};
//pin message
export const pinMessage = async (messageId, authToken, userId) => {
  try {
    const response = await api.post(
      "/chat.pinMessage",
      { messageId },
      {
        headers: getAuthHeaders(authToken, userId),
      }
    );

    return {
      success: true,
      message: response.data,
    };
  } catch (error) {
    console.error("Pin message error:", error);
    return {
      success: false,
      error: error.response?.data?.error || "Failed to pin message",
    };
  }
};

// Get room info
export const getRoomInfo = async (roomId, authToken, userId) => {
  try {
    const response = await api.get(`/rooms.info?roomId=${roomId}`, {
      headers: getAuthHeaders(authToken, userId),
    });
    return {
      success: true,
      room: response.data.room,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to get room info",
    };
  }
};

// Create a new public channel
export const createChannel = async (
  name,
  authToken,
  userId,
  description = ""
) => {
  try {
    const response = await api.post(
      "/channels.create",
      {
        name: name,
        description: description,
        type: "c", // public channel
      },
      {
        headers: getAuthHeaders(authToken, userId),
      }
    );

    return {
      success: true,
      channel: response.data.channel,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to create channel",
    };
  }
};

// Create a new private group
export const createPrivateGroup = async (
  name,
  authToken,
  userId,
  description = ""
) => {
  try {
    const response = await api.post(
      "/groups.create",
      {
        name: name,
        description: description,
        type: "p", // private group
      },
      {
        headers: getAuthHeaders(authToken, userId),
      }
    );

    return {
      success: true,
      group: response.data.group,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to create private group",
    };
  }
};

// Create or get direct message room
export const createDirectMessage = async (username, authToken, userId) => {
  try {
    const response = await api.post(
      "/im.create",
      {
        username: username,
      },
      {
        headers: getAuthHeaders(authToken, userId),
      }
    );

    return {
      success: true,
      room: response.data.room,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to create direct message",
    };
  }
};

// Join a public channel
export const joinChannel = async (roomId, authToken, userId) => {
  try {
    const response = await api.post(
      "/channels.join",
      {
        roomId: roomId,
      },
      {
        headers: getAuthHeaders(authToken, userId),
      }
    );

    return {
      success: true,
      channel: response.data.channel,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to join channel",
    };
  }
};

// Invite user to room
export const inviteToRoom = async (roomId, username, authToken, userId) => {
  try {
    const response = await api.post(
      "/rooms.invite",
      {
        roomId: roomId,
        username: username,
      },
      {
        headers: getAuthHeaders(authToken, userId),
      }
    );

    return {
      success: true,
      room: response.data.room,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to invite user",
    };
  }
};

// Get user status
export const getUserStatus = async (userId, authToken, currentUserId) => {
  try {
    const response = await api.get(`/users.getStatus?userId=${userId}`, {
      headers: getAuthHeaders(authToken, currentUserId),
    });
    return {
      success: true,
      status: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to get user status",
    };
  }
};

// Get multiple users status
export const getUsersStatus = async (userIds, authToken, currentUserId) => {
  try {
    const response = await api.post(
      "/users.getStatus",
      {
        userIds: userIds,
      },
      {
        headers: getAuthHeaders(authToken, currentUserId),
      }
    );
    return {
      success: true,
      users: response.data.users || [],
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to get users status",
    };
  }
};

// Set user status
export const setUserStatus = async (status, message, authToken, userId) => {
  try {
    const response = await api.post(
      "/users.setStatus",
      {
        status: status,
        message: message,
      },
      {
        headers: getAuthHeaders(authToken, userId),
      }
    );
    return {
      success: true,
      user: response.data.user,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to set user status",
    };
  }
};

// Get users in a room
export const getUsersInRoom = async (roomId, authToken, userId) => {
  try {
    const response = await api.get(`/rooms.getUsers?roomId=${roomId}`, {
      headers: getAuthHeaders(authToken, userId),
    });
    return {
      success: true,
      users: response.data.users || [],
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to get users in room",
    };
  }
};

export const getUsersPresence = async (userIds, authToken, userId) => {
  try {
    const ids = userIds.join(",");
    const response = await api.get(`/users.presence?ids=${ids}`, {
      headers: getAuthHeaders(authToken, userId),
    });

    if (response.data && response.data.users) {
      return {
        success: true,
        users: response.data.users,
      };
    }

    return {
      success: false,
      error: "No users found in presence response",
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to fetch users presence",
    };
  }
};
export const getChannelMembers = async (roomId, authToken, userId) => {
  try {
    const response = await api.get(`/channels.members?roomId=${roomId}`, {
      headers: getAuthHeaders(authToken, userId),
    });
    return {
      success: true,
      members: response.data.members,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to load channel members",
    };
  }
};
// for fetching group memebers

export const getGroupMembers = async (roomId, authToken, userId) => {
  try {
    const response = await api.get(`/groups.members?roomId=${roomId}`, {
      headers: getAuthHeaders(authToken, userId),
    });

    return {
      success: true,
      members: response.data.members,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to load group members",
    };
  }
};
// Logout
export const logout = async (authToken, userId) => {
  try {
    await api.post(
      "/logout",
      {},
      {
        headers: getAuthHeaders(authToken, userId),
      }
    );
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Logout failed",
    };
  }
};
