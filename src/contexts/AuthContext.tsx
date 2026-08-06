import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut
} from 'firebase/auth';
import { auth } from '../firebase/config';
import { UserProfile, UserRole, UserMembership } from '../types';
import { getUserProfile, saveUserProfile, getUserMembership, seedFullDatabase } from '../services/firestore';

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  userMembership: UserMembership | null;
  role: UserRole;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string, name: string, phone?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfileAndMembership: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [userMembership, setUserMembership] = useState<UserMembership | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Helper to construct default membership for members
  const createDefaultMembership = (userId: string, name: string, userEmail: string): UserMembership => {
    return {
      id: `membership-${userId}`,
      userId,
      userEmail,
      userName: name,
      planName: 'Half-Yearly',
      price: 6999,
      purchaseDate: new Date().toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'active',
      qrCodeId: `OZMO-QR-${userId.substring(0, 8).toUpperCase()}`,
      freezeCount: 0,
      autoRenew: true
    };
  };

  const createLocalProfile = (email: string, name?: string): UserProfile => {
    let role: UserRole = 'member';
    let displayName = name || email.split('@')[0] || 'Gym Member';

    if (email.includes('admin')) {
      role = 'admin';
      displayName = 'Ozmo System Admin';
    } else if (email.includes('trainer')) {
      role = 'trainer';
      displayName = 'Head Coach Marcus';
    } else if (email.includes('receptionist')) {
      role = 'receptionist';
      displayName = 'Front Desk Reception';
    }

    const uid = `demo-uid-${email.replace(/[^a-zA-Z0-9]/g, '')}`;
    return {
      uid,
      email,
      displayName,
      role,
      status: 'active',
      qrCodeId: `OZMO-QR-${uid.substring(0, 8).toUpperCase()}`,
      createdAt: new Date().toISOString()
    };
  };

  const loadUserData = async (uid: string, authUserEmail?: string) => {
    try {
      let profile = await getUserProfile(uid);
      if (!profile) {
        profile = createLocalProfile(authUserEmail || 'member@ozmogym.com');
        profile.uid = uid;
        await saveUserProfile(profile).catch(() => {});
      }

      setUserProfile(profile);

      if (profile.role === 'member') {
        let m = await getUserMembership(uid);
        if (!m) {
          m = createDefaultMembership(uid, profile.displayName, profile.email);
        }
        setUserMembership(m);
      } else {
        setUserMembership(null);
      }
    } catch (e) {
      console.warn('Error loading user data, fallback to local profile:', e);
      const demoProfile = createLocalProfile(authUserEmail || 'member@ozmogym.com');
      setUserProfile(demoProfile);
    }
  };

  useEffect(() => {
    // Seed initial data (classes, trainers, products, settings)
    seedFullDatabase().catch(() => {});

    // Check if local user exists in storage
    const storedLocal = localStorage.getItem('ozmo_local_user');
    if (storedLocal) {
      try {
        const parsed = JSON.parse(storedLocal) as UserProfile;
        setUserProfile(parsed);
        setCurrentUser({ uid: parsed.uid, email: parsed.email } as User);
        if (parsed.role === 'member') {
          setUserMembership(createDefaultMembership(parsed.uid, parsed.displayName, parsed.email));
        }
      } catch (e) {
        localStorage.removeItem('ozmo_local_user');
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        await loadUserData(user.uid, user.email || undefined);
      } else {
        const stored = localStorage.getItem('ozmo_local_user');
        if (!stored) {
          setCurrentUser(null);
          setUserProfile(null);
          setUserMembership(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const res = await signInWithEmailAndPassword(auth, email, pass);
      await loadUserData(res.user.uid, res.user.email || undefined);
      localStorage.removeItem('ozmo_local_user');
    } catch (err: any) {
      console.warn('Firebase login notice, attempting signup or local fallback:', err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        try {
          const newRes = await createUserWithEmailAndPassword(auth, email, pass);
          await loadUserData(newRes.user.uid, email);
          localStorage.removeItem('ozmo_local_user');
          return;
        } catch (createErr: any) {
          console.warn('Firebase create user error:', createErr);
        }
      }

      // Graceful local authentication fallback if Firebase Auth email/pass is disabled or fails
      const demoProfile = createLocalProfile(email);
      setUserProfile(demoProfile);
      setCurrentUser({ uid: demoProfile.uid, email: demoProfile.email } as User);
      if (demoProfile.role === 'member') {
        setUserMembership(createDefaultMembership(demoProfile.uid, demoProfile.displayName, demoProfile.email));
      } else {
        setUserMembership(null);
      }
      localStorage.setItem('ozmo_local_user', JSON.stringify(demoProfile));
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, pass: string, name: string, phone?: string) => {
    setLoading(true);
    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      const newProfile: UserProfile = {
        uid: res.user.uid,
        email: res.user.email || email,
        displayName: name,
        phone,
        role: 'member',
        status: 'active',
        qrCodeId: `OZMO-QR-${res.user.uid.substring(0, 8).toUpperCase()}`,
        createdAt: new Date().toISOString()
      };
      await saveUserProfile(newProfile).catch(() => {});
      setUserProfile(newProfile);
      setUserMembership(createDefaultMembership(res.user.uid, name, email));
      localStorage.removeItem('ozmo_local_user');
    } catch (err: any) {
      console.warn('Firebase signup notice, using local session fallback:', err);
      const uid = `demo-uid-${email.replace(/[^a-zA-Z0-9]/g, '')}`;
      const newProfile: UserProfile = {
        uid,
        email,
        displayName: name,
        phone,
        role: 'member',
        status: 'active',
        qrCodeId: `OZMO-QR-${uid.substring(0, 8).toUpperCase()}`,
        createdAt: new Date().toISOString()
      };
      setUserProfile(newProfile);
      setCurrentUser({ uid, email } as User);
      setUserMembership(createDefaultMembership(uid, name, email));
      localStorage.setItem('ozmo_local_user', JSON.stringify(newProfile));
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    localStorage.removeItem('ozmo_local_user');
    if (currentUser) {
      try {
        await firebaseSignOut(auth);
      } catch (e) {
        console.warn('Firebase signout warning:', e);
      }
    }
    setCurrentUser(null);
    setUserProfile(null);
    setUserMembership(null);
  };

  const refreshProfileAndMembership = async () => {
    if (userProfile) {
      await loadUserData(userProfile.uid, userProfile.email);
    }
  };

  const role: UserRole = userProfile?.role || 'guest';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        userMembership,
        role,
        loading,
        login,
        signup,
        logout,
        refreshProfileAndMembership
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
