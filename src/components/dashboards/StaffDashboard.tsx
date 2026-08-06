import React, { useState, useEffect } from 'react';
import {
  Clock,
  Calendar,
  UserCheck,
  FileText,
  Users,
  User,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
  Bell,
  Sparkles,
  ShieldAlert,
  LogOut,
  MapPin,
  CalendarDays,
  Send,
  Dumbbell,
  UserPlus
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  getStaffAttendance,
  recordStaffCheckIn,
  recordStaffCheckOut,
  getLeaveRequests,
  createLeaveRequest,
  getAllUsers,
  getUserNotifications,
  saveUserProfile,
  saveWorkoutPlan,
  saveDietPlan
} from '../../services/firestore';
import {
  StaffAttendance,
  LeaveRequest,
  LeaveType,
  UserProfile,
  NotificationItem,
  WorkoutPlan,
  DietPlan
} from '../../types';
import { ReceptionistDashboard } from './ReceptionistDashboard';
import confetti from 'canvas-confetti';

interface StaffDashboardProps {
  onOpenInvoice?: (payment: any) => void;
  onOpenQR?: () => void;
}

export const StaffDashboard: React.FC<StaffDashboardProps> = ({ onOpenInvoice, onOpenQR }) => {
  const { currentUser, userProfile, role } = useAuth();

  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'attendance' | 'apply-leave' | 'leave-history' | 'schedule' | 'members' | 'profile' | 'reception'
  >('dashboard');

  const [attendanceList, setAttendanceList] = useState<StaffAttendance[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [assignedMembers, setAssignedMembers] = useState<UserProfile[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Check-In / Check-Out Local State
  const [todayAttendance, setTodayAttendance] = useState<StaffAttendance | null>(null);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [isCheckedOut, setIsCheckedOut] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);

  // Leave Form State
  const [leaveType, setLeaveType] = useState<LeaveType>('Casual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [leaveSubmittedMsg, setLeaveSubmittedMsg] = useState(false);

  // Profile Edit State
  const [phoneInput, setPhoneInput] = useState(userProfile?.phone || '');
  const [emergencyInput, setEmergencyInput] = useState(userProfile?.emergencyContact || '');
  const [profileSuccessMsg, setProfileSuccessMsg] = useState(false);

  // Assign Plan State
  const [selectedMember, setSelectedMember] = useState<UserProfile | null>(null);
  const [workoutTitle, setWorkoutTitle] = useState('Strength & Conditioning');
  const [ex1, setEx1] = useState('Barbell Squat (4 sets x 8 reps)');
  const [ex2, setEx2] = useState('Romanian Deadlift (3 sets x 10 reps)');

  const todayStr = new Date().toISOString().split('T')[0];

  const loadData = async () => {
    if (!userProfile) return;
    try {
      const att = await getStaffAttendance(userProfile.uid);
      setAttendanceList(att);

      const todayRec = att.find((a) => a.date === todayStr);
      if (todayRec) {
        setTodayAttendance(todayRec);
        setIsCheckedIn(true);
        if (todayRec.checkOutTime) {
          setIsCheckedOut(true);
        }
      } else {
        setTodayAttendance(null);
        setIsCheckedIn(false);
        setIsCheckedOut(false);
      }

      const l = await getLeaveRequests(userProfile.uid);
      setLeaveRequests(l);

      const allUsers = await getAllUsers();
      setAssignedMembers(allUsers.filter((u) => u.role === 'member'));

      const notifs = await getUserNotifications(userProfile.uid);
      setNotifications(notifs);
    } catch (err) {
      console.error('Error loading staff dashboard data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, [userProfile]);

  // Handle Check In
  const handleCheckIn = async () => {
    if (!userProfile || isCheckedIn) return;
    setLoadingAction(true);
    try {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const hourNum = now.getHours();
      const status = hourNum > 10 ? 'Late' : 'Present';

      const newId = await recordStaffCheckIn({
        userId: userProfile.uid,
        userName: userProfile.displayName,
        userRole: userProfile.role,
        date: todayStr,
        checkInTime: timeStr,
        status,
        notes: `Checked in via Staff Terminal at ${timeStr}`
      });

      confetti({ particleCount: 50, spread: 60 });
      await loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(false);
    }
  };

  // Handle Check Out
  const handleCheckOut = async () => {
    if (!todayAttendance || isCheckedOut) return;
    setLoadingAction(true);
    try {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const hours = 8.5; // Estimated working hours

      await recordStaffCheckOut(todayAttendance.id, timeStr, hours);
      confetti({ particleCount: 50, spread: 60 });
      await loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(false);
    }
  };

  // Handle Apply Leave
  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile || !startDate || !endDate || !reason) return;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const durationDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    try {
      await createLeaveRequest({
        userId: userProfile.uid,
        userName: userProfile.displayName,
        userRole: userProfile.role,
        leaveType,
        startDate,
        endDate,
        reason,
        attachmentUrl,
        status: 'Pending',
        appliedDate: todayStr,
        durationDays
      });

      confetti({ particleCount: 60, spread: 70 });
      setLeaveSubmittedMsg(true);
      setReason('');
      setStartDate('');
      setEndDate('');
      setAttachmentUrl('');
      await loadData();

      setTimeout(() => setLeaveSubmittedMsg(false), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Save Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    try {
      await saveUserProfile({
        ...userProfile,
        phone: phoneInput,
        emergencyContact: emergencyInput
      });
      setProfileSuccessMsg(true);
      setTimeout(() => setProfileSuccessMsg(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Assign Plan
  const handleAssignPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !userProfile) return;
    const plan: WorkoutPlan = {
      id: `workout-${selectedMember.uid}-${Date.now()}`,
      userId: selectedMember.uid,
      memberEmail: selectedMember.email,
      memberName: selectedMember.displayName,
      trainerId: userProfile.uid,
      trainerName: userProfile.displayName,
      title: workoutTitle,
      level: 'Intermediate',
      assignedDate: todayStr,
      exercises: [
        { id: '1', name: ex1, category: 'Strength', sets: 4, reps: '8-10', restSeconds: 90, completed: false },
        { id: '2', name: ex2, category: 'Hypertrophy', sets: 3, reps: '10-12', restSeconds: 60, completed: false }
      ]
    };

    await saveWorkoutPlan(plan);
    confetti({ particleCount: 70 });
    alert(`Workout Plan successfully assigned to ${selectedMember.displayName}!`);
  };

  // Metrics
  const presentDaysCount = attendanceList.filter((a) => a.status === 'Present' || a.status === 'Late').length;
  const lateDaysCount = attendanceList.filter((a) => a.status === 'Late').length;
  const absentDaysCount = attendanceList.filter((a) => a.status === 'Absent').length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Approved':
      case 'Present':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'Pending':
      case 'Late':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'Rejected':
      case 'Absent':
        return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-blue-600 flex items-center justify-center font-black text-xl text-slate-950 shadow-lg shadow-amber-500/20">
            {userProfile?.displayName.charAt(0) || 'S'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-black text-white">{userProfile?.displayName || 'Staff Portal'}</h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {userProfile?.role === 'trainer' ? 'Head Coach / Trainer' : role}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Ozmo Gym & Spa Jagraon Staff Operations | Department ID: {userProfile?.uid.substring(0, 8)}
            </p>
          </div>
        </div>

        {/* Attendance Action Widget in Header */}
        <div className="flex items-center gap-3 bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800">
          <div className="text-right hidden sm:block">
            <span className="block text-[11px] font-medium text-slate-400">Today's Shift</span>
            <span className="text-xs font-bold text-white">
              {todayAttendance
                ? `In: ${todayAttendance.checkInTime} ${todayAttendance.checkOutTime ? `| Out: ${todayAttendance.checkOutTime}` : ''}`
                : 'Not Checked In'}
            </span>
          </div>

          {!isCheckedIn ? (
            <button
              onClick={handleCheckIn}
              disabled={loadingAction}
              className="py-2 px-4 rounded-xl font-bold text-xs bg-emerald-400 text-slate-950 hover:bg-emerald-300 transition shadow-lg shadow-emerald-500/20 flex items-center gap-1.5"
            >
              <UserCheck className="w-4 h-4" /> Check In Now
            </button>
          ) : !isCheckedOut ? (
            <button
              onClick={handleCheckOut}
              disabled={loadingAction}
              className="py-2 px-4 rounded-xl font-bold text-xs bg-amber-400 text-slate-950 hover:bg-amber-300 transition shadow-lg shadow-amber-500/20 flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> Check Out Shift
            </button>
          ) : (
            <span className="py-2 px-4 rounded-xl font-bold text-xs bg-slate-800 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Shift Completed
            </span>
          )}
        </div>
      </div>

      {/* Staff Navigation Sidebar / Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-900 border border-slate-800 rounded-2xl text-xs font-bold">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'dashboard' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow' : 'text-slate-400 hover:text-white'}`}
        >
          <Clock className="w-4 h-4" /> Dashboard
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'attendance' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow' : 'text-slate-400 hover:text-white'}`}
        >
          <UserCheck className="w-4 h-4" /> My Attendance
        </button>
        <button
          onClick={() => setActiveTab('apply-leave')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'apply-leave' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow' : 'text-slate-400 hover:text-white'}`}
        >
          <Plus className="w-4 h-4" /> Apply Leave
        </button>
        <button
          onClick={() => setActiveTab('leave-history')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'leave-history' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow' : 'text-slate-400 hover:text-white'}`}
        >
          <FileText className="w-4 h-4" /> Leave History ({leaveRequests.length})
        </button>
        <button
          onClick={() => setActiveTab('schedule')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'schedule' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow' : 'text-slate-400 hover:text-white'}`}
        >
          <CalendarDays className="w-4 h-4" /> My Schedule
        </button>
        <button
          onClick={() => setActiveTab('members')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'members' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow' : 'text-slate-400 hover:text-white'}`}
        >
          <Users className="w-4 h-4" /> My Members ({assignedMembers.length})
        </button>
        {role === 'receptionist' && (
          <button
            onClick={() => setActiveTab('reception')}
            className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'reception' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow' : 'text-slate-400 hover:text-white'}`}
          >
            <UserPlus className="w-4 h-4" /> Reception Terminal
          </button>
        )}
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'profile' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow' : 'text-slate-400 hover:text-white'}`}
        >
          <User className="w-4 h-4" /> Profile
        </button>
      </div>

      {/* VIEW: DASHBOARD OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Days Present</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-emerald-400 font-mono">{presentDaysCount}</span>
                <CheckCircle2 className="w-6 h-6 text-emerald-500/40" />
              </div>
              <span className="text-[11px] text-slate-400">Recorded attendance logs</span>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Late Arrivals</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-amber-400 font-mono">{lateDaysCount}</span>
                <Clock className="w-6 h-6 text-amber-500/40" />
              </div>
              <span className="text-[11px] text-slate-400">After 09:00 AM grace period</span>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Leave Requests</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-amber-400 font-mono">{leaveRequests.length}</span>
                <FileText className="w-6 h-6 text-amber-500/40" />
              </div>
              <span className="text-[11px] text-slate-400">
                {leaveRequests.filter((l) => l.status === 'Approved').length} Approved
              </span>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Assigned Members</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-blue-400 font-mono">{assignedMembers.length}</span>
                <Users className="w-6 h-6 text-blue-500/40" />
              </div>
              <span className="text-[11px] text-slate-400">Active member roster</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Today's Shift & Check-In Widget */}
            <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-amber-400" /> Today's Staff Shift Status
                </h3>
                <span className="text-xs font-mono text-amber-300 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                  {todayStr}
                </span>
              </div>

              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 block mb-1">Check In Time</span>
                    <span className="text-xl font-bold text-white font-mono">
                      {todayAttendance ? todayAttendance.checkInTime : 'Not Recorded'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-400 block mb-1">Check Out Time</span>
                    <span className="text-xl font-bold text-white font-mono">
                      {todayAttendance?.checkOutTime ? todayAttendance.checkOutTime : 'In Progress...'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-400 block mb-1">Status</span>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(
                        todayAttendance?.status || 'Pending'
                      )}`}
                    >
                      {todayAttendance?.status || 'Pending Check-In'}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Working Hours Logged Today:</span>
                  <span className="text-sm font-bold text-amber-400 font-mono">
                    {todayAttendance?.workingHours ? `${todayAttendance.workingHours} Hours` : '0.0 Hours'}
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-4">
                {!isCheckedIn ? (
                  <button
                    onClick={handleCheckIn}
                    disabled={loadingAction}
                    className="flex-1 py-3 px-4 rounded-xl font-bold text-xs bg-emerald-400 text-slate-950 hover:bg-emerald-300 transition shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                  >
                    <UserCheck className="w-4 h-4" /> Check In Shift
                  </button>
                ) : !isCheckedOut ? (
                  <button
                    onClick={handleCheckOut}
                    disabled={loadingAction}
                    className="flex-1 py-3 px-4 rounded-xl font-bold text-xs bg-amber-400 text-slate-950 hover:bg-amber-300 transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Complete Shift & Check Out
                  </button>
                ) : (
                  <div className="w-full py-3 px-4 rounded-xl text-center text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    ✅ Your shift for today is checked out and logged.
                  </div>
                )}
              </div>
            </div>

            {/* Recent Notifications Widget */}
            <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-400" /> Notifications & Alerts
              </h3>

              {notifications.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-6 text-center">No new notifications</p>
              ) : (
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-300">{n.title}</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {n.createdAt ? new Date(n.createdAt).toLocaleDateString() : ''}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW: MY ATTENDANCE */}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-amber-400" /> My Attendance History & Shift Logs
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Recorded check-in timestamps, working hours, and daily status history.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Present: {presentDaysCount}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Late: {lateDaysCount}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  Absent: {Math.max(0, 30 - presentDaysCount - lateDaysCount)}
                </span>
              </div>
            </div>

            {/* Monthly Calendar View */}
            <div className="p-6 rounded-2xl border border-slate-800 bg-slate-950">
              <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-amber-400" /> Current Month Schedule
              </h4>
              <div className="grid grid-cols-7 gap-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-[10px] font-bold text-slate-500 uppercase">{day}</div>
                ))}
                {/* Dummy calendar grid generation - 35 cells */}
                {Array.from({ length: 35 }).map((_, i) => {
                  const now = new Date();
                  const year = now.getFullYear();
                  const month = now.getMonth();
                  const firstDay = new Date(year, month, 1).getDay();
                  const daysInMonth = new Date(year, month + 1, 0).getDate();
                  const dayNum = i - firstDay + 1; 
                  const isCurrentMonth = dayNum > 0 && dayNum <= daysInMonth;
                  const dateStr = isCurrentMonth ? `${year}-${(month + 1).toString().padStart(2, '0')}-${dayNum.toString().padStart(2, '0')}` : '';
                  const att = attendanceList.find(a => a.date === dateStr);
                  
                  return (
                    <div 
                      key={i} 
                      className={`h-16 rounded-xl border flex flex-col p-2 transition ${
                        !isCurrentMonth ? 'bg-transparent border-transparent opacity-0' :
                        att?.status === 'Present' ? 'bg-emerald-500/10 border-emerald-500/20' :
                        att?.status === 'Late' ? 'bg-amber-500/10 border-amber-500/20' :
                        att?.status === 'Absent' ? 'bg-rose-500/10 border-rose-500/20' :
                        'bg-slate-900 border-slate-800'
                      }`}
                    >
                      {isCurrentMonth && (
                        <>
                          <span className="text-xs font-bold text-slate-400">{dayNum}</span>
                          {att && (
                            <div className="mt-auto">
                              <span className={`text-[9px] font-bold uppercase block truncate ${
                                att.status === 'Present' ? 'text-emerald-400' :
                                att.status === 'Late' ? 'text-amber-400' : 'text-rose-400'
                              }`}>
                                {att.status}
                              </span>
                              <span className="text-[9px] text-slate-500 font-mono">{att.workingHours ? `${att.workingHours}h` : ''}</span>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-800">
                    <th className="p-4">Date</th>
                    <th className="p-4">Check-In</th>
                    <th className="p-4">Check-Out</th>
                    <th className="p-4">Working Hours</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-200 font-medium">
                  {attendanceList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-500 italic">
                        No attendance records found. Click "Check In Now" to log today's shift.
                      </td>
                    </tr>
                  ) : (
                    attendanceList.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-800/50 transition">
                        <td className="p-4 font-mono font-bold text-white">{rec.date}</td>
                        <td className="p-4 font-mono text-amber-300">{rec.checkInTime}</td>
                        <td className="p-4 font-mono text-amber-300">{rec.checkOutTime || 'In Shift...'}</td>
                        <td className="p-4 font-mono">{rec.workingHours ? `${rec.workingHours} hrs` : '--'}</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getStatusBadge(rec.status)}`}>
                            {rec.status}
                          </span>
                        </td>
                        <td className="p-4 text-slate-400">{rec.notes || 'Normal shift'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: APPLY LEAVE */}
      {activeTab === 'apply-leave' && (
        <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-400" /> Apply For Staff Leave
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Submit your official leave request for Admin review and approval.
            </p>
          </div>

          {leaveSubmittedMsg && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" /> Leave request submitted successfully! Admin will review it shortly.
            </div>
          )}

          <form onSubmit={handleApplyLeave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Leave Type</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
              >
                <option value="Casual">Casual Leave</option>
                <option value="Sick">Sick Leave</option>
                <option value="Emergency">Emergency Leave</option>
                <option value="Paid Leave">Paid Annual Leave</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Start Date</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">End Date</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Reason for Leave</label>
              <textarea
                required
                rows={4}
                placeholder="State the detailed reason for leave request..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
              ></textarea>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Attachment Document URL (Optional)</label>
              <input
                type="url"
                placeholder="e.g. Medical certificate URL"
                value={attachmentUrl}
                onChange={(e) => setAttachmentUrl(e.target.value)}
                className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl font-bold text-xs text-slate-950 bg-gradient-to-r from-amber-400 to-blue-500 hover:from-amber-300 hover:to-blue-400 transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" /> Submit Request To Admin
            </button>
          </form>
        </div>
      )}

      {/* VIEW: LEAVE HISTORY */}
      {activeTab === 'leave-history' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-400" /> Submitted Leave Applications
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Track the status of your past and pending leave applications.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-800">
                  <th className="p-4">Leave Type</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4">Dates</th>
                  <th className="p-4">Reason</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Admin Comment</th>
                  <th className="p-4">Reviewed By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200 font-medium">
                {leaveRequests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-500 italic">
                      No leave applications submitted yet.
                    </td>
                  </tr>
                ) : (
                  leaveRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-800/50 transition">
                      <td className="p-4 font-bold text-white">{req.leaveType}</td>
                      <td className="p-4 font-mono text-amber-300">{req.durationDays} Days</td>
                      <td className="p-4 font-mono">
                        {req.startDate} to {req.endDate}
                        <br />
                        <span className="text-[10px] text-slate-500 font-mono">Applied: {req.appliedDate}</span>
                      </td>
                      <td className="p-4 text-slate-300 max-w-[200px] truncate" title={req.reason}>{req.reason}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getStatusBadge(req.status)}`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="p-4 text-slate-400 text-xs italic max-w-[200px] truncate" title={req.adminComments || ''}>
                        {req.adminComments || '--'}
                      </td>
                      <td className="p-4 text-slate-400">
                        {req.reviewedBy || 'Pending Admin'}
                        {req.reviewedAt && (
                          <>
                            <br />
                            <span className="text-[10px] text-slate-500 font-mono">{new Date(req.reviewedAt).toLocaleString()}</span>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW: MY SCHEDULE */}
      {activeTab === 'schedule' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-amber-400" /> My Weekly Shift & Class Schedule
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Your assigned studio slots, personal training appointments, and floor coverage times.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Morning HIIT Shift</span>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Mon / Wed / Fri
                </span>
              </div>
              <h4 className="text-base font-extrabold text-white">07:00 AM - 07:45 AM</h4>
              <p className="text-xs text-slate-400">Studio A - Main Fitness Deck | Capacity: 20 Members</p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Personal Training Slot</span>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  Daily
                </span>
              </div>
              <h4 className="text-base font-extrabold text-white">09:00 AM - 12:00 PM</h4>
              <p className="text-xs text-slate-400">Gym Floor & Heavy Strength Arena | 1-on-1 Coaching</p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Evening Conditioning</span>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Tue / Thu
                </span>
              </div>
              <h4 className="text-base font-extrabold text-white">05:00 PM - 06:00 PM</h4>
              <p className="text-xs text-slate-400">CrossFit Rig Box | Functional Fitness WOD</p>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: MY MEMBERS */}
      {activeTab === 'members' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" /> Assigned Gym Members & Clients
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                View client profiles and assign customized workout routines or diet blueprints.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assignedMembers.map((m) => (
              <div key={m.uid} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-lg">
                    {m.displayName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white">{m.displayName}</h4>
                    <span className="text-xs text-slate-400 block">{m.email}</span>
                  </div>
                </div>

                <div className="pt-2 text-xs text-slate-300 font-mono space-y-1 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div>Pass ID: {m.qrCodeId}</div>
                  <div>
                    Membership Status: <span className="text-emerald-400 font-bold">{m.status}</span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedMember(m)}
                  className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-xs font-bold text-amber-300 border border-slate-700 flex items-center justify-center gap-2"
                >
                  <Dumbbell className="w-4 h-4" /> Assign Custom Workout Plan
                </button>
              </div>
            ))}
          </div>

          {/* Modal to assign workout plan if member selected */}
          {selectedMember && (
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-white">Assign Workout to {selectedMember.displayName}</h3>
                  <button onClick={() => setSelectedMember(null)} className="text-slate-400 hover:text-white text-xs font-bold">
                    ✕
                  </button>
                </div>

                <form onSubmit={handleAssignPlan} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Routine Title</label>
                    <input
                      type="text"
                      required
                      value={workoutTitle}
                      onChange={(e) => setWorkoutTitle(e.target.value)}
                      className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Exercise #1</label>
                    <input
                      type="text"
                      required
                      value={ex1}
                      onChange={(e) => setEx1(e.target.value)}
                      className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Exercise #2</label>
                    <input
                      type="text"
                      required
                      value={ex2}
                      onChange={(e) => setEx2(e.target.value)}
                      className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl font-bold text-xs text-slate-950 bg-amber-400 hover:bg-amber-300 transition"
                  >
                    Confirm & Save Workout Routine
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW: RECEPTION TERMINAL */}
      {activeTab === 'reception' && role === 'receptionist' && (
        <ReceptionistDashboard onOpenInvoice={onOpenInvoice || (() => {})} onOpenQR={onOpenQR || (() => {})} />
      )}

      {/* VIEW: PROFILE */}
      {activeTab === 'profile' && (
        <div className="max-w-xl mx-auto p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <User className="w-5 h-5 text-amber-400" /> Staff Profile Details
            </h3>
            <p className="text-xs text-slate-400 mt-1">View and update your limited profile information.</p>
          </div>

          {profileSuccessMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
              ✅ Profile details updated successfully!
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                disabled
                value={userProfile?.displayName || ''}
                className="w-full py-2.5 px-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={userProfile?.email || ''}
                className="w-full py-2.5 px-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Emergency Contact Phone</label>
              <input
                type="tel"
                value={emergencyInput}
                onChange={(e) => setEmergencyInput(e.target.value)}
                className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl font-bold text-xs text-slate-950 bg-amber-400 hover:bg-amber-300 transition shadow-lg shadow-amber-500/20"
            >
              Save Profile Changes
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
