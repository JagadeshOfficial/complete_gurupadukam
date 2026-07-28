'use client';

import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#140306] flex items-center justify-center text-amber-300 font-sans">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold">Loading Sacred Session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#140306] text-amber-100 p-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between p-6 rounded-2xl bg-black/60 border border-amber-500/30 backdrop-blur-xl">
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-amber-400 font-cinzel">
              Welcome, {user?.fullName || 'Devotee'} ✦
            </h1>
            <p className="text-xs text-amber-200/70">
              Authenticated via <span className="uppercase font-bold text-amber-300">{user?.authProvider}</span>
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-950/80 hover:bg-red-900 border border-red-500/40 text-red-200 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95"
          >
            Sign Out
          </button>
        </div>

        {/* User Metadata Card */}
        <div className="p-6 rounded-2xl bg-black/60 border border-amber-500/20 backdrop-blur-xl space-y-4">
          <h2 className="text-sm font-bold text-amber-300 font-cinzel uppercase tracking-wider">
            Profile Account Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-3 rounded-xl bg-white/5 border border-amber-500/10 space-y-1">
              <span className="text-amber-400/60 block uppercase font-sans font-bold text-[10px]">User ID</span>
              <span className="text-amber-100 font-bold">{user?.id}</span>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-amber-500/10 space-y-1">
              <span className="text-amber-400/60 block uppercase font-sans font-bold text-[10px]">Firebase UID</span>
              <span className="text-amber-100 font-bold">{user?.firebaseUid}</span>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-amber-500/10 space-y-1">
              <span className="text-amber-400/60 block uppercase font-sans font-bold text-[10px]">Mobile Number</span>
              <span className="text-amber-100 font-bold">{user?.phoneNumber || 'Not linked'}</span>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-amber-500/10 space-y-1">
              <span className="text-amber-400/60 block uppercase font-sans font-bold text-[10px]">Email Address</span>
              <span className="text-amber-100 font-bold">{user?.email || 'Not linked'}</span>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-amber-500/10 space-y-1">
              <span className="text-amber-400/60 block uppercase font-sans font-bold text-[10px]">Auth Provider</span>
              <span className="text-amber-300 font-bold uppercase">{user?.authProvider}</span>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-amber-500/10 space-y-1">
              <span className="text-amber-400/60 block uppercase font-sans font-bold text-[10px]">Last Login</span>
              <span className="text-amber-100 font-bold">
                {user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Just now'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
