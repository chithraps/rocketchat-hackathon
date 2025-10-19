import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { createChannel, createPrivateGroup, createDirectMessage } from '../services/rocketchat';
import './RoomCreation.css';

const RoomCreation = ({ onRoomCreated, onClose }) => {
  const { authToken, userId } = useAuth();
  const [roomType, setRoomType] = useState('channel');
  const [roomName, setRoomName] = useState('');
  const [description, setDescription] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let result;
      
      switch (roomType) {
        case 'channel':
          result = await createChannel(roomName, authToken, userId, description);
          break;
        case 'private':
          result = await createPrivateGroup(roomName, authToken, userId, description);
          break;
        case 'direct':
          result = await createDirectMessage(username, authToken, userId);
          break;
        default:
          throw new Error('Invalid room type');
      }

      if (result.success) {
        // Reset form
        setRoomName('');
        setDescription('');
        setUsername('');
        
        // Notify parent component
        if (onRoomCreated) {
          onRoomCreated(result.channel || result.group || result.room);
        }
        
        // Close modal
        if (onClose) {
          onClose();
        }
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="room-creation-overlay">
      <div className="room-creation-modal">
        <div className="modal-header">
          <h3>Create New Room</h3>
          <button onClick={onClose} className="close-button">×</button>
        </div>

        <form onSubmit={handleSubmit} className="room-creation-form">
          {/* Room Type Selection */}
          <div className="form-group">
            <label>Room Type</label>
            <div className="room-type-selector">
              <button
                type="button"
                className={`type-button ${roomType === 'channel' ? 'active' : ''}`}
                onClick={() => setRoomType('channel')}
              >
                <span className="type-icon">#</span>
                <span>Public Channel</span>
              </button>
              <button
                type="button"
                className={`type-button ${roomType === 'private' ? 'active' : ''}`}
                onClick={() => setRoomType('private')}
              >
                <span className="type-icon">🔒</span>
                <span>Private Group</span>
              </button>
              <button
                type="button"
                className={`type-button ${roomType === 'direct' ? 'active' : ''}`}
                onClick={() => setRoomType('direct')}
              >
                <span className="type-icon">@</span>
                <span>Direct Message</span>
              </button>
            </div>
          </div>

          {/* Room Name (for channels and private groups) */}
          {roomType !== 'direct' && (
            <div className="form-group">
              <label htmlFor="roomName">Room Name</label>
              <input
                type="text"
                id="roomName"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder={roomType === 'channel' ? 'e.g., general, random' : 'e.g., team-alpha'}
                required
                className="form-input"
              />
            </div>
          )}

          {/* Username (for direct messages) */}
          {roomType === 'direct' && (
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username to message"
                required
                className="form-input"
              />
            </div>
          )}

          {/* Description (for channels and private groups) */}
          {roomType !== 'direct' && (
            <div className="form-group">
              <label htmlFor="description">Description (Optional)</label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the purpose of this room..."
                rows="3"
                className="form-textarea"
              />
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* Form Actions */}
          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-button">
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading || (roomType !== 'direct' && !roomName.trim()) || (roomType === 'direct' && !username.trim())}
              className="create-button"
            >
              {loading ? 'Creating...' : `Create ${roomType === 'channel' ? 'Channel' : roomType === 'private' ? 'Private Group' : 'Direct Message'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoomCreation;
