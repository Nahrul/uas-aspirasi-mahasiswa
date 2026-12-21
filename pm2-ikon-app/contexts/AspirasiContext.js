import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  buatAspirasi,
  buatTanggapan,
  getAspirasiMahasiswa,
  getDetailAspirasi,
  getKategori,
  getSemuaAspirasi,
  getTanggapan,
  hapusAspirasi,
  ubahAspirasi,
  ubahStatusAspirasi,
} from '../services/aspirasi';
import { useSession } from './SessionContext';

const AspirasiContext = createContext(null);

export function AspirasiProvider({ children }) {
  const { user } = useSession();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState('');
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const lastFilters = useRef({});

  const load = useCallback(
    async (filters = lastFilters.current, mode = 'load') => {
      lastFilters.current = filters;
      if (mode === 'refresh') {
        setRefreshing(true);
      } else {
        setStatus('loading');
      }
      setError('');

      try {
        const result =
          user.role === 'admin'
            ? await getSemuaAspirasi(filters)
            : await getAspirasiMahasiswa(user.id);
        setItems(result);
        setStatus('success');
        return result;
      } catch (loadError) {
        setError(loadError.message || 'Gagal memuat aspirasi.');
        if (mode !== 'refresh') setStatus('error');
        return null;
      } finally {
        setRefreshing(false);
      }
    },
    [user],
  );

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoryError('');
    try {
      const result = await getKategori();
      setCategories(result);
      return result;
    } catch (loadError) {
      setCategoryError(loadError.message || 'Gagal memuat kategori.');
      return null;
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setCategories([]);
      setCategoriesLoading(false);
      setStatus('success');
      return;
    }
    loadCategories();
    load();
  }, [user, load, loadCategories]);

  const value = useMemo(
    () => ({
      items,
      categories,
      categoriesLoading,
      categoryError,
      status,
      error,
      refreshing,
      load,
      refresh: () => load(lastFilters.current, 'refresh'),
      loadCategories,
      getDetail: getDetailAspirasi,
      getResponses: getTanggapan,
      create: async (payload) => {
        const created = await buatAspirasi({
          ...payload,
          mahasiswaId: user.id,
        });
        await load();
        return created;
      },
      update: async (payload) => {
        const updated = await ubahAspirasi(payload);
        await load();
        return updated;
      },
      remove: async (id) => {
        await hapusAspirasi(id);
        await load();
      },
      respond: async (aspirasiId, isi) => {
        const response = await buatTanggapan({
          aspirasiId,
          adminId: user.id,
          isi,
        });
        return response;
      },
      changeStatus: ubahStatusAspirasi,
    }),
    [
      categories,
      categoriesLoading,
      categoryError,
      error,
      items,
      load,
      loadCategories,
      refreshing,
      status,
      user,
    ],
  );

  return <AspirasiContext value={value}>{children}</AspirasiContext>;
}

export function useAspirasi() {
  const context = useContext(AspirasiContext);
  if (!context) {
    throw new Error('useAspirasi harus dipakai di dalam AspirasiProvider');
  }
  return context;
}
