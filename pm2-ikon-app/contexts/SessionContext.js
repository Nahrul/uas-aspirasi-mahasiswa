
// contexts/SessionContext.js
// Autentikasi Supabase untuk mahasiswa dan admin.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { supabase } from '../services/supabase';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [restoring, setRestoring] = useState(true);

  // Ambil profil aplikasi berdasarkan akun Supabase yang sedang login.
  const loadUser = useCallback(async (authUser) => {
    if (!authUser) {
      setUser(null);
      return null;
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('id, nama_lengkap, nim, role')
      .eq('id', authUser.id)
      .single();

    if (error) {
      throw error;
    }

    const appUser = {
      id: authUser.id,
      email: authUser.email,
      name: profile.nama_lengkap,
      npm: profile.nim,
      role: profile.role,
      loginAt:
        authUser.last_sign_in_at ||
        authUser.created_at ||
        new Date().toISOString(),
    };

    setUser(appUser);
    return appUser;
  }, []);

  // Pulihkan sesi Supabase ketika aplikasi dibuka.
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (active) {
          await loadUser(data.session?.user ?? null);
        }
      } catch (error) {
        console.error('Gagal memulihkan sesi:', error.message);
        if (active) setUser(null);
      } finally {
        if (active) setRestoring(false);
      }
    };

    restoreSession();

    // Dengarkan perubahan sesi, termasuk logout dan refresh token.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === 'SIGNED_OUT') {
        setUser(null);
        return;
      }

      if (
        event === 'SIGNED_IN' ||
        event === 'TOKEN_REFRESHED' ||
        event === 'USER_UPDATED'
      ) {
        // Tunda query Supabase sampai callback auth selesai.
        setTimeout(() => {
          if (active && session?.user) {
            loadUser(session.user).catch((error) => {
              console.error('Gagal memuat profil:', error.message);
            });
          }
        }, 0);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadUser]);

  // Login dengan email dan password.
  const login = useCallback(
    async (email, password) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) throw error;

      return await loadUser(data.user);
    },
    [loadUser],
  );

  // Registrasi mahasiswa. Role tidak dikirim dari aplikasi.
  const register = useCallback(
    async ({ namaLengkap, nim, email, password }) => {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            nama_lengkap: namaLengkap.trim(),
            nim: nim.trim().toUpperCase(),
          },
        },
      });

      if (error) throw error;

      if (data.session && data.user) {
        await loadUser(data.user);
      }

      return {
        needsEmailConfirmation: !data.session,
      };
    },
    [loadUser],
  );

  // Logout melalui Supabase Auth.
  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      restoring,
      login,
      register,
      logout,
    }),
    [user, restoring, login, register, logout],
  );

  return (
    <SessionContext value={value}>
      {children}
    </SessionContext>
  );
}

export function useSession() {
  const context = useContext(SessionContext);

  if (!context) {
    throw new Error(
      'useSession harus dipakai di dalam SessionProvider',
    );
  }

  return context;
}
