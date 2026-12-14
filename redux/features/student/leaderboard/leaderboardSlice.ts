import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { studentDashboardApi } from "@/lib/api/studentDashboardApi";
import {
  LeaderboardResponse,
  LeaderboardScope,
} from "@/lib/types/studentDashboard";

interface State {
  data: LeaderboardResponse | null;
  loading: boolean;
  error: string | null;
  scope: LeaderboardScope;
  // 403 premium_required: tampilkan layar "Fitur premium", bukan galat.
  locked: boolean;
}
const initialState: State = {
  data: null,
  loading: false,
  error: null,
  scope: "class",
  locked: false,
};
export const fetchLeaderboard = createAsyncThunk(
  "studentLeaderboard/fetch",
  (scope: LeaderboardScope) => studentDashboardApi.getLeaderboard(scope),
);

const leaderboardSlice = createSlice({
  name: "studentLeaderboard",
  initialState,
  reducers: {
    setScope: (state, action: PayloadAction<LeaderboardScope>) => {
      state.scope = action.payload;
    },
    // Dipanggil setelah status premium berubah (mis. pembayaran berhasil).
    resetLeaderboard: () => initialState,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchLeaderboard.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchLeaderboard.fulfilled, (state, action) => {
      state.loading = false;
      state.data = action.payload;
      state.scope = action.payload.scope;
      state.locked = false;
    });
    builder.addCase(fetchLeaderboard.rejected, (state, action) => {
      state.loading = false;
      if (action.error.code === "premium_required") {
        state.locked = true;
        state.error = null;
        return;
      }
      state.error = action.error.message ?? "Gagal memuat papan juara.";
    });
  },
});
export const { setScope, resetLeaderboard } = leaderboardSlice.actions;
export default leaderboardSlice.reducer;
