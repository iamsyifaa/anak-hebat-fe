"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import StudentDashboardShell from "@/components/features/student/layout/StudentDashboardShell";
import StudentLeaderboardContent from "./StudentLeaderboardContent";
import {
  fetchLeaderboard,
  setScope,
} from "@/redux/features/student/leaderboard/leaderboardSlice";
import { AppDispatch, RootState } from "@/redux/store";
import { LeaderboardScope } from "@/lib/types/studentDashboard";
import Link from "next/link";
import PremiumLockedPanel from "@/components/features/premium/PremiumLockedPanel";

function StudentLeaderboard() {
  const dispatch = useDispatch<AppDispatch>();
  const { data, loading, error, scope, locked } = useSelector(
    (state: RootState) => state.studentLeaderboard,
  );

  useEffect(() => {
    if (!data) void dispatch(fetchLeaderboard(scope));
  }, [dispatch, data, scope]);

  const handleScopeChange = (nextScope: LeaderboardScope) => {
    if (nextScope === scope && data) return;
    dispatch(setScope(nextScope));
    void dispatch(fetchLeaderboard(nextScope));
  };

  return (
    <StudentDashboardShell headerMode="profile-only">
      {locked && (
        <PremiumLockedPanel
          featureName="Papan Juara"
          action={
            <Link
              href="/dashboard/student/premium"
              className="inline-block rounded-2xl bg-[#3A72E3] px-5 py-3 text-sm font-black text-white shadow-md hover:bg-[#3268D5]"
            >
              Lihat paket premium
            </Link>
          }
        />
      )}
      {loading && !data && !locked && (
        <div className="grid min-h-[60vh] place-items-center text-base font-bold text-slate-500">
          Memuat papan juara...
        </div>
      )}
      {error && !data && !locked && (
        <div className="rounded-2xl bg-white p-6 text-base font-bold text-red-600">
          {error}
        </div>
      )}
      {data && !locked && (
        <StudentLeaderboardContent
          data={data}
          scope={scope}
          onScopeChange={handleScopeChange}
        />
      )}
    </StudentDashboardShell>
  );
}

export default StudentLeaderboard;
