import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 p-4">
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-bold text-gray-900">Campus Staffing Platform</h1>
        <p className="mt-2 text-sm text-gray-600">
          Mobile-first OAU campus staffing with Novac escrow.
        </p>
        <div className="mt-6 space-y-3">
          <Link
            href="/auth"
            className="block rounded-lg bg-blue-600 px-4 py-3 text-center font-medium text-white"
          >
            Vendor / Student login
          </Link>
          <Link
            href="/vendor"
            className="block rounded-lg border border-blue-600 px-4 py-3 text-center font-medium text-blue-600"
          >
            Vendor dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
