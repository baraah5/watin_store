import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-3xl text-brand-900">404</h1>
      <p className="mt-2 text-muted">الصفحة غير موجودة · Page not found</p>
      <Link href="/" className="btn btn-primary mt-6">وتين ستور</Link>
    </div>
  );
}
