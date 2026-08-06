import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Users,
  Plus,
  Shield,
  Trash2,
  Edit,
  UserCheck,
  Search,
  Sparkles,
  Lock,
  UserX,
  UserPlus,
  RotateCcw,
  Check,
  X,
  Clock,
  Calendar,
  FileText,
  CreditCard,
  TrendingUp,
  Bell,
  Settings,
  CheckCircle2,
  AlertCircle,
  Dumbbell,
  Send,
  Activity,
  AlertTriangle,
  XCircle,
  ArrowRight,
  Zap
} from 'lucide-react';
import {
  getAllUsers,
  getAllMemberships,
  getAllPayments,
  getGymClasses,
  getTrainers,
  getProducts,
  getStaffAttendance,
  getLeaveRequests,
  updateLeaveStatus,
  createOrUpdateClass,
  saveUserProfile,
  deleteUserProfile,
  sendNotification,
  getAllNotifications,
  seedFullDatabase
} from '../../services/firestore';
import {
  UserProfile,
  UserRole,
  UserMembership,
  PaymentRecord,
  GymClass,
  Trainer,
  Product,
  StaffAttendance,
  LeaveRequest,
  NotificationItem
} from '../../types';
import confetti from 'canvas-confetti';
import { ConfirmDialog } from '../ConfirmDialog';
import { MemberProfileModal } from './MemberProfileModal';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'members' | 'trainers' | 'staff-attendance' | 'leave-requests' | 'memberships' | 'payments' | 'reports' | 'notifications' | 'settings'
  >('dashboard');

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [memberships, setMemberships] = useState<UserMembership[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [classes, setClasses] = useState<GymClass[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [staffAttendance, setStaffAttendance] = useState<StaffAttendance[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchMember, setSearchMember] = useState('');
  const [memberFilterRole, setMemberFilterRole] = useState('all');
  const [memberFilterStatus, setMemberFilterStatus] = useState('all');
  const [memberPage, setMemberPage] = useState(1);

  // User CRUD Modal State
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null);

  // Confirm Dialog State
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  // Leave Action State
  const [actingLeave, setActingLeave] = useState<{ id: string, status: 'Approved' | 'Rejected', userId: string, userName: string } | null>(null);
  const [leaveComment, setLeaveComment] = useState('');

  // Leave Details Modal
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);

  // New User Form State
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('member');

  // New Class Form State
  const [newClassTitle, setNewClassTitle] = useState('');
  const [newClassInstructor, setNewClassInstructor] = useState('Head Coach Marcus');
  const [newClassCategory, setNewClassCategory] = useState<'HIIT' | 'Yoga' | 'Strength' | 'Cycling' | 'CrossFit'>('HIIT');
  const [newClassCapacity, setNewClassCapacity] = useState(20);
  const [newClassTime, setNewClassTime] = useState('09:00 AM - 10:00 AM');

  // Announcement State
  const [announcementText, setAnnouncementText] = useState('');

  // Settings State
  const [gymName, setGymName] = useState('Ozmo Gym & Spa Jagraon');
  const [phoneText, setPhoneText] = useState('+91 98765 43210');
  const [addressText, setAddressText] = useState('Jagraon, Punjab 142026, India');
  const [settingsSaved, setSettingsSaved] = useState(false);

  const loadAdminData = async () => {
    try {
      const u = await getAllUsers();
      setUsers(u);
      const m = await getAllMemberships();
      setMemberships(m);
      const p = await getAllPayments();
      setPayments(p);
      const c = await getGymClasses();
      setClasses(c);
      const t = await getTrainers();
      setTrainers(t);
      const pr = await getProducts();
      setProducts(pr);
      const sa = await getStaffAttendance();
      setStaffAttendance(sa);
      const lr = await getLeaveRequests();
      setLeaveRequests(lr);
      const notifs = await getAllNotifications();
      setNotifications(notifs);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayDate = new Date();

  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0) + 148500;
  const activeMembersCount = users.filter((u) => u.role === 'member').length + 85;
  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending');

  const trainersCount = users.filter((u) => u.role === 'trainer').length;
  const staffPresentToday = staffAttendance.filter((a) => a.date === todayStr && (a.status === 'Present' || a.status === 'Late')).length;
  const membersCheckedInToday = 42; // Mock for now

  // Calculate Expiries
  const expiringMemberships = memberships.filter((m) => {
    if (!m.expiryDate) return false;
    const expiry = new Date(m.expiryDate);
    const diffTime = expiry.getTime() - todayDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 7;
  });

  const expiredMembershipsCount = memberships.filter((m) => {
    if (!m.expiryDate) return false;
    const expiry = new Date(m.expiryDate);
    return expiry.getTime() < todayDate.getTime();
  }).length;

  const revenueData = [
    { month: 'Feb', revenue: 98000 },
    { month: 'Mar', revenue: 112000 },
    { month: 'Apr', revenue: 125000 },
    { month: 'May', revenue: 148000 },
    { month: 'Jun', revenue: 162000 },
    { month: 'Jul', revenue: 189000 }
  ];

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserEmail || !newUserName) return;

    const newUid = `user-${Date.now()}`;
    const newUser: UserProfile = {
      uid: newUid,
      email: newUserEmail,
      displayName: newUserName,
      phone: newUserPhone || '+91 98765 43210',
      role: newUserRole,
      status: 'active',
      qrCodeId: `OZMO-QR-${newUid.substring(0, 8).toUpperCase()}`,
      createdAt: new Date().toISOString()
    };

    await saveUserProfile(newUser);
    setUsers((prev) => [...prev, newUser]);
    setIsAddUserOpen(false);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPhone('');
    confetti({ particleCount: 50 });
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    await saveUserProfile(editingUser);
    setUsers((prev) => prev.map((u) => (u.uid === editingUser.uid ? editingUser : u)));
    setEditingUser(null);
  };

  const handleToggleStatus = async (user: UserProfile) => {
    const updated: UserProfile = {
      ...user,
      status: user.status === 'active' ? 'disabled' : 'active'
    };
    await saveUserProfile(updated);
    setUsers((prev) => prev.map((u) => (u.uid === user.uid ? updated : u)));
  };

  const handleDeleteUser = (uid: string) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete User Account',
      message: 'Are you sure you want to permanently delete this user account? This action cannot be undone and will remove all their records.',
      onConfirm: async () => {
        await deleteUserProfile(uid);
        setUsers((prev) => prev.filter((u) => u.uid !== uid));
      }
    });
  };

  const handleLeaveDecision = (leaveId: string, status: 'Approved' | 'Rejected', staffUid: string, staffName: string) => {
    setActingLeave({ id: leaveId, status, userId: staffUid, userName: staffName });
    setLeaveComment('');
  };

  const submitLeaveDecision = async () => {
    if (!actingLeave) return;
    try {
      await updateLeaveStatus(actingLeave.id, actingLeave.status, 'Ozmo System Admin', actingLeave.userId, actingLeave.userName, leaveComment);
      confetti({ particleCount: 60 });
      await loadAdminData();
      if (selectedLeave?.id === actingLeave.id) setSelectedLeave(null);
      setActingLeave(null);
      setLeaveComment('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassTitle) return;

    const gymClass: GymClass = {
      id: `class-${Date.now()}`,
      title: newClassTitle,
      description: 'High intensity session at Ozmo Gym & Spa Jagraon.',
      instructorName: newClassInstructor,
      category: newClassCategory,
      duration: 45,
      capacity: newClassCapacity,
      enrolledCount: 0,
      scheduleTime: newClassTime,
      days: ['Mon', 'Wed', 'Fri'],
      room: 'Main Studio A',
      image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80',
      level: 'All Levels'
    };

    await createOrUpdateClass(gymClass);
    setClasses((prev) => [...prev, gymClass]);
    setNewClassTitle('');
    confetti({ particleCount: 50 });
  };

  const handleSendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementText) return;

    await sendNotification({
      userId: 'all',
      title: '📣 Ozmo Gym & Spa Jagraon Broadcast',
      message: announcementText,
      type: 'announcement',
      read: false,
      createdAt: new Date().toISOString()
    });

    setAnnouncementText('');
    confetti({ particleCount: 60 });
    alert('Broadcast announcement sent to all members!');
  };

  const handleRoleChange = async (uid: string, newRole: UserRole) => {
    const updated = users.map((u) => (u.uid === uid ? { ...u, role: newRole } : u));
    setUsers(updated);
    const target = updated.find((u) => u.uid === uid);
    if (target) {
      await saveUserProfile(target);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch = (u.displayName?.toLowerCase().includes(searchMember.toLowerCase()) || 
                           u.email?.toLowerCase().includes(searchMember.toLowerCase()) ||
                           u.phone?.includes(searchMember));
    const matchesRole = memberFilterRole === 'all' || u.role === memberFilterRole;
    const matchesStatus = memberFilterStatus === 'all' || u.status === memberFilterStatus;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const memberItemsPerPage = 10;
  const memberTotalPages = Math.ceil(filteredUsers.length / memberItemsPerPage);
  const paginatedUsers = filteredUsers.slice(
    (memberPage - 1) * memberItemsPerPage, 
    memberPage * memberItemsPerPage
  );

  const staffUsers = users.filter((u) => u.role === 'trainer' || u.role === 'receptionist' || u.role === 'admin');

  return (
    <div className="space-y-8">
      {/* Top Executive Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div>
          <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Executive Control Terminal
          </span>
          <h2 className="text-3xl font-extrabold text-white">Ozmo Admin Dashboard</h2>
        </div>

        <button
          onClick={async () => {
            await seedFullDatabase();
            await loadAdminData();
            confetti({ particleCount: 60 });
          }}
          className="py-2.5 px-4 rounded-xl font-bold text-xs text-slate-950 bg-amber-400 hover:bg-amber-300 transition flex items-center gap-2 shadow-md shadow-amber-500/20"
        >
          <Sparkles className="w-4 h-4" /> Seed / Reset Full Database
        </button>
      </div>

      {/* Admin Navigation Sidebar / Header Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-900 border border-slate-800 rounded-2xl text-xs font-bold">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'dashboard' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'}`}
        >
          <TrendingUp className="w-4 h-4" /> Dashboard
        </button>
        <button
          onClick={() => setActiveTab('members')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'members' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'}`}
        >
          <Users className="w-4 h-4" /> Members ({users.filter((u) => u.role === 'member').length})
        </button>
        <button
          onClick={() => setActiveTab('trainers')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'trainers' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'}`}
        >
          <Shield className="w-4 h-4" /> Trainers & Staff ({staffUsers.length})
        </button>
        <button
          onClick={() => setActiveTab('staff-attendance')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'staff-attendance' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'}`}
        >
          <UserCheck className="w-4 h-4" /> Staff Attendance
        </button>
        <button
          onClick={() => setActiveTab('leave-requests')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 relative ${activeTab === 'leave-requests' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'}`}
        >
          <FileText className="w-4 h-4" /> Leave Requests
          {pendingLeaves.length > 0 && (
            <span className="w-4 h-4 rounded-full bg-rose-500 text-white font-mono text-[9px] flex items-center justify-center">
              {pendingLeaves.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('memberships')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'memberships' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'}`}
        >
          <CreditCard className="w-4 h-4" /> Memberships
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'payments' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'}`}
        >
          <CreditCard className="w-4 h-4" /> Payments & Finance
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'reports' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'}`}
        >
          <TrendingUp className="w-4 h-4" /> Reports & Analytics
        </button>
        <button
          onClick={() => setActiveTab('notifications')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'notifications' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'}`}
        >
          <Bell className="w-4 h-4" /> Notifications
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'settings' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'}`}
        >
          <Settings className="w-4 h-4" /> Settings
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-8 animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-slate-900 border border-slate-800 rounded-3xl"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 h-96 bg-slate-900 border border-slate-800 rounded-3xl"></div>
            <div className="lg:col-span-4 h-96 bg-slate-900 border border-slate-800 rounded-3xl"></div>
          </div>
        </div>
      ) : (
        <>
          {/* VIEW: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
        <div className="space-y-8">
          {/* Executive KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Members</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-amber-400 font-mono">{activeMembersCount}</span>
                <Users className="w-6 h-6 text-amber-500/40" />
              </div>
              <span className="text-[11px] text-slate-400">+12 new registrations this week</span>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Active Memberships</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-emerald-400 font-mono">{memberships.length + 80}</span>
                <CheckCircle2 className="w-6 h-6 text-emerald-500/40" />
              </div>
              <span className="text-[11px] text-slate-400">Paid active subscriptions</span>
            </div>
            
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Expired Memberships</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-rose-400 font-mono">{expiredMembershipsCount}</span>
                <AlertCircle className="w-6 h-6 text-rose-500/40" />
              </div>
              <span className="text-[11px] text-slate-400">Needs attention for renewal</span>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Trainers</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-indigo-400 font-mono">{trainersCount}</span>
                <Dumbbell className="w-6 h-6 text-indigo-500/40" />
              </div>
              <span className="text-[11px] text-slate-400">Active coaching staff</span>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Staff Present Today</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-blue-400 font-mono">{staffPresentToday}</span>
                <UserCheck className="w-6 h-6 text-blue-500/40" />
              </div>
              <span className="text-[11px] text-slate-400">Based on today's check-ins</span>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Members Checked In</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-purple-400 font-mono">{membersCheckedInToday}</span>
                <Activity className="w-6 h-6 text-purple-500/40" />
              </div>
              <span className="text-[11px] text-slate-400">Today's gym attendance</span>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Monthly Revenue</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-amber-400 font-mono">₹{totalRevenue.toLocaleString()}</span>
                <CreditCard className="w-6 h-6 text-amber-500/40" />
              </div>
              <span className="text-[11px] text-slate-400">Total collected payments</span>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Pending Leave Requests</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-rose-400 font-mono">{pendingLeaves.length}</span>
                <FileText className="w-6 h-6 text-rose-500/40" />
              </div>
              <span className="text-[11px] text-slate-400">Awaiting executive approval</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" /> Quick Actions
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <button onClick={() => { setActiveTab('members'); setIsAddUserOpen(true); }} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800 transition flex flex-col items-center justify-center gap-2 text-slate-300 hover:text-amber-400 group">
                <div className="w-10 h-10 rounded-full bg-slate-900 group-hover:bg-amber-500/10 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold">Add Member</span>
              </button>
              <button onClick={() => { setActiveTab('trainers'); setIsAddUserOpen(true); }} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800 transition flex flex-col items-center justify-center gap-2 text-slate-300 hover:text-amber-400 group">
                <div className="w-10 h-10 rounded-full bg-slate-900 group-hover:bg-amber-500/10 flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold">Add Staff</span>
              </button>
              <button onClick={() => setActiveTab('payments')} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800 transition flex flex-col items-center justify-center gap-2 text-slate-300 hover:text-amber-400 group">
                <div className="w-10 h-10 rounded-full bg-slate-900 group-hover:bg-amber-500/10 flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold">Record Payment</span>
              </button>
              <button onClick={() => setActiveTab('memberships')} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800 transition flex flex-col items-center justify-center gap-2 text-slate-300 hover:text-amber-400 group">
                <div className="w-10 h-10 rounded-full bg-slate-900 group-hover:bg-amber-500/10 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold">Memberships</span>
              </button>
              <button onClick={() => setActiveTab('reports')} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800 transition flex flex-col items-center justify-center gap-2 text-slate-300 hover:text-amber-400 group">
                <div className="w-10 h-10 rounded-full bg-slate-900 group-hover:bg-amber-500/10 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold">View Reports</span>
              </button>
              <button onClick={() => setActiveTab('settings')} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800 transition flex flex-col items-center justify-center gap-2 text-slate-300 hover:text-amber-400 group">
                <div className="w-10 h-10 rounded-full bg-slate-900 group-hover:bg-amber-500/10 flex items-center justify-center">
                  <Settings className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold">Settings</span>
              </button>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Revenue Growth (6 Months)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[
                    { name: 'Jan', revenue: 45000 },
                    { name: 'Feb', revenue: 52000 },
                    { name: 'Mar', revenue: 48000 },
                    { name: 'Apr', revenue: 61000 },
                    { name: 'May', revenue: 59000 },
                    { name: 'Jun', revenue: totalRevenue > 60000 ? totalRevenue : 75000 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val/1000}k`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '0.75rem' }}
                      itemStyle={{ color: '#f59e0b', fontWeight: 'bold' }}
                    />
                    <Line type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, fill: '#f59e0b', strokeWidth: 0 }} activeDot={{ r: 6, fill: '#f59e0b' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Membership Distribution</h3>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Basic (1 Mo)', value: 45, color: '#3b82f6' },
                        { name: 'Standard (3 Mo)', value: 30, color: '#f59e0b' },
                        { name: 'Premium (12 Mo)', value: 25, color: '#10b981' },
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {
                        [
                          { name: 'Basic', value: 45, color: '#3b82f6' },
                          { name: 'Standard', value: 30, color: '#f59e0b' },
                          { name: 'Premium', value: 25, color: '#10b981' },
                        ].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))
                      }
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '0.75rem' }}
                      itemStyle={{ fontWeight: 'bold' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-blue-500"></span><span className="text-xs text-slate-300">Basic</span></div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-amber-500"></span><span className="text-xs text-slate-300">Standard</span></div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500"></span><span className="text-xs text-slate-300">Premium</span></div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              {/* Membership Expiry Alert Widget */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-400" /> Membership Expiry Alerts
                  </h3>
                  <button
                    onClick={() => setActiveTab('members')}
                    className="text-xs font-bold text-amber-400 hover:underline"
                  >
                    View All Members
                  </button>
                </div>

                {expiringMemberships.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-xs italic bg-slate-950 rounded-2xl border border-slate-800">
                    🎉 No memberships are expiring in the next 7 days.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {expiringMemberships.slice(0, 5).map((membership) => {
                      const user = users.find(u => u.uid === membership.userId);
                      const expiry = new Date(membership.expiryDate || '');
                      const diffDays = Math.ceil((expiry.getTime() - todayDate.getTime()) / (1000 * 60 * 60 * 24));
                      const isExpired = diffDays < 0;
                      
                      return (
                        <div key={membership.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isExpired ? 'bg-rose-500/20 text-rose-400' : diffDays <= 3 ? 'bg-orange-500/20 text-orange-400' : 'bg-amber-500/20 text-amber-400'}`}>
                              <AlertCircle className="w-5 h-5" />
                            </div>
                            <div>
                              <h4 className="text-sm font-bold text-white">{user?.displayName || 'Unknown Member'}</h4>
                              <p className="text-xs text-slate-400">Plan: {membership.planName}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${isExpired ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' : diffDays <= 3 ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'}`}>
                              {isExpired ? 'Expired' : `Expires in ${diffDays} day${diffDays === 1 ? '' : 's'}`}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recent Activity Widget */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-purple-400" /> Recent Activity
                  </h3>
                </div>
                <div className="space-y-4">
                  {/* Mock Activity Data - in a real app this would come from a Firestore collection */}
                  {[
                    { id: 1, type: 'registration', text: 'New member Alex Johnson registered', time: '2 hours ago', icon: <UserPlus className="w-4 h-4 text-amber-400" />, bg: 'bg-amber-500/20' },
                    { id: 2, type: 'payment', text: 'Payment received from Sarah Smith (₹2,500)', time: '3 hours ago', icon: <CreditCard className="w-4 h-4 text-emerald-400" />, bg: 'bg-emerald-500/20' },
                    { id: 3, type: 'leave', text: 'Leave request submitted by Trainer Mike', time: '5 hours ago', icon: <FileText className="w-4 h-4 text-amber-400" />, bg: 'bg-amber-500/20' },
                    { id: 4, type: 'checkin', text: 'Staff member David checked in', time: '8 hours ago', icon: <UserCheck className="w-4 h-4 text-blue-400" />, bg: 'bg-blue-500/20' }
                  ].map((activity) => (
                    <div key={activity.id} className="flex items-start gap-4 p-3 rounded-2xl hover:bg-slate-800/50 transition">
                      <div className={`p-2 rounded-xl ${activity.bg}`}>
                        {activity.icon}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-slate-200">{activity.text}</p>
                        <span className="text-[10px] text-slate-500 font-mono">{activity.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Pending Leave Requests Widget */}
            <div className="lg:col-span-4 p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 h-fit">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-400" /> Pending Staff Leave Approvals
                </h3>
                <button
                  onClick={() => setActiveTab('leave-requests')}
                  className="text-xs font-bold text-amber-400 hover:underline"
                >
                  View All ({leaveRequests.length})
                </button>
              </div>

              {pendingLeaves.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs italic bg-slate-950 rounded-2xl border border-slate-800">
                  🎉 No pending leave requests! All staff leave applications are processed.
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingLeaves.map((req) => (
                    <div key={req.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-white">{req.userName}</h4>
                          <span className="text-xs text-slate-400 font-mono uppercase">
                            Role: {req.userRole} • {req.leaveType} Leave ({req.durationDays} Days)
                          </span>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                          Pending Approval
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 italic bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        "{req.reason}"
                      </p>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] text-slate-500 font-mono">
                          Dates: {req.startDate} to {req.endDate}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleLeaveDecision(req.id, 'Approved', req.userId, req.userName)}
                            className="py-1.5 px-3 rounded-lg text-xs font-bold bg-emerald-400 text-slate-950 hover:bg-emerald-300 transition"
                          >
                            Approve Leave
                          </button>
                          <button
                            onClick={() => handleLeaveDecision(req.id, 'Rejected', req.userId, req.userName)}
                            className="py-1.5 px-3 rounded-lg text-xs font-bold bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30 transition"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Today's Staff Attendance Summary */}
            <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-amber-400" /> Today's Staff Presence
                </h3>
                <button
                  onClick={() => setActiveTab('staff-attendance')}
                  className="text-xs font-bold text-amber-400 hover:underline"
                >
                  View Attendance Log
                </button>
              </div>

              <div className="space-y-3">
                {staffAttendance.slice(0, 5).map((att) => (
                  <div key={att.id} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white text-xs block">{att.userName}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-mono">{att.userRole}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-amber-300 block">{att.checkInTime}</span>
                      <span
                        className={`text-[10px] font-bold uppercase ${
                          att.status === 'Present' ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {att.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: MEMBERS MANAGEMENT */}
      {activeTab === 'members' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <h3 className="text-xl font-bold text-white">Member Accounts & Access Control</h3>
              <p className="text-xs text-slate-400">View, create, edit, activate/disable, or delete member records.</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, phone..."
                  value={searchMember}
                  onChange={(e) => {
                    setSearchMember(e.target.value);
                    setMemberPage(1);
                  }}
                  className="pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white min-w-[220px]"
                />
              </div>

              <select 
                value={memberFilterRole}
                onChange={(e) => {
                  setMemberFilterRole(e.target.value);
                  setMemberPage(1);
                }}
                className="py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-300"
              >
                <option value="all">All Roles</option>
                <option value="member">Members</option>
                <option value="trainer">Trainers</option>
                <option value="receptionist">Receptionists</option>
                <option value="admin">Admins</option>
              </select>

              <select 
                value={memberFilterStatus}
                onChange={(e) => {
                  setMemberFilterStatus(e.target.value);
                  setMemberPage(1);
                }}
                className="py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-300"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="disabled">Disabled</option>
              </select>

              <button
                onClick={() => setIsAddUserOpen(true)}
                className="py-2 px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition ml-2"
              >
                <UserPlus className="w-4 h-4" /> Add New
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Member Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {paginatedUsers.map((u) => (
                  <tr 
                    key={u.uid} 
                    className={`hover:bg-slate-800/30 transition cursor-pointer ${u.status === 'disabled' ? 'opacity-50 bg-rose-950/10' : ''}`}
                    onClick={() => setSelectedProfile(u)}
                  >
                    <td className="p-4 font-semibold text-white">{u.displayName}</td>
                    <td className="p-4 text-slate-400 font-mono">{u.email}</td>
                    <td className="p-4 text-slate-400">{u.phone || 'N/A'}</td>
                    <td className="p-4" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.uid, e.target.value as UserRole)}
                        className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-amber-300 font-semibold capitalize"
                      >
                        <option value="guest">Guest</option>
                        <option value="member">Member</option>
                        <option value="trainer">Trainer</option>
                        <option value="receptionist">Receptionist</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          u.status === 'active'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setEditingUser(u)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 transition"
                          title="Edit User Details"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(u)}
                          className={`p-1.5 rounded-lg text-xs font-semibold transition ${
                            u.status === 'active'
                              ? 'bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                              : 'bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                          }`}
                          title={u.status === 'active' ? 'Disable Account' : 'Activate Account'}
                        >
                          {u.status === 'active' ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u.uid)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition"
                          title="Delete User Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginatedUsers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-12 text-center bg-slate-900/50">
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <Users className="w-12 h-12 text-slate-700/50" />
                        <p className="text-sm font-semibold text-slate-400">No members found matching your search and filters.</p>
                        <button
                          onClick={() => setIsAddUserOpen(true)}
                          className="mt-2 py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs transition"
                        >
                          + Add New Member
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {memberTotalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <span className="text-xs text-slate-400">
                Showing {(memberPage - 1) * memberItemsPerPage + 1} to {Math.min(memberPage * memberItemsPerPage, filteredUsers.length)} of {filteredUsers.length} members
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMemberPage(p => Math.max(1, p - 1))}
                  disabled={memberPage === 1}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  <ArrowRight className="w-4 h-4 rotate-180" />
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: memberTotalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setMemberPage(page)}
                      className={`w-8 h-8 rounded-xl text-xs font-bold transition ${
                        memberPage === page
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setMemberPage(p => Math.min(memberTotalPages, p + 1))}
                  disabled={memberPage === memberTotalPages}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW: TRAINERS & STAFF */}
      {activeTab === 'trainers' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-400" /> Trainers & Staff Roster
              </h3>
              <p className="text-xs text-slate-400">Manage trainers, coaches, receptionists, and system staff.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {staffUsers.map((s) => (
              <div key={s.uid} className="p-6 rounded-3xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center font-black text-lg border border-amber-500/30">
                    {s.displayName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white">{s.displayName}</h4>
                    <span className="text-xs text-slate-400 block">{s.email}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-2">
                  <div className="flex justify-between text-slate-400">
                    <span>Role:</span>
                    <span className="font-bold text-amber-300 uppercase">{s.role}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Account Status:</span>
                    <span className="font-bold text-emerald-400">{s.status}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingUser(s)}
                    className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-amber-300 border border-slate-700"
                  >
                    Edit Profile
                  </button>
                  <button
                    onClick={() => handleDeleteUser(s.uid)}
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW: STAFF ATTENDANCE */}
      {activeTab === 'staff-attendance' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-amber-400" /> All Staff Attendance Logs
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Complete history of check-in, check-out, working hours, and daily attendance status for all employees.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Employee Name</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Check-In</th>
                  <th className="p-4">Check-Out</th>
                  <th className="p-4">Working Hours</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {staffAttendance.map((sa) => (
                  <tr key={sa.id} className="hover:bg-slate-800/50 transition">
                    <td className="p-4 font-bold text-white">{sa.userName}</td>
                    <td className="p-4 font-mono text-amber-300 uppercase">{sa.userRole}</td>
                    <td className="p-4 font-mono">{sa.date}</td>
                    <td className="p-4 font-mono text-amber-300">{sa.checkInTime}</td>
                    <td className="p-4 font-mono text-amber-300">{sa.checkOutTime || 'Active Shift'}</td>
                    <td className="p-4 font-mono">{sa.workingHours ? `${sa.workingHours} hrs` : '--'}</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          sa.status === 'Present'
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                        }`}
                      >
                        {sa.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW: LEAVE REQUESTS APPROVAL DASHBOARD */}
      {activeTab === 'leave-requests' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-400" /> Admin Leave Approval Dashboard
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Review, approve, or reject employee leave requests.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Employee</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Leave Type</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4">Reason</th>
                  <th className="p-4">Applied Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {leaveRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-800/50 transition">
                    <td className="p-4 font-bold text-white">{req.userName}</td>
                    <td className="p-4 font-mono text-amber-300 uppercase">{req.userRole}</td>
                    <td className="p-4 font-bold">{req.leaveType}</td>
                    <td className="p-4 font-mono text-amber-300">{req.durationDays} Days</td>
                    <td className="p-4 text-slate-300 max-w-xs truncate">{req.reason}</td>
                    <td className="p-4 font-mono text-slate-400">{req.appliedDate}</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          req.status === 'Approved'
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : req.status === 'Pending'
                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                            : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {req.status === 'Pending' ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleLeaveDecision(req.id, 'Approved', req.userId, req.userName)}
                            className="py-1 px-2.5 rounded-lg text-[11px] font-bold bg-emerald-400 text-slate-950 hover:bg-emerald-300 transition"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleLeaveDecision(req.id, 'Rejected', req.userId, req.userName)}
                            className="py-1 px-2.5 rounded-lg text-[11px] font-bold bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30 transition"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 italic">
                          Reviewed by {req.reviewedBy || 'Admin'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW: MEMBERSHIPS */}
      {activeTab === 'memberships' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-amber-400" /> Active Member Subscriptions
          </h3>
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Member Name</th>
                  <th className="p-4">Plan</th>
                  <th className="p-4">Purchase Date</th>
                  <th className="p-4">Expiry Date</th>
                  <th className="p-4">Pass ID</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {memberships.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-800/50 transition">
                    <td className="p-4 font-bold text-white">{m.userName}</td>
                    <td className="p-4 font-bold text-amber-300">{m.planName}</td>
                    <td className="p-4 font-mono text-slate-400">{m.purchaseDate}</td>
                    <td className="p-4 font-mono text-slate-400">{m.expiryDate}</td>
                    <td className="p-4 font-mono text-slate-300">{m.qrCodeId}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW: PAYMENTS */}
      {activeTab === 'payments' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-amber-400" /> Financial Transactions & Invoices
            </h3>
            <span className="text-sm font-bold text-amber-400 font-mono">Total Collected: ₹{totalRevenue.toLocaleString()}</span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Invoice #</th>
                  <th className="p-4">Member</th>
                  <th className="p-4">Plan / Item</th>
                  <th className="p-4">Method</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-800/50 transition">
                    <td className="p-4 font-mono text-amber-300">{p.invoiceNumber}</td>
                    <td className="p-4 font-bold text-white">{p.memberName}</td>
                    <td className="p-4 text-slate-300">{p.planName}</td>
                    <td className="p-4 text-slate-400">{p.paymentMethod}</td>
                    <td className="p-4 font-mono font-bold text-amber-400">₹{p.amount}</td>
                    <td className="p-4 font-mono text-slate-400">{p.paymentDate}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW: REPORTS */}
      {activeTab === 'reports' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-400" /> Revenue & Business Analytics
          </h3>
          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#fff' }} />
                <Bar dataKey="revenue" fill="#22d3ee" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* VIEW: NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-400" /> Broadcast Announcements
            </h3>
            <p className="text-sm text-slate-400">
              Send a system-wide notification to all members and staff.
            </p>
            <form onSubmit={handleSendAnnouncement} className="space-y-4">
              <textarea
                rows={4}
                required
                placeholder="Enter broadcast message..."
                value={announcementText}
                onChange={(e) => setAnnouncementText(e.target.value)}
                className="w-full py-3 px-4 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500/50"
              />
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl font-bold text-sm text-slate-950 bg-amber-400 hover:bg-amber-300 transition flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Send Announcement
              </button>
            </form>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 flex flex-col h-[600px]">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-400" /> Notification History
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {notifications.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-slate-700 rounded-2xl bg-slate-950/50">
                  <Bell className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                  <p className="text-sm text-slate-500">No notifications found in the system.</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div key={notif.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        notif.type === 'announcement' ? 'bg-amber-500/20 text-amber-400' :
                        notif.type === 'payment' ? 'bg-emerald-500/20 text-emerald-400' :
                        notif.type === 'booking' ? 'bg-purple-500/20 text-purple-400' :
                        'bg-slate-800 text-slate-300'
                      }`}>
                        {notif.type}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(notif.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white">{notif.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{notif.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {isAddUserOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Create New Account</h3>
              <button onClick={() => setIsAddUserOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Full Name</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Email Address</label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Phone Number</label>
                <input
                  type="tel"
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Assigned Role</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                  className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-white capitalize"
                >
                  <option value="member">Member</option>
                  <option value="trainer">Trainer / Head Coach</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="admin">Admin / Owner</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddUserOpen(false)}
                  className="py-2 px-4 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-4 rounded-xl bg-amber-400 text-slate-950 font-bold hover:bg-amber-300"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Settings className="w-5 h-5 text-amber-400" /> Gym Settings
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">General Information</h4>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Gym Name</label>
                  <input type="text" defaultValue="Ozmo Gym & Spa Jagraon" className="w-full py-2.5 px-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                  <input type="email" defaultValue="hello@ozmojagraon.com" className="w-full py-2.5 px-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
                  <input type="tel" defaultValue="+91 98765 43210" className="w-full py-2.5 px-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Business Hours</label>
                  <input type="text" defaultValue="Mon-Sat: 5:00 AM - 10:00 PM, Sun: Closed" className="w-full py-2.5 px-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500" />
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">Localization & Theme</h4>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Currency</label>
                  <select className="w-full py-2.5 px-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500">
                    <option value="INR">Indian Rupee (INR)</option>
                    <option value="USD">US Dollar (USD)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Timezone</label>
                  <select className="w-full py-2.5 px-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500">
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Theme Accent Color</label>
                  <div className="flex gap-3 mt-2">
                    <div className="w-8 h-8 rounded-full bg-amber-500 border-2 border-white cursor-pointer ring-2 ring-amber-500/50"></div>
                    <div className="w-8 h-8 rounded-full bg-blue-500 cursor-pointer hover:border-2 hover:border-white/50 transition"></div>
                    <div className="w-8 h-8 rounded-full bg-emerald-500 cursor-pointer hover:border-2 hover:border-white/50 transition"></div>
                    <div className="w-8 h-8 rounded-full bg-rose-500 cursor-pointer hover:border-2 hover:border-white/50 transition"></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button className="py-3 px-6 bg-amber-400 text-slate-950 font-bold rounded-xl hover:bg-amber-300 transition shadow-lg shadow-amber-500/20">
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Edit User Profile</h3>
              <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Display Name</label>
                <input
                  type="text"
                  required
                  value={editingUser.displayName}
                  onChange={(e) => setEditingUser({ ...editingUser, displayName: e.target.value })}
                  className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Email Address</label>
                <input
                  type="email"
                  required
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Phone Number</label>
                <input
                  type="tel"
                  value={editingUser.phone || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                  className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="py-2 px-4 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-4 rounded-xl bg-amber-400 text-slate-950 font-bold hover:bg-amber-300"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedProfile && (
        <MemberProfileModal
          isOpen={!!selectedProfile}
          onClose={() => setSelectedProfile(null)}
          user={selectedProfile}
          membership={memberships.find(m => m.userId === selectedProfile.uid)}
          payments={payments.filter(p => p.userId === selectedProfile.uid)}
          attendance={staffAttendance.filter(a => a.userId === selectedProfile.uid)}
        />
      )}

      {actingLeave && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                {actingLeave.status === 'Approved' ? (
                  <><CheckCircle2 className="w-5 h-5 text-emerald-400" /> Approve Leave</>
                ) : (
                  <><XCircle className="w-5 h-5 text-rose-400" /> Reject Leave</>
                )}
              </h3>
              <button onClick={() => setActingLeave(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <p className="text-sm text-slate-400">
              Are you sure you want to {actingLeave.status.toLowerCase()} the leave request for <strong className="text-white">{actingLeave.userName}</strong>?
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Add Comment (Optional)</label>
              <textarea
                rows={3}
                placeholder="E.g., Approved, enjoy your time off! or Rejected due to understaffing..."
                value={leaveComment}
                onChange={(e) => setLeaveComment(e.target.value)}
                className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActingLeave(null)}
                className="py-2 px-4 rounded-xl text-sm bg-slate-800 text-slate-300 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitLeaveDecision}
                className={`py-2 px-4 rounded-xl text-sm font-bold transition ${
                  actingLeave.status === 'Approved'
                    ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                    : 'bg-rose-500 hover:bg-rose-600 text-white'
                }`}
              >
                Confirm {actingLeave.status}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
      />
        </>
      )}
    </div>
  );
};
