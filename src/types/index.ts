export type UserRole = 'guest' | 'member' | 'trainer' | 'receptionist' | 'admin';

export type PlanType = 'Monthly' | 'Quarterly' | 'Half-Yearly' | 'Yearly';

export type AttendanceStatus = 'Present' | 'Late' | 'Half Day' | 'Absent';

export type LeaveType = 'Casual' | 'Sick' | 'Emergency' | 'Paid Leave';
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  photoURL?: string;
  phone?: string;
  status: 'active' | 'suspended' | 'expired' | 'disabled';
  qrCodeId: string;
  membershipId?: string;
  createdAt: string;
  emergencyContact?: string;
  assignedTrainerId?: string;
  department?: string;
  joiningDate?: string;
}

export interface StaffAttendance {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  date: string; // YYYY-MM-DD
  checkInTime: string; // e.g. "09:00 AM"
  checkOutTime?: string; // e.g. "05:00 PM"
  workingHours?: number; // e.g. 8.0
  status: AttendanceStatus;
  notes?: string;
}

export interface LeaveRequest {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  leaveType: LeaveType;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
  attachmentUrl?: string;
  status: LeaveStatus;
  appliedDate: string; // YYYY-MM-DD
  reviewedBy?: string;
  reviewedAt?: string;
  durationDays: number;
  adminComments?: string;
}

export interface MembershipPlan {
  id: string;
  name: PlanType;
  price: number;
  durationMonths: number;
  benefits: string[];
  recommended?: boolean;
  badge?: string;
}

export interface UserMembership {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  planName: PlanType;
  price: number;
  purchaseDate: string;
  expiryDate: string;
  status: 'active' | 'expired' | 'frozen' | 'cancelled';
  qrCodeId: string;
  freezeCount: number;
  autoRenew: boolean;
}

export interface PaymentRecord {
  id: string;
  userId: string;
  memberName: string;
  memberEmail: string;
  amount: number;
  planName: string;
  paymentMethod: 'Credit Card' | 'Cash' | 'UPI/QR' | 'Bank Transfer' | 'UPI/Razorpay' | 'Net Banking' | 'Wallet';
  paymentDate: string;
  invoiceNumber: string;
  status: 'Completed' | 'Pending' | 'Refunded';
  itemsSummary?: string;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  memberName: string;
  memberEmail: string;
  planName: string;
  timestamp: string;
  type: 'check-in' | 'check-out';
  verifiedBy: string; // e.g. 'Self QR' or 'Receptionist'
}

export interface ClassBooking {
  id: string;
  userId: string;
  memberName: string;
  memberEmail: string;
  type: 'class' | 'trainer' | 'nutrition';
  title: string;
  instructorName: string;
  date: string;
  timeSlot: string;
  status: 'confirmed' | 'cancelled' | 'attended';
  bookedAt: string;
  room?: string;
}

export interface GymClass {
  id: string;
  title: string;
  description: string;
  instructorId?: string;
  instructorName: string;
  category: 'HIIT' | 'Yoga' | 'Strength' | 'Cycling' | 'Boxing' | 'Pilates' | 'CrossFit';
  duration: number; // minutes
  capacity: number;
  enrolledCount: number;
  scheduleTime: string;
  days: string[];
  room: string;
  image: string;
  level: 'All Levels' | 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface ExerciseItem {
  id: string;
  name: string;
  category: string;
  sets: number;
  reps: string;
  restSeconds: number;
  videoUrl?: string;
  notes?: string;
  completed?: boolean;
}

export interface WorkoutPlan {
  id: string;
  userId: string;
  memberEmail: string;
  memberName: string;
  trainerId: string;
  trainerName: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  exercises: ExerciseItem[];
  assignedDate: string;
}

export interface MealItem {
  time: string;
  mealName: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DietPlan {
  id: string;
  userId: string;
  memberEmail: string;
  memberName: string;
  trainerId: string;
  trainerName: string;
  title: string;
  dailyCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  waterLitres: number;
  meals: MealItem[];
  supplements: string[];
  notes?: string;
}

export interface BodyMeasurement {
  id: string;
  userId: string;
  date: string;
  weight: number; // kg
  height: number; // cm
  bmi: number;
  bodyFatPercentage?: number;
  chest?: number; // cm
  waist?: number; // cm
  arms?: number; // cm
  legs?: number; // cm
  photoUrlBefore?: string;
  photoUrlAfter?: string;
  notes?: string;
}

export interface NotificationItem {
  id: string;
  userId: string; // 'all' or specific userId
  title: string;
  message: string;
  type: 'expiry' | 'booking' | 'announcement' | 'system';
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface Trainer {
  id: string;
  name: string;
  email: string;
  specialization: string;
  bio: string;
  experienceYears: number;
  rating: number;
  photoURL: string;
  phone: string;
  availableSlots: string[];
}

export interface Product {
  id: string;
  name: string;
  category: 'Supplements' | 'Apparel' | 'Equipment' | 'Accessories';
  price: number;
  originalPrice?: number;
  stock: number;
  description: string;
  image: string;
  rating: number;
  badge?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  totalAmount: number;
  paymentStatus: 'Paid' | 'Pending';
  orderStatus: 'Processing' | 'Shipped' | 'Delivered';
  createdAt: string;
  shippingAddress: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: 'Nutrition' | 'Workouts' | 'Recovery' | 'Lifestyle';
  authorName: string;
  authorRole: string;
  date: string;
  readTime: string;
  image: string;
  tags: string[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Equipment' | 'Classes' | 'Community' | 'Facilities';
  imageUrl: string;
  caption?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  photo: string;
  content: string;
  rating: number;
  transformation?: string;
}

export interface SystemSettings {
  gymName: string;
  address: string;
  phone: string;
  email: string;
  openingHours: string;
  googleMapsEmbed: string;
  announcementBar: string;
  currency: string;
}
