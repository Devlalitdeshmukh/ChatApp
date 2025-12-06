import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { initSocket } from '../../services/socket';
import { setAuthToken } from '../../services/api';
import { 
  setMessages, 
  addMessage, 
  addUserTyping, 
  removeUserTyping,
  markMessageAsRead,
  setGroups
} from '../../reducers/chatReducer';
import { setUsers } from '../../reducers/userReducer';
import { userAPI, chatAPI } from '../../services/api';
import { groupAPI } from '../../services/groupAPI';
import ChatList from './ChatList';
import ChatWindow from './ChatWindow';
import './Dashboard.css';

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token } = useSelector(state => state.auth);
  const { activeChat } = useSelector(state => state.chat);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !token) {
      navigate('/login');
      return;
    }

    // Set auth token for API calls
    setAuthToken(token);

    // Initialize socket connection
    const socket = initSocket(token);
    
    // Join socket room
    socket.emit('join', user._id);

    // Load users and messages
    const loadInitialData = async () => {
      try {
        // Load all users
        const usersRes = await userAPI.getAllUsers();
        dispatch(setUsers(usersRes.data.data));
        
        // Load user groups
        const groupsRes = await groupAPI.getUserGroups();
        dispatch(setGroups(groupsRes.data.data));

        setLoading(false);
      } catch (err) {
        console.error('Error loading initial data:', err);
        setLoading(false);
      }
    };

    loadInitialData();

    // Socket event listeners
    socket.on('receive-message', (message) => {
      dispatch(addMessage(message));
      
      // If this is the active chat, mark as read
      if (activeChat && message.sender._id === activeChat._id) {
        socket.emit('mark-as-read', {
          messageId: message._id,
          userId: user._id
        });
      }
    });

    socket.on('user-status-changed', (data) => {
      console.log('User status changed:', data);
      // Update user status in UI
    });

    socket.on('user-typing', (data) => {
      if (data.typing) {
        dispatch(addUserTyping(data.userId));
      } else {
        dispatch(removeUserTyping(data.userId));
      }
    });

    socket.on('message-read', (data) => {
      dispatch(markMessageAsRead(data));
    });

    // Cleanup
    return () => {
      socket.off('receive-message');
      socket.off('user-status-changed');
      socket.off('user-typing');
      socket.off('message-read');
    };
  }, [user, token, activeChat, dispatch, navigate]);

  const handleSelectChat = async (selectedUser) => {
    try {
      // Load chat history
      const res = await chatAPI.getMessages(selectedUser._id);
      dispatch(setMessages(res.data.data));
    } catch (err) {
      console.error('Error loading messages:', err);
    }
  };

  if (loading) {
    return <div className="dashboard loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        <ChatList onSelectChat={handleSelectChat} />
        <ChatWindow />
      </div>
    </div>
  );
};

export default Dashboard;