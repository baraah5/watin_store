import { NextResponse } from 'next/server';

export function middleware(request) {
  // بنشوف لو المستخدم رايح على أي صفحة تحت /admin
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // لو رايح على صفحة تسجيل الدخول نفسها، سيبه يخش
    if (request.nextUrl.pathname === '/admin/login') {
      return NextResponse.next();
    }

    // بنشوف هل في توكن متخزن في الكوكيز (أو نستخدم localStorage)
    // بما إننا مش بنستخدم كوكيز دلوقتي، هنعتمد على حماية الـ API
    // بس عشان نمنع الوصول من غير تسجيل دخول، هنعمل توجيه أولي
    // الطريقة الأضمن: نستخدم الـ localStorage في الكومبوننت نفسه
  }

  return NextResponse.next();
}