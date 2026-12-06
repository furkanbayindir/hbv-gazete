import { notFound } from 'next/navigation'
import { getAdminId } from '@/lib/admin'
import { AdminUsers } from '@/components/dashboard/AdminUsers'

export default async function AdminPage() {
  if (!(await getAdminId())) notFound()

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Yönetim</h1>
        <p className="text-muted-foreground">
          Öğrencilerin sınıf, kredi ve hesap bilgilerini düzenleyin; şifresini unutanlara geçici şifre verin.
        </p>
      </div>
      <AdminUsers />
    </div>
  )
}
