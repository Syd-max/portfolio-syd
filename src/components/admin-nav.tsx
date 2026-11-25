import Link from 'next/link';
import { logout } from '@/app/admin/actions';
export function AdminNav() {
  return (
    <div className="admin-nav">
      <Link href="/admin">✳ Syad’s studio</Link>
      <div>
        <Link href="/projects" target="_blank">
          View portfolio ↗
        </Link>
        <form action={logout}>
          <button>Sign out</button>
        </form>
      </div>
    </div>
  );
}
