import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

const initialState = {
  projects: [],
  pages: 1,
  total: 0,
  currentProject: null,
  myProjects: [],
  proposals: [],
  myProposals: [],
  loading: false,
  error: null,
};

// Thunks
export const fetchProjects = createAsyncThunk(
  'projects/fetchProjects',
  async (filters, thunkAPI) => {
    try {
      // Build query string from filters object
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, val]) => {
          if (val) params.append(key, val);
        });
      }
      const { data } = await api.get(`/projects?${params.toString()}`);
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchProjectById = createAsyncThunk(
  'projects/fetchProjectById',
  async (id, thunkAPI) => {
    try {
      const { data } = await api.get(`/projects/${id}`);
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const createProject = createAsyncThunk(
  'projects/createProject',
  async (projectData, thunkAPI) => {
    try {
      const { data } = await api.post('/projects', projectData);
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchClientProjects = createAsyncThunk(
  'projects/fetchClientProjects',
  async (_, thunkAPI) => {
    try {
      const { data } = await api.get('/projects/client/my-projects');
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchFreelancerProjects = createAsyncThunk(
  'projects/fetchFreelancerProjects',
  async (_, thunkAPI) => {
    try {
      const { data } = await api.get('/projects/freelancer/my-projects');
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const submitProposal = createAsyncThunk(
  'projects/submitProposal',
  async (proposalData, thunkAPI) => {
    try {
      const { data } = await api.post('/proposals', proposalData);
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchProposalsByProject = createAsyncThunk(
  'projects/fetchProposalsByProject',
  async (projectId, thunkAPI) => {
    try {
      const { data } = await api.get(`/proposals/project/${projectId}`);
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchMyProposals = createAsyncThunk(
  'projects/fetchMyProposals',
  async (_, thunkAPI) => {
    try {
      const { data } = await api.get('/proposals/my-proposals');
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const respondToProposal = createAsyncThunk(
  'projects/respondToProposal',
  async ({ proposalId, status }, thunkAPI) => {
    try {
      const { data } = await api.put(`/proposals/${proposalId}`, { status });
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const releaseEscrow = createAsyncThunk(
  'projects/releaseEscrow',
  async (projectId, thunkAPI) => {
    try {
      const { data } = await api.post(`/payments/release/${projectId}`);
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const projectSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    clearProjectError: (state) => {
      state.error = null;
    },
    resetCurrentProject: (state) => {
      state.currentProject = null;
      state.proposals = [];
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Projects
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.projects = action.payload.projects;
        state.pages = action.payload.pages;
        state.total = action.payload.total;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Project By ID
      .addCase(fetchProjectById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjectById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProject = action.payload;
      })
      .addCase(fetchProjectById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Project
      .addCase(createProject.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.loading = false;
        state.myProjects.unshift(action.payload);
      })
      .addCase(createProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Client/Freelancer Projects
      .addCase(fetchClientProjects.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchClientProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.myProjects = action.payload;
      })
      .addCase(fetchClientProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchFreelancerProjects.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchFreelancerProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.myProjects = action.payload;
      })
      .addCase(fetchFreelancerProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Submit Proposal
      .addCase(submitProposal.pending, (state) => {
        state.loading = true;
      })
      .addCase(submitProposal.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(submitProposal.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Proposals by Project
      .addCase(fetchProposalsByProject.fulfilled, (state, action) => {
        state.proposals = action.payload;
      })
      // Fetch My Proposals
      .addCase(fetchMyProposals.fulfilled, (state, action) => {
        state.myProposals = action.payload;
      })
      // Respond to Proposal
      .addCase(respondToProposal.fulfilled, (state, action) => {
        const index = state.proposals.findIndex((p) => p._id === action.payload._id);
        if (index !== -1) {
          state.proposals[index].status = action.payload.status;
        }
      })
      // Release Escrow
      .addCase(releaseEscrow.fulfilled, (state, action) => {
        if (state.currentProject && state.currentProject._id === action.payload.payment.project) {
          state.currentProject.status = 'completed';
        }
        const idx = state.myProjects.findIndex((p) => p._id === action.payload.payment.project);
        if (idx !== -1) {
          state.myProjects[idx].status = 'completed';
        }
      });
  },
});

export const { clearProjectError, resetCurrentProject } = projectSlice.actions;
export default projectSlice.reducer;
