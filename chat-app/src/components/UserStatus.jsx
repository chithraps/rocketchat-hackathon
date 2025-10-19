import React from 'react';
import './UserStatus.css';

const UserStatus = ({ status, presence, showLabel = false, size = 'small' }) => {
  const getStatusInfo = () => {
    switch (status) {
      case 'online':
        return { 
          color: '#28a745', 
          icon: '🟢', 
          label: 'Online',
          className: 'status-online'
        };
      case 'away':
        return { 
          color: '#ffc107', 
          icon: '🟡', 
          label: 'Away',
          className: 'status-away'
        };
      case 'busy':
      case 'dnd':
        return { 
          color: '#dc3545', 
          icon: '🔴', 
          label: 'Do Not Disturb',
          className: 'status-busy'
        };
      case 'offline':
        return { 
          color: '#6c757d', 
          icon: '⚫', 
          label: 'Offline',
          className: 'status-offline'
        };
      default:
        return { 
          color: '#6c757d', 
          icon: '⚫', 
          label: 'Unknown',
          className: 'status-unknown'
        };
    }
  };

  const statusInfo = getStatusInfo();
  // Only show offline if presence is explicitly offline, otherwise use status
  const presenceInfo = (presence === 'offline' || presence === 'invisible') 
    ? { ...statusInfo, color: '#6c757d', icon: '⚫', label: 'Offline' }
    : statusInfo;

  return (
    <div className={`user-status ${size} ${presenceInfo.className}`}>
      <span className="status-icon" style={{ color: presenceInfo.color }}>
        {presenceInfo.icon}
      </span>
      {showLabel && (
        <span className="status-label">
          {presenceInfo.label}
        </span>
      )}
    </div>
  );
};

// Status Badge Component for user avatars
export const StatusBadge = ({ status, presence, className = '' }) => {
  const getStatusColor = () => {
    if (presence !== 'online') return '#6c757d';
    
    switch (status) {
      case 'online': return '#28a745';
      case 'away': return '#ffc107';
      case 'busy':
      case 'dnd': return '#dc3545';
      default: return '#6c757d';
    }
  };

  return (
    <div 
      className={`status-badge ${className}`}
      style={{ backgroundColor: getStatusColor() }}
      title={`${status} - ${presence}`}
    />
  );
};

// Status Selector Component for changing status
export const StatusSelector = ({ currentStatus, onStatusChange, isOpen, onToggle }) => {
  const statusOptions = [
    { value: 'online', label: 'Online', icon: '🟢', color: '#28a745' },
    { value: 'away', label: 'Away', icon: '🟡', color: '#ffc107' },
    { value: 'busy', label: 'Do Not Disturb', icon: '🔴', color: '#dc3545' },
  ];

  const getCurrentStatusInfo = () => {
    const option = statusOptions.find(opt => opt.value === currentStatus);
    return option || statusOptions[0];
  };

  const currentStatusInfo = getCurrentStatusInfo();

  return (
    <div className="status-selector">
      <button 
        className="status-selector-trigger"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <span 
          className="current-status-icon"
          style={{ color: currentStatusInfo.color }}
        >
          {currentStatusInfo.icon}
        </span>
        <span className="current-status-label">{currentStatusInfo.label}</span>
        <span className="dropdown-arrow">▼</span>
      </button>
      
      {isOpen && (
        <div className="status-dropdown">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              className={`status-option ${currentStatus === option.value ? 'active' : ''}`}
              onClick={() => onStatusChange(option.value)}
            >
              <span 
                className="status-option-icon"
                style={{ color: option.color }}
              >
                {option.icon}
              </span>
              <span className="status-option-label">{option.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserStatus;
