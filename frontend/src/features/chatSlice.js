import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

const initialState = {
  chats: [],
  messages: [],
  activeChat: null,
  loading: false,
  error: null,
};

// Thunks
export const fetchChats = createAsyncThunk(
  'chat/fetchChats',
  async (_, thunkAPI) => {
    try {
      const { data } = await api.get('/chats');
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const accessOrCreateChat = createAsyncThunk(
  'chat/accessOrCreateChat',
  async (userId, thunkAPI) => {
    try {
      const { data } = await api.post('/chats', { userId });
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async (chatId, thunkAPI) => {
    try {
      const { data } = await api.get(`/chats/${chatId}/messages`);
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async (messageData, thunkAPI) => {
    try {
      const { data } = await api.post('/chats/message', messageData);
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setActiveChat: (state, action) => {
      state.activeChat = action.payload;
    },
    receiveMessage: (state, action) => {
      // If the incoming message belongs to the active chat room, append it
      if (state.activeChat && state.activeChat._id === action.payload.chat) {
        state.messages.push(action.payload);
      }
      
      // Update lastMessage preview in the chats inbox listing
      const chatIndex = state.chats.findIndex((c) => c._id === action.payload.chat);
      if (chatIndex !== -1) {
        state.chats[chatIndex].lastMessage = action.payload;
        // Shift active/latest chat to the top of inbox list
        const chatItem = state.chats.splice(chatIndex, 1)[0];
        state.chats.unshift(chatItem);
      }
    },
    clearChatError: (state) => {
      state.error = null;
    },
    resetChatState: (state) => {
      state.chats = [];
      state.messages = [];
      state.activeChat = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Chats
      .addCase(fetchChats.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchChats.fulfilled, (state, action) => {
        state.loading = false;
        state.chats = action.payload;
      })
      .addCase(fetchChats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Access or Create Chat
      .addCase(accessOrCreateChat.fulfilled, (state, action) => {
        state.activeChat = action.payload;
        const exists = state.chats.some((c) => c._id === action.payload._id);
        if (!exists) {
          state.chats.unshift(action.payload);
        }
      })
      // Fetch Messages
      .addCase(fetchMessages.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Send Message
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.messages.push(action.payload);
        
        // Update inbox preview
        const chatIndex = state.chats.findIndex((c) => c._id === action.payload.chat._id || c._id === action.payload.chat);
        if (chatIndex !== -1) {
          state.chats[chatIndex].lastMessage = action.payload;
          // Shift conversation to top of lists
          const chatItem = state.chats.splice(chatIndex, 1)[0];
          state.chats.unshift(chatItem);
        }
      });
  },
});

export const { setActiveChat, receiveMessage, clearChatError, resetChatState } = chatSlice.actions;
export default chatSlice.reducer;
