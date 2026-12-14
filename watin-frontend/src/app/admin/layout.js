'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // لو إحنا في صفحة تسجيل الدخول نفسها، ممنوع نعمل تحقق
    if (pathname === '/admin/login') {
      setIsAuthorized(true);
      setIsChecking(false);
      return;
    }

    // بنشوف هل في توكن متخزن ولا لأ
    const token = localStorage.getItem('admin_token');
    
    if (!token) {
      // لو مفيش توكن، بنوديه يسجل دخول
      router.replace('/admin/login');
      // مش بنغير isChecking عشان الصفحة متعرضش المحتوى أبداً
    } else {
      // لو في توكن، بنسمح له بالدخول
      setIsAuthorized(true);
      setIsChecking(false);
    }
  }, [router, pathname]);

  // لو لسا بنتحقق، بنعرض شاشة تحميل بسيطة (ومش هنعرض المحتوى)
  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-brand-900 font-medium">جاري التحقق من الصلاحيات...</div>
      </div>
    );
  }

  // لو مش مصرح له، مش بنعرض أي حاجة (لأننا بنحوله لصفحة تسجيل الدخول)
  if (!isAuthorized) {
    return null;
  }

  // لو كله تمام، بنعرض الصفحة
  return <>{children}</>;
}