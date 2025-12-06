import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  users: [],
  loading: false,
  error: null
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUsers: (state, action) => {
      state.users = action.payload;
    },
    addUser: (state, action) => {
      state.users = [...state.users, action.payload];
    },
    updateUser: (state, action) => {
      state.users = state.users.map(user =>
        user._id === action.payload._id ? action.payload : user
      );
    },
    removeUser: (state, action) => {
      state.users = state.users.filter(user => user._id !== action.payload);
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
  setUsers,
  addUser,
  updateUser,
  removeUser,
  setLoading,
  setError
} = userSlice.actions;

export default userSlice.reducer;