import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';
import {
  UserProfile,
  UserMembership,
  PaymentRecord,
  AttendanceRecord,
  ClassBooking,
  GymClass,
  WorkoutPlan,
  DietPlan,
  BodyMeasurement,
  NotificationItem,
  Trainer,
  Product,
  Order,
  BlogPost,
  GalleryItem,
  Testimonial,
  SystemSettings,
  StaffAttendance,
  LeaveRequest
} from '../types';
import {
  INITIAL_MEMBERSHIP_PLANS,
  INITIAL_CLASSES,
  INITIAL_TRAINERS,
  INITIAL_PRODUCTS,
  INITIAL_BLOGS,
  INITIAL_GALLERY,
  INITIAL_TESTIMONIALS,
  INITIAL_SETTINGS,
  INITIAL_STAFF_ATTENDANCE,
  INITIAL_LEAVE_REQUESTS
} from '../lib/seedData';

// User profile operations
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const docRef = doc(db, 'users', uid);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    return null;
  } catch (err) {
    console.error('Error fetching user profile:', err);
    return null;
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  try {
    const docRef = doc(db, 'users', profile.uid);
    await setDoc(docRef, profile, { merge: true });
  } catch (err) {
    console.error('Error saving user profile:', err);
  }
}

export async function deleteUserProfile(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (err) {
    console.error('Error deleting user profile:', err);
  }
}

export async function getAllUsers(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs.map(d => d.data() as UserProfile);
  } catch (err) {
    console.error('Error getting all users:', err);
    return [];
  }
}

// Memberships
export async function getUserMembership(userId: string): Promise<UserMembership | null> {
  try {
    const q = query(
      collection(db, 'memberships'),
      where('userId', '==', userId),
      where('status', 'in', ['active', 'frozen'])
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const docData = snap.docs[0];
      return { id: docData.id, ...docData.data() } as UserMembership;
    }
    return null;
  } catch (err) {
    console.error('Error getting user membership:', err);
    return null;
  }
}

export async function createOrUpdateMembership(membership: Omit<UserMembership, 'id'>, id?: string): Promise<string> {
  try {
    if (id) {
      await setDoc(doc(db, 'memberships', id), membership, { merge: true });
      return id;
    } else {
      const docRef = await addDoc(collection(db, 'memberships'), membership);
      return docRef.id;
    }
  } catch (err) {
    console.error('Error saving membership:', err);
    throw err;
  }
}

export async function getAllMemberships(): Promise<UserMembership[]> {
  try {
    const snap = await getDocs(collection(db, 'memberships'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as UserMembership);
  } catch (err) {
    console.error('Error getting all memberships:', err);
    return [];
  }
}

// Payments
export async function createPaymentRecord(payment: Omit<PaymentRecord, 'id'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'payments'), payment);
    return docRef.id;
  } catch (err) {
    console.error('Error creating payment:', err);
    throw err;
  }
}

export async function getUserPayments(userId: string): Promise<PaymentRecord[]> {
  try {
    const q = query(collection(db, 'payments'), where('userId', '==', userId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as PaymentRecord);
  } catch (err) {
    console.error('Error getting payments:', err);
    return [];
  }
}

export async function getAllPayments(): Promise<PaymentRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'payments'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as PaymentRecord);
  } catch (err) {
    console.error('Error getting all payments:', err);
    return [];
  }
}

// Attendance
export async function recordAttendance(rec: Omit<AttendanceRecord, 'id'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'attendance'), rec);
    return docRef.id;
  } catch (err) {
    console.error('Error recording attendance:', err);
    throw err;
  }
}

export async function getUserAttendance(userId: string): Promise<AttendanceRecord[]> {
  try {
    const q = query(collection(db, 'attendance'), where('userId', '==', userId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as AttendanceRecord);
  } catch (err) {
    console.error('Error getting attendance:', err);
    return [];
  }
}

export async function getAllAttendance(): Promise<AttendanceRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'attendance'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as AttendanceRecord);
  } catch (err) {
    console.error('Error getting all attendance:', err);
    return [];
  }
}

// Classes
export async function getGymClasses(): Promise<GymClass[]> {
  try {
    const snap = await getDocs(collection(db, 'classes'));
    if (snap.empty) {
      for (const cls of INITIAL_CLASSES) {
        await setDoc(doc(db, 'classes', cls.id), cls);
      }
      return INITIAL_CLASSES;
    }
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as GymClass);
  } catch (err) {
    console.error('Error getting classes:', err);
    return INITIAL_CLASSES;
  }
}

export async function createOrUpdateClass(gymClass: GymClass): Promise<void> {
  try {
    await setDoc(doc(db, 'classes', gymClass.id), gymClass, { merge: true });
  } catch (err) {
    console.error('Error saving class:', err);
  }
}

// Bookings
export async function createBooking(booking: Omit<ClassBooking, 'id'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'bookings'), booking);
    return docRef.id;
  } catch (err) {
    console.error('Error creating booking:', err);
    throw err;
  }
}

export async function getUserBookings(userId: string): Promise<ClassBooking[]> {
  try {
    const q = query(collection(db, 'bookings'), where('userId', '==', userId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as ClassBooking);
  } catch (err) {
    console.error('Error getting user bookings:', err);
    return [];
  }
}

export async function getAllBookings(): Promise<ClassBooking[]> {
  try {
    const snap = await getDocs(collection(db, 'bookings'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as ClassBooking);
  } catch (err) {
    console.error('Error getting all bookings:', err);
    return [];
  }
}

export async function updateBookingStatus(bookingId: string, status: 'confirmed' | 'cancelled' | 'attended'): Promise<void> {
  try {
    await updateDoc(doc(db, 'bookings', bookingId), { status });
  } catch (err) {
    console.error('Error updating booking:', err);
  }
}

// Workouts & Diets
export async function getUserWorkoutPlan(userId: string): Promise<WorkoutPlan | null> {
  try {
    const q = query(collection(db, 'workouts'), where('userId', '==', userId));
    const snap = await getDocs(q);
    if (!snap.empty) {
      return { id: snap.docs[0].id, ...snap.docs[0].data() } as WorkoutPlan;
    }
    return null;
  } catch (err) {
    console.error('Error getting workout plan:', err);
    return null;
  }
}

export async function saveWorkoutPlan(plan: WorkoutPlan): Promise<void> {
  try {
    await setDoc(doc(db, 'workouts', plan.id), plan, { merge: true });
  } catch (err) {
    console.error('Error saving workout plan:', err);
  }
}

export async function getUserDietPlan(userId: string): Promise<DietPlan | null> {
  try {
    const q = query(collection(db, 'dietPlans'), where('userId', '==', userId));
    const snap = await getDocs(q);
    if (!snap.empty) {
      return { id: snap.docs[0].id, ...snap.docs[0].data() } as DietPlan;
    }
    return null;
  } catch (err) {
    console.error('Error getting diet plan:', err);
    return null;
  }
}

export async function saveDietPlan(plan: DietPlan): Promise<void> {
  try {
    await setDoc(doc(db, 'dietPlans', plan.id), plan, { merge: true });
  } catch (err) {
    console.error('Error saving diet plan:', err);
  }
}

// Body Measurements
export async function getUserMeasurements(userId: string): Promise<BodyMeasurement[]> {
  try {
    const q = query(collection(db, 'measurements'), where('userId', '==', userId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as BodyMeasurement);
  } catch (err) {
    console.error('Error getting measurements:', err);
    return [];
  }
}

export async function saveBodyMeasurement(measurement: Omit<BodyMeasurement, 'id'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'measurements'), measurement);
    return docRef.id;
  } catch (err) {
    console.error('Error saving measurement:', err);
    throw err;
  }
}

// Notifications

export async function sendNotification(notification: Omit<NotificationItem, 'id'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'notifications'), notification);
    return docRef.id;
  } catch (err) {
    console.error('Error sending notification:', err);
    throw err;
  }
}

export async function getAllNotifications(): Promise<NotificationItem[]> {
  try {
    const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as NotificationItem);
  } catch (err) {
    console.error('Error getting all notifications:', err);
    return [];
  }
}

export async function getUserNotifications(userId: string): Promise<NotificationItem[]> {
  try {
    const q = query(collection(db, 'notifications'), where('userId', 'in', ['all', userId]));
    const snap = await getDocs(q);
    // order by createdAt desc in memory since firestore needs a composite index for where + orderBy on different fields
    const notifs = snap.docs.map(d => ({ id: d.id, ...d.data() }) as NotificationItem);
    return notifs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    console.error('Error getting user notifications:', err);
    return [];
  }
}

// Products & Orders
export async function getProducts(): Promise<Product[]> {
  try {
    const snap = await getDocs(collection(db, 'products'));
    if (snap.empty) {
      for (const prod of INITIAL_PRODUCTS) {
        await setDoc(doc(db, 'products', prod.id), prod);
      }
      return INITIAL_PRODUCTS;
    }
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as Product);
  } catch (err) {
    console.error('Error getting products:', err);
    return INITIAL_PRODUCTS;
  }
}

export async function createOrder(order: Omit<Order, 'id'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'orders'), order);
    return docRef.id;
  } catch (err) {
    console.error('Error creating order:', err);
    throw err;
  }
}

export async function getAllOrders(): Promise<Order[]> {
  try {
    const snap = await getDocs(collection(db, 'orders'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as Order);
  } catch (err) {
    console.error('Error getting all orders:', err);
    return [];
  }
}

// Trainers, Blogs, Gallery, Testimonials
export async function getTrainers(): Promise<Trainer[]> {
  try {
    const snap = await getDocs(collection(db, 'trainers'));
    if (snap.empty) {
      for (const tr of INITIAL_TRAINERS) {
        await setDoc(doc(db, 'trainers', tr.id), tr);
      }
      return INITIAL_TRAINERS;
    }
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as Trainer);
  } catch (err) {
    return INITIAL_TRAINERS;
  }
}

export async function getBlogs(): Promise<BlogPost[]> {
  try {
    const snap = await getDocs(collection(db, 'blogs'));
    if (snap.empty) {
      for (const b of INITIAL_BLOGS) {
        await setDoc(doc(db, 'blogs', b.id), b);
      }
      return INITIAL_BLOGS;
    }
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as BlogPost);
  } catch (err) {
    return INITIAL_BLOGS;
  }
}

export async function getGallery(): Promise<GalleryItem[]> {
  try {
    const snap = await getDocs(collection(db, 'gallery'));
    if (snap.empty) {
      for (const g of INITIAL_GALLERY) {
        await setDoc(doc(db, 'gallery', g.id), g);
      }
      return INITIAL_GALLERY;
    }
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as GalleryItem);
  } catch (err) {
    return INITIAL_GALLERY;
  }
}

export async function getTestimonials(): Promise<Testimonial[]> {
  try {
    const snap = await getDocs(collection(db, 'testimonials'));
    if (snap.empty) {
      for (const t of INITIAL_TESTIMONIALS) {
        await setDoc(doc(db, 'testimonials', t.id), t);
      }
      return INITIAL_TESTIMONIALS;
    }
    return snap.docs.map(d => ({ id: d.id, ...d.data() }) as Testimonial);
  } catch (err) {
    return INITIAL_TESTIMONIALS;
  }
}

// Staff Attendance Operations
export async function getStaffAttendance(userId?: string): Promise<StaffAttendance[]> {
  try {
    const snap = await getDocs(collection(db, 'staffAttendance'));
    if (snap.empty) {
      for (const sa of INITIAL_STAFF_ATTENDANCE) {
        await setDoc(doc(db, 'staffAttendance', sa.id), sa);
      }
      return userId ? INITIAL_STAFF_ATTENDANCE.filter(a => a.userId === userId) : INITIAL_STAFF_ATTENDANCE;
    }
    const all = snap.docs.map(d => ({ id: d.id, ...d.data() }) as StaffAttendance);
    return userId ? all.filter(a => a.userId === userId) : all;
  } catch (err) {
    console.error('Error fetching staff attendance:', err);
    return userId ? INITIAL_STAFF_ATTENDANCE.filter(a => a.userId === userId) : INITIAL_STAFF_ATTENDANCE;
  }
}

export async function recordStaffCheckIn(rec: Omit<StaffAttendance, 'id'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'staffAttendance'), rec);
    return docRef.id;
  } catch (err) {
    console.error('Error recording staff check-in:', err);
    throw err;
  }
}

export async function recordStaffCheckOut(id: string, checkOutTime: string, workingHours: number): Promise<void> {
  try {
    await updateDoc(doc(db, 'staffAttendance', id), {
      checkOutTime,
      workingHours
    });
  } catch (err) {
    console.error('Error recording staff check-out:', err);
  }
}

// Leave Request Operations
export async function getLeaveRequests(userId?: string): Promise<LeaveRequest[]> {
  try {
    const snap = await getDocs(collection(db, 'leaveRequests'));
    if (snap.empty) {
      for (const lr of INITIAL_LEAVE_REQUESTS) {
        await setDoc(doc(db, 'leaveRequests', lr.id), lr);
      }
      return userId ? INITIAL_LEAVE_REQUESTS.filter(l => l.userId === userId) : INITIAL_LEAVE_REQUESTS;
    }
    const all = snap.docs.map(d => ({ id: d.id, ...d.data() }) as LeaveRequest);
    return userId ? all.filter(l => l.userId === userId) : all;
  } catch (err) {
    console.error('Error fetching leave requests:', err);
    return userId ? INITIAL_LEAVE_REQUESTS.filter(l => l.userId === userId) : INITIAL_LEAVE_REQUESTS;
  }
}

export async function createLeaveRequest(req: Omit<LeaveRequest, 'id'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'leaveRequests'), req);
    
    // Notify admin
    await sendNotification({
      userId: 'admin',
      title: '📋 New Staff Leave Request',
      message: `${req.userName} (${req.userRole}) applied for ${req.leaveType} Leave (${req.startDate} to ${req.endDate}).`,
      type: 'system',
      read: false,
      createdAt: new Date().toISOString()
    });

    return docRef.id;
  } catch (err) {
    console.error('Error creating leave request:', err);
    throw err;
  }
}

export async function updateLeaveStatus(
  leaveId: string,
  status: 'Approved' | 'Rejected',
  reviewerName: string,
  staffUserId: string,
  staffUserName: string,
  adminComments?: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'leaveRequests', leaveId), {
      status,
      reviewedBy: reviewerName,
      reviewedAt: new Date().toISOString(),
      adminComments: adminComments || ''
    });

    // Send notification to staff member
    await sendNotification({
      userId: staffUserId,
      title: status === 'Approved' ? '✅ Leave Request Approved' : '❌ Leave Request Rejected',
      message: `Your leave request has been ${status.toLowerCase()} by ${reviewerName}.`,
      type: 'system',
      read: false,
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('Error updating leave status:', err);
  }
}

// Seed full database helper for admin / quick initialization
export async function seedFullDatabase(): Promise<void> {
  try {
    for (const c of INITIAL_CLASSES) await setDoc(doc(db, 'classes', c.id), c);
    for (const t of INITIAL_TRAINERS) await setDoc(doc(db, 'trainers', t.id), t);
    for (const p of INITIAL_PRODUCTS) await setDoc(doc(db, 'products', p.id), p);
    for (const b of INITIAL_BLOGS) await setDoc(doc(db, 'blogs', b.id), b);
    for (const g of INITIAL_GALLERY) await setDoc(doc(db, 'gallery', g.id), g);
    for (const tm of INITIAL_TESTIMONIALS) await setDoc(doc(db, 'testimonials', tm.id), tm);
    for (const sa of INITIAL_STAFF_ATTENDANCE) await setDoc(doc(db, 'staffAttendance', sa.id), sa);
    for (const lr of INITIAL_LEAVE_REQUESTS) await setDoc(doc(db, 'leaveRequests', lr.id), lr);
    await setDoc(doc(db, 'settings', 'global'), INITIAL_SETTINGS);
  } catch (err) {
    console.error('Error seeding full database:', err);
  }
}
