import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  messages: [],
  activeChat: null,
  activeChatType: null, // 'user' or 'group'
  onlineUsers: [],
  typingUsers: [],
  groups: [],
  loading: false,
  error: null
};

export const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setActiveChat: (state, action) => {
      state.activeChat = action.payload.user;
      state.activeChatType = action.payload.type || 'user';
    },
    setMessages: (state, action) => {
      state.messages = action.payload;
    },
    addMessage: (state, action) => {
      state.messages = [...state.messages, action.payload];
    },
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },
    addUserTyping: (state, action) => {
      if (!state.typingUsers.includes(action.payload)) {
        state.typingUsers = [...state.typingUsers, action.payload];
      }
    },
    removeUserTyping: (state, action) => {
      state.typingUsers = state.typingUsers.filter(userId => userId !== action.payload);
    },
    markMessageAsRead: (state, action) => {
      const { messageId, userId } = action.payload;
      const message = state.messages.find(msg => msg._id === messageId);
      if (message) {
        const alreadyRead = message.readBy.some(reader => reader.user === userId);
        if (!alreadyRead) {
          message.readBy.push({ user: userId });
        }
      }
    },
    setGroups: (state, action) => {
      state.groups = action.payload;
    },
    addGroup: (state, action) => {
      state.groups = [...state.groups, action.payload];
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    }
  }
});

export const {
  setActiveChat,
  setMessages,
  addMessage,
  setOnlineUsers,
  addUserTyping,
  removeUserTyping,
  markMessageAsRead,
  setGroups,
  addGroup,
  setLoading,
  setError
} = chatSlice.actions;

export default chatSlice.reducer;