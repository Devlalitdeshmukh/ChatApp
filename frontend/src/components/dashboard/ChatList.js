import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setActiveChat } from '../../reducers/chatReducer';
import { FaCircle, FaUsers } from 'react-icons/fa';
import './Dashboard.css';

const ChatList = ({ onSelectChat }) => {
  const dispatch = useDispatch();
  const { users } = useSelector(state => state.user);
  const { user } = useSelector(state => state.auth);
  const { activeChat, groups } = useSelector(state => state.chat);

  const handleSelectUser = (selectedUser) => {
    dispatch(setActiveChat({ user: selectedUser, type: 'user' }));
    onSelectChat(selectedUser);
  };

  const handleSelectGroup = (selectedGroup) => {
    dispatch(setActiveChat({ user: selectedGroup, type: 'group' }));
    onSelectChat(selectedGroup);
  };

  // Filter out current user
  const filteredUsers = users.filter(u => u._id !== user?._id);

  return (
    <div className="chat-list">
      <div className="chat-list-header">
        <h3>Chats</h3>
      </div>
      
      {/* Groups */}
      {groups.map(group => (
        <div 
          key={group._id}
          className={`user-item ${activeChat && activeChat._id === group._id ? 'active' : ''}`}
          onClick={() => handleSelectGroup(group)}
        >
          <div className="group-icon">
            <FaUsers />
          </div>
          <div className="user-info">
            <h4>{group.name}</h4>
            <p>{group.members.length} members</p>
          </div>
        </div>
      ))}
      
      {/* Users */}
      {filteredUsers.map(u => (
        <div 
          key={u._id}
          className={`user-item ${activeChat && activeChat._id === u._id ? 'active' : ''}`}
          onClick={() => handleSelectUser(u)}
        >
          <img 
            src={u.avatar || '/default-avatar.png'} 
            alt={u.name} 
          />
          <div className="user-info">
            <h4>{u.name}</h4>
            <p>{u.isOnline ? 'Online' : 'Offline'}</p>
          </div>
          <div>
            {u.isOnline ? (
              <FaCircle className="online-status" />
            ) : (
              <FaCircle className="offline-status" />
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ChatList;