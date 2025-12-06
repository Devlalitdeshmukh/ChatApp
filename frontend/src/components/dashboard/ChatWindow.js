import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { getSocket } from '../../services/socket';
import { FaCircle, FaCheck, FaCheckDouble } from 'react-icons/fa';
import './Dashboard.css';

const ChatWindow = () => {
  const { activeChat, messages, typingUsers } = useSelector(state => state.chat);
  const { user } = useSelector(state => state.auth);
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !activeChat) return;

    // Emit to socket
    const socket = getSocket();
    if (socket) {
      // Prepare participants array
      let participants = [];
      
      // For group chats, include all group members
      // For one-to-one chats, include both users
      if (activeChat.members) { // Group chat
        participants = activeChat.members.map(member => member._id);
      } else { // One-to-one chat
        participants = [user._id, activeChat._id];
      }
      
      socket.emit('send-message', {
        senderId: user._id,
        content: message,
        participants: participants
      });
    }

    setMessage('');
    setIsTyping(false);
  };

  const handleTyping = () => {
    if (!isTyping && activeChat) {
      const socket = getSocket();
      if (socket) {
        socket.emit('typing', {
          senderId: user._id,
          receiverId: activeChat._id
        });
      }
      setIsTyping(true);

      // Reset typing status after delay
      setTimeout(() => {
        setIsTyping(false);
        const socket = getSocket();
        if (socket) {
          socket.emit('stop-typing', {
            senderId: user._id,
            receiverId: activeChat._id
          });
        }
      }, 1000);
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isMessageRead = (message) => {
    return message.readBy.some(reader => reader.user === activeChat._id);
  };

  if (!activeChat) {
    return (
      <div className="chat-window">
        <div className="no-chat-selected">
          <h3>Select a chat to start messaging</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <img 
          src={activeChat.avatar || '/default-avatar.png'} 
          alt={activeChat.name} 
        />
        <div className="chat-header-info">
          <h3>{activeChat.name}</h3>
          <p>
            {activeChat.members ? 
              `${activeChat.members.length} members` : 
              (activeChat.isOnline ? 'Online' : 'Offline')
            }
            {!activeChat.members && (
              activeChat.isOnline ? (
                <FaCircle className="online-status" />
              ) : (
                <FaCircle className="offline-status" />
              )
            )}
          </p>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map(msg => (
          <div 
            key={msg._id} 
            className={`message ${msg.sender._id === user._id ? 'own' : ''}`}
          >
            {msg.sender._id !== user._id && (
              <img 
                src={msg.sender.avatar || '/default-avatar.png'} 
                alt={msg.sender.name} 
                className="message-avatar"
              />
            )}
            <div className="message-content">
              {msg.sender._id !== user._id && (
                <div className="message-sender">{msg.sender.name}</div>
              )}
              <p className="message-text">{msg.content}</p>
              <div className="message-time">
                {formatTime(msg.createdAt)}
                {msg.sender._id === user._id && (
                  <span className="message-status">
                    {isMessageRead(msg) ? (
                      <FaCheckDouble color="#007bff" />
                    ) : (
                      <FaCheck />
                    )}
                  </span>
                )}
              </div>
            </div>
            {msg.sender._id === user._id && (
              <img 
                src={msg.sender.avatar || '/default-avatar.png'} 
                alt={msg.sender.name} 
                className="message-avatar"
              />
            )}
          </div>
        ))}
        
        {typingUsers.includes(activeChat._id) && (
          <div className="typing-indicator">
            {activeChat.name} is typing...
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input">
        <form onSubmit={handleSendMessage}>
          <input
            type="text"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              handleTyping();
            }}
            placeholder="Type a message..."
          />
          <button type="submit">Send</button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;