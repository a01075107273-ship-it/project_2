import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Item,
  CheckoutRequest,
  User,
  SystemNotification,
  ReminderLog,
  ItemStatus,
  RequestStatus,
  AssetCategory
} from '../types';
import { INITIAL_USERS, INITIAL_ITEMS, INITIAL_REQUESTS, INITIAL_NOTIFICATIONS } from '../mockData';
import {
  getSupabaseClient,
  getStoredSupabaseConfig,
  mapSupabaseUserToAppUser,
  syncUserProfileToSupabase,
  AuthProfileData
} from '../lib/supabase';

interface OverdueCheckResult {
  hasOverdue: boolean;
  count: number;
  overdueRequests: CheckoutRequest[];
}

interface AppContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  users: User[];
  items: Item[];
  requests: CheckoutRequest[];
  notifications: SystemNotification[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedOverdueFilter: string | null;
  setSelectedOverdueFilter: (filter: string | null) => void;
  selectedItemForModal: Item | null;
  setSelectedItemForModal: (item: Item | null) => void;
  
  // Auth state & methods
  isAuthenticated: boolean;
  authLoading: boolean;
  authError: string | null;
  setAuthError: (err: string | null) => void;
  signIn: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  signUp: (email: string, password: string, profile: AuthProfileData) => Promise<{ success: boolean; message: string }>;
  signOut: () => Promise<void>;
  demoLogin: (user: User) => void;
  supabaseConfig: { url: string; anonKey: string; isConfigured: boolean };
  reloadSupabaseConfig: () => void;

  // Actions
  checkUserHasOverdue: (userId: string) => OverdueCheckResult;
  createCheckoutRequest: (data: {
    itemId: string;
    purpose: string;
    destination: string;
    requiresReturn: boolean;
    dueDate: string | null;
  }) => { success: boolean; message: string; request?: CheckoutRequest };
  approveRequest: (requestId: string, notes?: string) => void;
  rejectRequest: (requestId: string, reason: string) => void;
  scanConfirmCheckout: (barcodeOrAssetCode: string) => { success: boolean; message: string; request?: CheckoutRequest };
  scanConfirmReturn: (barcodeOrAssetCode: string, notes?: string) => { success: boolean; message: string; request?: CheckoutRequest };
  consumeSampleDirectly: (requestId: string, notes?: string) => { success: boolean; message: string };
  sendReminderEmail: (requestId: string, subject: string, message: string) => void;
  handleOverdueAction: (requestId: string, action: 'FORCE_CLOSE' | 'MARK_LOST', notes: string) => void;
  bulkImportItems: (newItems: Omit<Item, 'id' | 'createdAt'>[]) => { success: boolean; count: number };
  addItem: (item: Omit<Item, 'id' | 'createdAt'>) => void;
  updateItem: (item: Item) => void;
  deleteItem: (itemId: string) => void;
  markNotificationAsRead: (notificationId: string) => void;
  markAllNotificationsAsRead: () => void;
  resetToDefaultData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  ITEMS: 'asset_mgmt_items_v1',
  REQUESTS: 'asset_mgmt_requests_v1',
  NOTIFICATIONS: 'asset_mgmt_notifications_v1',
  CURRENT_USER: 'asset_mgmt_current_user_v1',
  IS_AUTHENTICATED: 'asset_mgmt_is_auth_v1',
  LOCAL_USERS: 'asset_mgmt_registered_users_v1',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LOCAL_USERS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_USERS;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const savedAuth = localStorage.getItem(STORAGE_KEYS.IS_AUTHENTICATED);
    return savedAuth === 'true';
  });

  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [supabaseConfig, setSupabaseConfig] = useState(getStoredSupabaseConfig());

  const reloadSupabaseConfig = () => {
    setSupabaseConfig(getStoredSupabaseConfig());
  };

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_USERS[0]; // Default: 김연구원
  });

  const [items, setItems] = useState<Item[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ITEMS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_ITEMS;
  });

  const [requests, setRequests] = useState<CheckoutRequest[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.REQUESTS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_REQUESTS;
  });

  const [notifications, setNotifications] = useState<SystemNotification[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_NOTIFICATIONS;
  });

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedOverdueFilter, setSelectedOverdueFilter] = useState<string | null>(null);
  const [selectedItemForModal, setSelectedItemForModal] = useState<Item | null>(null);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
  }, [requests]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.IS_AUTHENTICATED, isAuthenticated ? 'true' : 'false');
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOCAL_USERS, JSON.stringify(users));
  }, [users]);

  // Listen to Supabase Auth State changes on mount & config changes
  useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb) return;

    // Check initial session
    sb.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        let profileData: any = null;
        try {
          const { data } = await sb.from('profiles').select('*').eq('id', session.user.id).single();
          profileData = data;
        } catch (e) {
          // ignore if table doesn't exist
        }
        const appUser = mapSupabaseUserToAppUser(session.user, profileData);
        setCurrentUser(appUser);
        setIsAuthenticated(true);
        setUsers((prev) => (prev.some((u) => u.id === appUser.id) ? prev : [appUser, ...prev]));
      }
    });

    const {
      data: { subscription },
    } = sb.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        let profileData: any = null;
        try {
          const { data } = await sb.from('profiles').select('*').eq('id', session.user.id).single();
          profileData = data;
        } catch (e) {
          // fallback
        }
        const appUser = mapSupabaseUserToAppUser(session.user, profileData);
        setCurrentUser(appUser);
        setIsAuthenticated(true);
        setUsers((prev) => (prev.some((u) => u.id === appUser.id) ? prev : [appUser, ...prev]));
      } else if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabaseConfig.url, supabaseConfig.anonKey]);

  // Auth Action: Sign In
  const signIn = async (email: string, password: string): Promise<{ success: boolean; message: string }> => {
    setAuthLoading(true);
    setAuthError(null);

    const sb = getSupabaseClient();

    if (sb) {
      try {
        const { data, error } = await sb.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          setAuthLoading(false);
          setAuthError(`[Supabase Auth 오류] ${error.message}`);
          return { success: false, message: error.message };
        }

        if (data.user) {
          let profileData: any = null;
          try {
            const { data: pData } = await sb.from('profiles').select('*').eq('id', data.user.id).single();
            profileData = pData;
          } catch (e) {
            // ignore
          }

          const appUser = mapSupabaseUserToAppUser(data.user, profileData);
          setCurrentUser(appUser);
          setIsAuthenticated(true);
          setUsers((prev) => (prev.some((u) => u.id === appUser.id) ? prev : [appUser, ...prev]));

          // Record login log to profiles table if available
          try {
            await sb.from('profiles').upsert({
              id: data.user.id,
              email: appUser.email,
              last_sign_in_at: new Date().toISOString(),
            });
          } catch (e) {
            // ignore
          }

          setAuthLoading(false);
          return { success: true, message: '로그인되었습니다.' };
        }
      } catch (err: any) {
        setAuthLoading(false);
        setAuthError(err.message || '로그인 중 오류가 발생했습니다.');
        return { success: false, message: err.message };
      }
    }

    // Fallback if Supabase not configured: Match local demo accounts
    const matchedUser = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (matchedUser) {
      setCurrentUser(matchedUser);
      setIsAuthenticated(true);
      setAuthLoading(false);
      return { success: true, message: '로그인되었습니다.' };
    }

    // Create ad-hoc demo user if none matches
    const demoUser: User = {
      id: `USR-${Date.now()}`,
      name: email.split('@')[0],
      email: email.trim(),
      department: '바이오연구1팀',
      role: 'EMPLOYEE',
      roleTitle: '연구원',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    };

    setUsers((prev) => [demoUser, ...prev]);
    setCurrentUser(demoUser);
    setIsAuthenticated(true);
    setAuthLoading(false);
    return { success: true, message: '로그인되었습니다.' };
  };

  // Auth Action: Sign Up (Stores user in Supabase Auth and Profiles)
  const signUp = async (
    email: string,
    password: string,
    profile: AuthProfileData
  ): Promise<{ success: boolean; message: string }> => {
    setAuthLoading(true);
    setAuthError(null);

    const sb = getSupabaseClient();

    if (sb) {
      try {
        const { data, error } = await sb.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              name: profile.name,
              department: profile.department,
              role: profile.role,
              roleTitle: profile.roleTitle,
              avatar: profile.avatar,
            },
          },
        });

        if (error) {
          setAuthLoading(false);
          setAuthError(`[Supabase 계정 등록 실패] ${error.message}`);
          return { success: false, message: error.message };
        }

        if (data.user) {
          // Sync profile to Supabase database
          await syncUserProfileToSupabase(sb, data.user.id, email.trim(), profile);

          const appUser = mapSupabaseUserToAppUser(data.user, profile);
          setCurrentUser(appUser);
          setIsAuthenticated(true);
          setUsers((prev) => [appUser, ...prev.filter((u) => u.id !== appUser.id)]);

          setAuthLoading(false);
          return { success: true, message: 'Supabase 계정 등록 및 로그인이 완료되었습니다.' };
        }
      } catch (err: any) {
        setAuthLoading(false);
        setAuthError(err.message || '회원가입 처리 중 오류가 발생했습니다.');
        return { success: false, message: err.message };
      }
    }

    // Fallback: Local registration
    const newUser: User = {
      id: `USR-${Date.now()}`,
      name: profile.name,
      email: email.trim(),
      department: profile.department,
      role: profile.role,
      roleTitle: profile.roleTitle,
      avatar: profile.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      canApproveForDept: profile.role === 'APPROVER' ? profile.department : undefined,
    };

    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    setIsAuthenticated(true);
    setAuthLoading(false);
    return { success: true, message: '계정이 생성되고 로그인되었습니다.' };
  };

  // Auth Action: Sign Out
  const signOut = async () => {
    const sb = getSupabaseClient();
    if (sb) {
      try {
        await sb.auth.signOut();
      } catch (e) {
        // ignore
      }
    }
    setIsAuthenticated(false);
    localStorage.removeItem(STORAGE_KEYS.IS_AUTHENTICATED);
  };

  // Auth Action: Quick Demo Switch
  const demoLogin = (user: User) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    setAuthError(null);
  };


  // Check if user has overdue items (Policy: Locks out new checkout creation)
  const checkUserHasOverdue = (userId: string): OverdueCheckResult => {
    const overdueList = requests.filter(
      (r) => r.requesterId === userId && r.status === 'OVERDUE'
    );
    return {
      hasOverdue: overdueList.length > 0,
      count: overdueList.length,
      overdueRequests: overdueList,
    };
  };

  // Create checkout request with overdue lockout enforcement
  const createCheckoutRequest = (data: {
    itemId: string;
    purpose: string;
    destination: string;
    requiresReturn: boolean;
    dueDate: string | null;
  }) => {
    // 1. Strict Enforcement Check
    const overdueCheck = checkUserHasOverdue(currentUser.id);
    if (overdueCheck.hasOverdue) {
      return {
        success: false,
        message: `[신청 차단] 현재 반입 기한이 초과된 미반납 건(${overdueCheck.count}건)이 존재하여 신규 반출 신청이 엄격히 제한됩니다. 미반납 자산 반입 또는 관리자 종결 처리 후 다시 시도해주세요.`,
      };
    }

    const item = items.find((i) => i.id === data.itemId);
    if (!item) {
      return { success: false, message: '선택하신 품목을 찾을 수 없습니다.' };
    }

    if (item.currentStatus !== 'AVAILABLE') {
      return { success: false, message: '현재 반출 가능한 상태의 품목이 아닙니다.' };
    }

    // Require due date if return is expected
    if (data.requiresReturn && !data.dueDate) {
      return { success: false, message: '반입 예정 품목은 반드시 반입 예정일(Due Date)을 지정해야 합니다.' };
    }

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const requestNumber = `REQ-${dateStr}-${randomSuffix}`;
    const requestId = `REQ-${Date.now()}`;

    const newRequest: CheckoutRequest = {
      id: requestId,
      requestNumber,
      itemId: item.id,
      item,
      requesterId: currentUser.id,
      requesterName: currentUser.name,
      requesterDept: currentUser.department,
      requesterEmail: currentUser.email,
      purpose: data.purpose,
      destination: data.destination,
      requiresReturn: data.requiresReturn,
      dueDate: data.requiresReturn ? data.dueDate : null,
      outDate: null,
      returnDate: null,
      status: 'PENDING_APPROVAL',
      remindersSent: [],
      createdAt: now.toISOString().slice(0, 16).replace('T', ' '),
      isSampleExempt: !data.requiresReturn || item.category === 'SAMPLE_CONSUMABLE',
    };

    setRequests((prev) => [newRequest, ...prev]);

    // Send notification to team approver
    const approver = users.find(
      (u) => u.role === 'APPROVER' && u.canApproveForDept === currentUser.department
    );
    if (approver) {
      const newNotif: SystemNotification = {
        id: `NOTIF-${Date.now()}`,
        userId: approver.id,
        title: `신규 반출 승인 요청 (${item.name})`,
        message: `${currentUser.name} (${currentUser.department})님이 [${item.assetCode}] ${item.name} 반출 승인을 요청하였습니다.`,
        type: 'INFO',
        createdAt: now.toISOString().slice(0, 16).replace('T', ' '),
        isRead: false,
        relatedRequestId: requestId,
      };
      setNotifications((prev) => [newNotif, ...prev]);
    }

    return {
      success: true,
      message: '반출 신청이 성공적으로 접수되었습니다. 소속 팀장의 결재 대기 상태입니다.',
      request: newRequest,
    };
  };

  // Approver approves request
  const approveRequest = (requestId: string, notes?: string) => {
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id === requestId) {
          const updated: CheckoutRequest = {
            ...r,
            status: 'APPROVED',
            approverId: currentUser.id,
            approverName: currentUser.name,
            approvalDate: nowStr,
            notes: notes ? (r.notes ? `${r.notes}\n[승인의견] ${notes}` : `[승인의견] ${notes}`) : r.notes,
          };
          // Notify requester
          const notif: SystemNotification = {
            id: `NOTIF-${Date.now()}`,
            userId: r.requesterId,
            title: `반출 승인 완료 (${r.item.name})`,
            message: `${currentUser.name} 팀장님이 [${r.requestNumber}] 반출 건을 승인하였습니다. 인포데스크에서 실물 확인/바코드 스캔 후 반출하십시오.`,
            type: 'SUCCESS',
            createdAt: nowStr,
            isRead: false,
            relatedRequestId: requestId,
          };
          setNotifications((np) => [notif, ...np]);
          return updated;
        }
        return r;
      })
    );
  };

  // Approver rejects request
  const rejectRequest = (requestId: string, reason: string) => {
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id === requestId) {
          const updated: CheckoutRequest = {
            ...r,
            status: 'REJECTED',
            approverId: currentUser.id,
            approverName: currentUser.name,
            approvalDate: nowStr,
            rejectionReason: reason,
          };
          // Notify requester
          const notif: SystemNotification = {
            id: `NOTIF-${Date.now()}`,
            userId: r.requesterId,
            title: `반출 신청 반려 안내 (${r.item.name})`,
            message: `[${r.requestNumber}] 반출 신청이 반려되었습니다. (사유: ${reason})`,
            type: 'DANGER',
            createdAt: nowStr,
            isRead: false,
            relatedRequestId: requestId,
          };
          setNotifications((np) => [notif, ...np]);
          return updated;
        }
        return r;
      })
    );
  };

  // Info desk: Scan barcode to confirm physical check-out
  const scanConfirmCheckout = (barcodeOrAssetCode: string) => {
    const cleanCode = barcodeOrAssetCode.trim();
    if (!cleanCode) return { success: false, message: '바코드 또는 자산번호를 입력/스캔해주세요.' };

    // Find matching item
    const matchedItem = items.find(
      (i) => i.barcode === cleanCode || i.assetCode.toLowerCase() === cleanCode.toLowerCase()
    );

    if (!matchedItem) {
      return { success: false, message: `일치하는 자산 또는 바코드(${cleanCode})를 찾을 수 없습니다.` };
    }

    // Find matching approved request for this item
    const matchedReq = requests.find(
      (r) => r.itemId === matchedItem.id && r.status === 'APPROVED'
    );

    if (!matchedReq) {
      return {
        success: false,
        message: `해당 품목([${matchedItem.assetCode}] ${matchedItem.name})은 사전 승인(Approved)된 반출 신청 내역이 없습니다. 먼저 승인을 받아야 반출 가능합니다.`,
      };
    }

    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');

    // Handle Sample / Consumable without barcode or one-time exempt
    if (!matchedReq.requiresReturn || matchedItem.category === 'SAMPLE_CONSUMABLE') {
      // Auto-consumed workflow per PRD 4.2
      setRequests((prev) =>
        prev.map((r) =>
          r.id === matchedReq.id
            ? {
                ...r,
                status: 'CONSUMED',
                outDate: nowStr,
                returnDate: nowStr,
                outConfirmedBy: `${currentUser.name} (인포데스크)`,
                inConfirmedBy: `${currentUser.name} (인포데스크)`,
                notes: r.notes ? `${r.notes}\n[인포데스크] 일회성 소모/반입 면제 확인 완료` : '[인포데스크] 일회성 소모/반입 면제 확인 완료',
              }
            : r
        )
      );

      // Deduct or update item status
      setItems((prev) =>
        prev.map((i) =>
          i.id === matchedItem.id
            ? {
                ...i,
                quantity: Math.max(0, i.quantity - 1),
                currentStatus: i.quantity <= 1 ? 'CONSUMED' : 'AVAILABLE',
              }
            : i
        )
      );

      return {
        success: true,
        message: `[일회성 소모/반입면제 종결] [${matchedItem.assetCode}] ${matchedItem.name} 실물 반출 및 소모 확인이 완료되어 즉시 종결 처리되었습니다.`,
        request: matchedReq,
      };
    }

    // Standard Checked-Out
    setRequests((prev) =>
      prev.map((r) =>
        r.id === matchedReq.id
          ? {
              ...r,
              status: 'CHECKED_OUT',
              outDate: nowStr,
              outConfirmedBy: `${currentUser.name} (인포데스크)`,
            }
          : r
      )
    );

    setItems((prev) =>
      prev.map((i) => (i.id === matchedItem.id ? { ...i, currentStatus: 'CHECKED_OUT' } : i))
    );

    return {
      success: true,
      message: `[반출 확정] [${matchedItem.assetCode}] ${matchedItem.name}의 실물 반출 처리가 완료되었습니다. (반입 예정일: ${matchedReq.dueDate})`,
      request: matchedReq,
    };
  };

  // Info desk: Scan barcode to confirm physical check-in (Return)
  const scanConfirmReturn = (barcodeOrAssetCode: string, notes?: string) => {
    const cleanCode = barcodeOrAssetCode.trim();
    if (!cleanCode) return { success: false, message: '바코드 또는 자산번호를 입력/스캔해주세요.' };

    const matchedItem = items.find(
      (i) => i.barcode === cleanCode || i.assetCode.toLowerCase() === cleanCode.toLowerCase()
    );

    if (!matchedItem) {
      return { success: false, message: `일치하는 자산 또는 바코드(${cleanCode})를 찾을 수 없습니다.` };
    }

    // Find active checked-out or overdue request
    const matchedReq = requests.find(
      (r) => r.itemId === matchedItem.id && (r.status === 'CHECKED_OUT' || r.status === 'OVERDUE')
    );

    if (!matchedReq) {
      return {
        success: false,
        message: `해당 품목([${matchedItem.assetCode}] ${matchedItem.name})은 현재 반출 중이거나 기한 초과 상태가 아닙니다.`,
      };
    }

    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');

    setRequests((prev) =>
      prev.map((r) =>
        r.id === matchedReq.id
          ? {
              ...r,
              status: 'RETURNED',
              returnDate: nowStr,
              inConfirmedBy: `${currentUser.name} (인포데스크)`,
              notes: notes ? (r.notes ? `${r.notes}\n[반입검수] ${notes}` : `[반입검수] ${notes}`) : r.notes,
            }
          : r
      )
    );

    setItems((prev) =>
      prev.map((i) => (i.id === matchedItem.id ? { ...i, currentStatus: 'AVAILABLE' } : i))
    );

    return {
      success: true,
      message: `[반입 완료] [${matchedItem.assetCode}] ${matchedItem.name}의 실물 반입 및 검수가 완료되어 정상 입고되었습니다.`,
      request: matchedReq,
    };
  };

  // Sample manual direct consume (for non-barcode items)
  const consumeSampleDirectly = (requestId: string, notes?: string) => {
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const target = requests.find((r) => r.id === requestId);
    if (!target) return { success: false, message: '신청 건을 찾을 수 없습니다.' };

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'CONSUMED',
              outDate: r.outDate || nowStr,
              returnDate: nowStr,
              inConfirmedBy: `${currentUser.name} (담당자/인포데스크)`,
              notes: notes ? (r.notes ? `${r.notes}\n[소모종결] ${notes}` : `[소모종결] ${notes}`) : r.notes,
            }
          : r
      )
    );

    setItems((prev) =>
      prev.map((i) => (i.id === target.itemId ? { ...i, currentStatus: 'CONSUMED' } : i))
    );

    return {
      success: true,
      message: `[${target.item.name}] 샘플/소모품에 대한 일회성 소모 종결 처리가 완료되었습니다.`,
    };
  };

  // Send reminder email (Simulated SMTP with history logging)
  const sendReminderEmail = (requestId: string, subject: string, message: string) => {
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const target = requests.find((r) => r.id === requestId);
    if (!target) return;

    const reminderLog: ReminderLog = {
      id: `REM-${Date.now()}`,
      sentAt: nowStr,
      sentBy: `${currentUser.name} (${currentUser.department})`,
      recipientEmail: target.requesterEmail,
      subject,
      message,
      method: 'SMTP_MAIL',
    };

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              remindersSent: [reminderLog, ...r.remindersSent],
            }
          : r
      )
    );

    // Also push a high-priority system notification to the requester
    const notif: SystemNotification = {
      id: `NOTIF-${Date.now()}`,
      userId: target.requesterId,
      title: `[사내 독촉 메일 수신] ${subject}`,
      message: `담당자(${currentUser.name})로부터 반입 독촉 메일이 발송되었습니다: ${message}`,
      type: 'DANGER',
      createdAt: nowStr,
      isRead: false,
      relatedRequestId: requestId,
    };
    setNotifications((np) => [notif, ...np]);
  };

  // Overdue actions: Force Close or Mark as Lost
  const handleOverdueAction = (requestId: string, action: 'FORCE_CLOSE' | 'MARK_LOST', notes: string) => {
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const newStatus: RequestStatus = action === 'FORCE_CLOSE' ? 'FORCE_CLOSED' : 'LOST';
    const itemStatus: ItemStatus = action === 'FORCE_CLOSE' ? 'FORCE_CLOSED' : 'LOST';

    const targetReq = requests.find((r) => r.id === requestId);
    if (!targetReq) return;

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: newStatus,
              returnDate: nowStr,
              inConfirmedBy: `${currentUser.name} (관리자 직권)`,
              notes: notes ? (r.notes ? `${r.notes}\n[${action === 'FORCE_CLOSE' ? '강제종결' : '분실처리'}] ${notes}` : `[${action === 'FORCE_CLOSE' ? '강제종결' : '분실처리'}] ${notes}`) : r.notes,
            }
          : r
      )
    );

    setItems((prev) =>
      prev.map((i) => (i.id === targetReq.itemId ? { ...i, currentStatus: itemStatus } : i))
    );

    // Notify requester
    const notif: SystemNotification = {
      id: `NOTIF-${Date.now()}`,
      userId: targetReq.requesterId,
      title: `[${action === 'FORCE_CLOSE' ? '강제 종결' : '분실 처리'}] ${targetReq.item.name}`,
      message: `관리자에 의해 해당 반출 건이 [${action === 'FORCE_CLOSE' ? '강제 종결' : '분실'}] 처리되었습니다. 사유: ${notes}`,
      type: 'WARNING',
      createdAt: nowStr,
      isRead: false,
      relatedRequestId: requestId,
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  // Bulk import items (from Excel upload)
  const bulkImportItems = (newItemsList: Omit<Item, 'id' | 'createdAt'>[]) => {
    const now = new Date().toISOString().slice(0, 10);
    const created: Item[] = newItemsList.map((itm, idx) => ({
      ...itm,
      id: `ITM-BULK-${Date.now()}-${idx}`,
      createdAt: now,
    }));

    setItems((prev) => [...created, ...prev]);
    return { success: true, count: created.length };
  };

  const addItem = (newItem: Omit<Item, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString().slice(0, 10);
    const created: Item = {
      ...newItem,
      id: `ITM-${Date.now()}`,
      createdAt: now,
    };
    setItems((prev) => [created, ...prev]);
  };

  const updateItem = (updated: Item) => {
    setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  };

  const deleteItem = (itemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) =>
      prev.map((n) => (n.userId === currentUser.id ? { ...n, isRead: true } : n))
    );
  };

  const resetToDefaultData = () => {
    localStorage.removeItem(STORAGE_KEYS.ITEMS);
    localStorage.removeItem(STORAGE_KEYS.REQUESTS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    setItems(INITIAL_ITEMS);
    setRequests(INITIAL_REQUESTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setCurrentUser(INITIAL_USERS[0]);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        users,
        items,
        requests,
        notifications,
        activeTab,
        setActiveTab,
        selectedOverdueFilter,
        setSelectedOverdueFilter,
        selectedItemForModal,
        setSelectedItemForModal,
        isAuthenticated,
        authLoading,
        authError,
        setAuthError,
        signIn,
        signUp,
        signOut,
        demoLogin,
        supabaseConfig,
        reloadSupabaseConfig,
        checkUserHasOverdue,
        createCheckoutRequest,
        approveRequest,
        rejectRequest,
        scanConfirmCheckout,
        scanConfirmReturn,
        consumeSampleDirectly,
        sendReminderEmail,
        handleOverdueAction,
        bulkImportItems,
        addItem,
        updateItem,
        deleteItem,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        resetToDefaultData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
