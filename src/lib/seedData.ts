import {
  GymClass,
  Trainer,
  Product,
  BlogPost,
  GalleryItem,
  Testimonial,
  MembershipPlan,
  SystemSettings,
  StaffAttendance,
  LeaveRequest
} from '../types';

export const INITIAL_MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'monthly',
    name: 'Monthly',
    price: 1499,
    durationMonths: 1,
    benefits: [
      'Full Gym & Cardio Floor Access',
      'Locker & Steam/Sauna Access',
      '1 Free Personal Trainer Orientation',
      'Instant Mobile App QR Check-In Pass',
      'High-Speed Wi-Fi & Hydration Station'
    ],
    badge: 'Flexible'
  },
  {
    id: 'quarterly',
    name: 'Quarterly',
    price: 3999,
    durationMonths: 3,
    benefits: [
      'All Monthly Plan Features',
      'Unlimited Group Studio Classes',
      'Customized Diet & Workout Chart',
      '1 Guest Day Pass per month',
      '10% Discount at Ozmo Pro Store'
    ],
    recommended: false,
    badge: 'Popular'
  },
  {
    id: 'half-yearly',
    name: 'Half-Yearly',
    price: 6999,
    durationMonths: 6,
    benefits: [
      'All Quarterly Plan Benefits',
      '2 Monthly Personal Training Sessions',
      'Monthly Body Composition Analysis',
      '2 Guest Day Passes per month',
      '15% Store & Supplement Discount',
      'Priority Class & Sauna Booking'
    ],
    recommended: true,
    badge: 'Best Value'
  },
  {
    id: 'yearly',
    name: 'Yearly',
    price: 11999,
    durationMonths: 12,
    benefits: [
      'All Half-Yearly Plan Benefits',
      'Unlimited Guest Day Passes',
      'Free Ozmo Gym & Spa Jagraon Performance Tee',
      'Reserved Personal Locker Storage',
      '20% Store & Merchandise Discount',
      'VIP Spa & Recovery Lounge Access'
    ],
    recommended: false,
    badge: 'VIP Elite'
  }
];

export const INITIAL_CLASSES: GymClass[] = [
  {
    id: 'class-1',
    title: 'Hyper HIIT Burn',
    description: 'High-intensity interval training designed to maximize calorie burn and metabolic rate.',
    instructorName: 'Marcus Vance',
    category: 'HIIT',
    duration: 45,
    capacity: 20,
    enrolledCount: 14,
    scheduleTime: '07:00 AM - 07:45 AM',
    days: ['Mon', 'Wed', 'Fri'],
    room: 'Studio A - Main Deck',
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80',
    level: 'Intermediate'
  },
  {
    id: 'class-2',
    title: 'Zen Power Yoga',
    description: 'Strength-focused vinyasa flow combining deep flexibility, breathwork, and core stability.',
    instructorName: 'Elena Rostova',
    category: 'Yoga',
    duration: 60,
    capacity: 15,
    enrolledCount: 12,
    scheduleTime: '08:00 AM - 09:00 AM',
    days: ['Tue', 'Thu', 'Sat'],
    room: 'Mindfulness Suite',
    image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=800&q=80',
    level: 'All Levels'
  },
  {
    id: 'class-3',
    title: 'Iron Hypertrophy',
    description: 'Heavy compound weightlifting focused on muscle building, biomechanics, and progressive overload.',
    instructorName: 'Dave Steel',
    category: 'Strength',
    duration: 50,
    capacity: 12,
    enrolledCount: 10,
    scheduleTime: '05:00 PM - 05:50 PM',
    days: ['Mon', 'Tue', 'Thu'],
    room: 'Heavy Iron Arena',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80',
    level: 'Advanced'
  },
  {
    id: 'class-4',
    title: 'Spin Sprints & Beats',
    description: 'Cardio endurance cycling with immersive music lighting and climb challenges.',
    instructorName: 'Sarah Jenkins',
    category: 'Cycling',
    duration: 45,
    capacity: 25,
    enrolledCount: 22,
    scheduleTime: '06:30 PM - 07:15 PM',
    days: ['Mon', 'Wed', 'Fri'],
    room: 'Cycling Theatre',
    image: 'https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=800&q=80',
    level: 'All Levels'
  },
  {
    id: 'class-5',
    title: 'CrossFit Conditioning',
    description: 'Functional fitness WOD combining kettlebells, plyometrics, rowers, and gymnastics.',
    instructorName: 'Marcus Vance',
    category: 'CrossFit',
    duration: 60,
    capacity: 18,
    enrolledCount: 15,
    scheduleTime: '06:00 AM - 07:00 AM',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    room: 'CrossFit Rig Box',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    level: 'Intermediate'
  }
];

export const INITIAL_TRAINERS: Trainer[] = [
  {
    id: 'trainer-1',
    name: 'Marcus Vance',
    email: 'marcus@fithub.com',
    specialization: 'Hypertrophy & High-Performance Conditioning',
    bio: 'Ex-Olympic strength consultant with 10+ years helping athletes build athletic physique and endurance.',
    experienceYears: 10,
    rating: 4.9,
    photoURL: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=600&q=80',
    phone: '+1 (555) 234-5678',
    availableSlots: ['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM']
  },
  {
    id: 'trainer-2',
    name: 'Elena Rostova',
    email: 'elena@fithub.com',
    specialization: 'Mobility, Functional Pilates & Yoga Specialist',
    bio: 'Certified master trainer in somatic movement, spinal alignment, and athletic recovery routines.',
    experienceYears: 8,
    rating: 4.95,
    photoURL: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    phone: '+1 (555) 345-6789',
    availableSlots: ['08:00 AM', '10:00 AM', '01:00 PM', '03:00 PM']
  },
  {
    id: 'trainer-3',
    name: 'Dave Steel',
    email: 'dave@fithub.com',
    specialization: 'Powerlifting & Body Transformation',
    bio: 'National powerlifting champion specializing in squat/bench/deadlift optimization and rapid fat loss.',
    experienceYears: 12,
    rating: 4.88,
    photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    phone: '+1 (555) 456-7890',
    availableSlots: ['10:00 AM', '01:00 PM', '03:00 PM', '05:00 PM']
  },
  {
    id: 'trainer-4',
    name: 'Sarah Jenkins',
    email: 'sarah@fithub.com',
    specialization: 'Cardio Athletic Endurance & Sports Nutrition',
    bio: 'Precision endurance coach and sports nutritionist helping clients crush fat loss goals safely.',
    experienceYears: 7,
    rating: 4.92,
    photoURL: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    phone: '+1 (555) 567-8901',
    availableSlots: ['07:00 AM', '09:00 AM', '02:00 PM', '06:00 PM']
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Ozmo 100% Whey Isolate Ultra (2kg)',
    category: 'Supplements',
    price: 3499,
    originalPrice: 4200,
    stock: 45,
    description: '27g cold-processed whey isolate per scoop with digestive enzymes and zero added sugar.',
    image: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    badge: 'Bestseller'
  },
  {
    id: 'prod-2',
    name: 'Micronized Creatine Monohydrate 500g',
    category: 'Supplements',
    price: 1299,
    originalPrice: 1599,
    stock: 60,
    description: '100% pure pharmaceutical-grade 200 mesh creatine for explosive power and muscle volume.',
    image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=600&q=80',
    rating: 4.95,
    badge: 'Essential'
  },
  {
    id: 'prod-3',
    name: 'Ozmo Gym & Spa Jagraon Seamless Performance Tee',
    category: 'Apparel',
    price: 899,
    originalPrice: 1199,
    stock: 30,
    description: 'Ultra-lightweight moisture-wicking compression shirt with 4-way elastic stretch.',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    badge: 'New Arrival'
  },
  {
    id: 'prod-4',
    name: 'Pro Heavy Duty Leather Lifting Belt',
    category: 'Equipment',
    price: 1899,
    originalPrice: 2299,
    stock: 22,
    description: '10mm genuine top-grain cowhide leather belt with steel quick-lever buckle.',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80',
    rating: 4.92
  },
  {
    id: 'prod-5',
    name: 'Insulated Stainless Steel Shaker (750ml)',
    category: 'Accessories',
    price: 599,
    originalPrice: 799,
    stock: 80,
    description: 'Double-wall vacuum insulation keeps protein shakes ice cold for 24 hours.',
    image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=600&q=80',
    rating: 4.85
  }
];

export const INITIAL_BLOGS: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'The Science of Progressive Overload in Muscle Building',
    slug: 'progressive-overload-science',
    summary: 'Discover how incremental volume and mechanical tension trigger optimal muscle hypertrophy without burnout.',
    content: `Building strength and muscle mass isn't about lifting as heavy as possible every single day. The primary driver of hypertrophy is mechanical tension delivered through progressive overload over time.

### 1. Increase Resistance Gradually
When you can perform 10 clean reps with 100 lbs on bench press, increase the load by 2.5% to 5% next session. Small increments compound over 12 weeks.

### 2. Improve Execution Quality
Progressive overload doesn't just mean more weight on the bar. Moving the same weight with longer eccentric control (e.g. 3-second descent) increases time-under-tension and muscle damage signal.

### 3. Track Recovery & Sleep
Hypertrophy happens outside the gym during deep REM sleep. Aim for 7.5 to 8.5 hours of uninterrupted sleep every night.`,
    category: 'Workouts',
    authorName: 'Marcus Vance',
    authorRole: 'Head Performance Coach',
    date: 'July 20, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=800&q=80',
    tags: ['Muscle Hypertrophy', 'Strength Training', 'Gym Science']
  },
  {
    id: 'blog-2',
    title: 'Optimal Protein Timing & Macro Breakdown for Fat Loss',
    slug: 'protein-timing-fat-loss',
    summary: 'How spreading 1.8g to 2.2g of protein per kg bodyweight preserves lean muscle during calorie deficits.',
    content: `When aiming for rapid fat loss, maintaining a caloric deficit is essential, but losing muscle tissue is your worst enemy. 

### Spacing Protein Intakes
Consuming 30g to 40g of high biological value protein every 3.5 to 4 hours optimizes muscle protein synthesis (MPS) spikes throughout the day.

### Electrolyte Balance
Low-carb phases shed water and essential sodium, potassium, and magnesium. Ensure adequate hydration with 3-4 liters of water daily.`,
    category: 'Nutrition',
    authorName: 'Sarah Jenkins',
    authorRole: 'Sports Nutritionist',
    date: 'July 15, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=80',
    tags: ['Nutrition', 'Fat Loss', 'Protein Macros']
  },
  {
    id: 'blog-3',
    title: '5 Mobility Drills Every Desk Worker Needs Before Squatting',
    slug: 'desk-worker-mobility-drills',
    summary: 'Unlock hip flexors, thoracic spine, and ankle dorsiflexion to prevent lower back pain during heavy lifts.',
    content: `Sitting for 8 hours a day shortens hip flexors and freezes thoracic spine rotation.

1. 90/90 Hip Switches
2. World's Greatest Stretch
3. Ankle Dorsiflexion Wall Mobilization
4. Thoracic Spine Foam Rolling
5. Glute Activation Band Walks`,
    category: 'Recovery',
    authorName: 'Elena Rostova',
    authorRole: 'Pilates & Mobility Specialist',
    date: 'July 10, 2026',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80',
    tags: ['Mobility', 'Squat Form', 'Recovery']
  }
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Olympic Weightlifting Platforms & Eleiko Rigs',
    category: 'Equipment',
    imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80',
    caption: 'State-of-the-art Eleiko platforms and calibrate competition plates.'
  },
  {
    id: 'gal-2',
    title: 'High-Energy Group HIIT Arena',
    category: 'Classes',
    imageUrl: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80',
    caption: 'Immersive sound system and heart-rate monitoring display.'
  },
  {
    id: 'gal-3',
    title: 'Luxury Infrared Sauna & Recovery Suite',
    category: 'Facilities',
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80',
    caption: 'Custom cedar wood saunas and cold plunge tubs for muscular recovery.'
  },
  {
    id: 'gal-4',
    title: 'FitHub Community Fitness Challenge 2026',
    category: 'Community',
    imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    caption: 'Our yearly member showdown celebrating strength and camaraderie.'
  }
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    name: 'Gurpreet Singh',
    role: 'Member for 1.5 Years',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    content: 'Ozmo Gym & Spa Jagraon is hands down the best fitness club in Jagraon. Top-tier machinery, serene spa facilities, and ultra-supportive trainers.',
    rating: 5,
    transformation: '-18kg Fat Loss & Peak Strength'
  },
  {
    id: 'test-2',
    name: 'Simran Kaur',
    role: 'Member for 8 Months',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    content: 'The ambience is world-class! Cleanliness, modern gym equipment, and steam/sauna after a heavy workout make Ozmo Gym & Spa Jagraon truly premium.',
    rating: 5,
    transformation: 'Functional Fitness & Flexibility'
  },
  {
    id: 'test-3',
    name: 'Amanpreet Sharma',
    role: 'Member for 2 Years',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    content: 'The digital QR attendance, diet plans, and personalized workout tracking in the app make staying consistent completely hassle-free.',
    rating: 5,
    transformation: 'Body Recomposition Achieved'
  }
];

export const INITIAL_SETTINGS: SystemSettings = {
  gymName: 'Ozmo Gym & Spa Jagraon',
  address: 'Jagraon, Punjab 142026, India',
  phone: '+91 98765 43210',
  email: 'info@ozmogym.com',
  openingHours: 'Mon - Sat: 05:00 AM - 10:00 PM | Sun: Closed',
  googleMapsEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d13702.502013824982!2d75.471936!3d30.787723!2m3!1f0d13.1!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391a82f3c0000001%3A0x123456789abcdef!2sJagraon%2C%20Punjab!5e0!3m2!1sen!2sin!4v1620000000000!5m2!1sen!2sin',
  announcementBar: '⭐ Ozmo Gym & Spa Jagraon - Rated 4.6★ based on 76 Google Reviews! Join today starting at ₹1,499/month.',
  currency: '₹'
};

const todayStr = new Date().toISOString().split('T')[0];

export const INITIAL_STAFF_ATTENDANCE: StaffAttendance[] = [
  {
    id: 'att-1',
    userId: 'trainer-1',
    userName: 'Marcus Vance',
    userRole: 'trainer',
    date: todayStr,
    checkInTime: '08:52 AM',
    checkOutTime: '05:30 PM',
    workingHours: 8.6,
    status: 'Present',
    notes: 'On time for morning HIIT class.'
  },
  {
    id: 'att-2',
    userId: 'trainer-2',
    userName: 'Elena Rostova',
    userRole: 'trainer',
    date: todayStr,
    checkInTime: '09:18 AM',
    checkOutTime: '05:00 PM',
    workingHours: 7.7,
    status: 'Late',
    notes: 'Traffic delay on highway.'
  },
  {
    id: 'att-3',
    userId: 'reception-1',
    userName: 'Front Desk Reception',
    userRole: 'receptionist',
    date: todayStr,
    checkInTime: '06:00 AM',
    checkOutTime: '02:00 PM',
    workingHours: 8.0,
    status: 'Present',
    notes: 'Morning shift check-in.'
  },
  {
    id: 'att-4',
    userId: 'trainer-3',
    userName: 'Dave Steel',
    userRole: 'trainer',
    date: todayStr,
    checkInTime: '10:00 AM',
    status: 'Present',
    notes: 'Active shift in progress.'
  }
];

export const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'leave-1',
    userId: 'trainer-2',
    userName: 'Elena Rostova',
    userRole: 'trainer',
    leaveType: 'Casual',
    startDate: '2026-08-01',
    endDate: '2026-08-03',
    reason: 'Attending yoga masterclass symposium in New Delhi.',
    status: 'Pending',
    appliedDate: '2026-07-28',
    durationDays: 3
  },
  {
    id: 'leave-2',
    userId: 'reception-1',
    userName: 'Front Desk Reception',
    userRole: 'receptionist',
    leaveType: 'Sick',
    startDate: '2026-07-25',
    endDate: '2026-07-26',
    reason: 'Seasonal flu and fever.',
    status: 'Approved',
    appliedDate: '2026-07-24',
    reviewedBy: 'Ozmo System Admin',
    reviewedAt: '2026-07-24',
    durationDays: 2
  },
  {
    id: 'leave-3',
    userId: 'trainer-3',
    userName: 'Dave Steel',
    userRole: 'trainer',
    leaveType: 'Paid Leave',
    startDate: '2026-08-10',
    endDate: '2026-08-15',
    reason: 'Family vacation.',
    status: 'Pending',
    appliedDate: '2026-07-27',
    durationDays: 6
  }
];
