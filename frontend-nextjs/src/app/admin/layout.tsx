'use client';

import { usePathname } from 'next/navigation';
import AdminNav from '@/components/admin/AdminNav';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const publicAdminRoutes = [
    '/admin/login',
    '/admin/register',
    '/admin/forgot-password',
  ];
  const isPublicPage = pathname ? publicAdminRoutes.includes(pathname) : false;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-800">
      <AdminNav />
      <main className={!isPublicPage ? 'lg:pl-64' : ''}>{children}</main>
    </div>
  );
}