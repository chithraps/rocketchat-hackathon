import React from 'react';
import UserStatus, { StatusBadge } from './UserStatus';
import './RoomMembers.css';

const RoomMembers = ({ members, membersStatus, currentUserId }) => {
  
  if (!members || members.length === 0) {
    return (
      <div className="room-members">
        <div className="members-header">
          <h4>Members</h4>
          <span className="member-count">{members.length}</span>
        </div>
        <div className="no-members">
          <p>No members in this room</p>
        </div>
      </div>
    );
  }

  return (
    <div className="room-members">
      <div className="members-header">
        <h4>Members</h4>
        <span className="member-count">{members.length}</span>
      </div>
      
      <div className="members-list">
        {members.map((member) => {
          const status = membersStatus[member._id] || { status: 'offline', presence: 'offline' };
          const isCurrentUser = member._id === currentUserId;
          
          return (
            <div 
              key={member._id} 
              className={`member-item ${isCurrentUser ? 'current-user' : ''}`}
            >
              <div className="member-avatar-container">
                <div className="member-avatar">
                  <span>{member.name?.charAt(0) || member.username?.charAt(0) || 'U'}</span>
                </div>
                <StatusBadge 
                  status={status.status} 
                  presence={status.presence}
                  className="member-status-badge"
                />
              </div>
              
              <div className="member-info">
                <div className="member-name">
                  {member.name || member.username}
                  {isCurrentUser && <span className="you-label">(You)</span>}
                </div>
                <div className="member-status">
                  <UserStatus 
                    status={status.status} 
                    presence={status.presence}
                    showLabel={true}
                    size="small"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RoomMembers;
