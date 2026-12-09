'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/context/ToastContext';
import { API_URL } from '@/lib/config';

export default function AdminLoginPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.message || 'فشل تسجيل الدخول');
      if (data.user.role !== 'admin') throw new Error('هذا الحساب ليس أدمن');

      localStorage.setItem('admin_token', data.token);
      addToast('تم تسجيل الدخول بنجاح!');
      router.push('/admin/dashboard');
    } catch (err) {
      addToast(err.message || 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border border-line p-8 bg-white">
        <h1 className="text-2xl font-bold text-brand-900 text-center mb-6">تسجيل دخول الأدمن</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">البريد الإلكتروني</label>
            <input required type="email" dir="ltr" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">كلمة المرور</label>
            <input required type="password" dir="ltr" value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="field" />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary w-full py-3 mt-4">
            {loading ? 'جاري الدخول...' : 'دخول'}
          </button>
        </form>
      </div>
    </div>
  );
}