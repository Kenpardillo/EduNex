import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import CustomerLayout from '../components/CustomerLayout';
import { getStoredUser } from '../services/auth';

export default function CustomerDashboard() {
  const [searchParams] = useSearchParams();
  const tab = searchParams.get('tab');
  const navigate = useNavigate();
  const user = getStoredUser();

  const displayName = user?.name || user?.full_name || 'Customer';
  const email = user?.email || 'juan@email.com';
  const role = (user?.role || 'customer').toLowerCase();

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  }

  return (
    <CustomerLayout>
      {tab === 'profile' ? (
        <div className="bg-white border border-[#E6E3D8] rounded-2xl p-8 shadow-sm w-full">
          <div className="flex items-start justify-between mb-6">
            <h1 className="text-xl font-bold text-[#26332A]">My Profile</h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#DCE4D3] text-[#2F6B3B] capitalize">
              {role}
            </span>
          </div>

          <div className="flex items-center justify-between pb-6 border-b border-[#E6E3D8]">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#EBF0E4] flex items-center justify-center text-3xl">
                👤
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#26332A]">{displayName}</h2>
                <p className="text-sm text-[#6E756D]">{email}</p>
                <p className="text-xs text-[#6E756D] mt-0.5">Customer Account</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#DCE4D3] text-[#2F6B3B]">
              Active
            </span>
          </div>

          <div className="py-6 border-b border-[#E6E3D8]">
            <h3 className="text-base font-bold text-[#26332A] mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-[#6E756D]">Full Name</p>
                <p className="text-sm font-semibold text-[#26332A] mt-1">{displayName}</p>
              </div>
              <div>
                <p className="text-xs text-[#6E756D]">Email Address</p>
                <p className="text-sm font-semibold text-[#26332A] mt-1">{email}</p>
              </div>
              <div>
                <p className="text-xs text-[#6E756D]">Phone Number</p>
                <p className="text-sm font-semibold text-[#26332A] mt-1">09XX XXX XXXX</p>
              </div>
              <div>
                <p className="text-xs text-[#6E756D]">Location</p>
                <p className="text-sm font-semibold text-[#26332A] mt-1">Digos City</p>
              </div>
            </div>
          </div>

          <div className="py-6 border-b border-[#E6E3D8] space-y-3">
            <h3 className="text-base font-bold text-[#26332A] mb-4">Account Information</h3>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6E756D]">Account Type</span>
              <span className="font-bold text-[#26332A] capitalize">{role}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6E756D]">Member Since</span>
              <span className="font-bold text-[#26332A]">December 2026</span>
            </div>
          </div>

          <div className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#26332A]">Account Actions</h3>
              <span className="text-[#6E756D]">⚙</span>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-[#E6E3D8] bg-[#FCFBF9] text-sm font-semibold text-[#26332A] hover:bg-[#EFECE3] transition"
              >
                <span className="flex items-center gap-3">✏️ Edit Profile</span>
                <span>›</span>
              </button>

              <button
                type="button"
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-[#E6E3D8] bg-[#FCFBF9] text-sm font-semibold text-[#26332A] hover:bg-[#EFECE3] transition"
              >
                <span className="flex items-center gap-3">🔒 Change Password</span>
                <span>›</span>
              </button>

              <button
                type="button"
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-[#E6E3D8] bg-[#FCFBF9] text-sm font-semibold text-[#26332A] hover:bg-[#EFECE3] transition"
              >
                <span className="flex items-center gap-3">🔔 Notification Preferences</span>
                <span>›</span>
              </button>
            </div>
          </div>
        </div>
      ) : tab === 'settings' ? (
        <div className="w-full space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-[#26332A]">Settings</h1>
            <p className="text-sm text-[#6E756D] mt-1">
              Manage your application preferences and account settings.
            </p>
          </div>

          <div className="bg-white border border-[#E6E3D8] rounded-2xl p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#26332A] flex items-center gap-2">
              🔔 Notifications
            </h2>
            <p className="text-sm text-[#6E756D] mt-1">
              Choose which updates you want to receive.
            </p>

            <div className="mt-4 space-y-3 text-sm">
              {[
                'Email Notifications',
                'Product Availability Updates',
                'Price Updates',
                'System Announcements',
              ].map((label) => (
                <div key={label} className="flex items-center justify-between py-1">
                  <span className="font-medium text-[#26332A]">{label}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#DCE4D3] text-[#2F6B3B]">
                    On
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E6E3D8] rounded-2xl p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#26332A] flex items-center gap-2">
              ⚙️ Preferences
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-sm font-bold text-[#26332A]">Preferred Location</p>
                <p className="text-xs text-[#6E756D]">
                  Set your default store discovery location.
                </p>
                <p className="text-sm font-semibold text-[#26332A] mt-2">
                  Digos City, Philippines
                </p>
              </div>

              <div>
                <p className="text-sm font-bold text-[#26332A]">Preferred Product Category</p>
                <p className="text-xs text-[#6E756D]">
                  Choose your favorite school supplies.
                </p>
                <p className="text-sm font-semibold text-[#26332A] mt-2">
                  All Categories
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E6E3D8] rounded-2xl p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#26332A] flex items-center gap-2">
              🛡️ Privacy & Security
            </h2>

            <div className="mt-4 space-y-2">
              {['Change Password', 'Privacy Preferences', 'Active Sessions'].map((item) => (
                <button
                  key={item}
                  type="button"
                  className="w-full flex items-center justify-between px-3 py-3 rounded-xl hover:bg-[#F5F3EC] text-sm font-medium text-[#26332A] transition"
                >
                  <span>{item}</span>
                  <span>›</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E6E3D8] rounded-2xl p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#26332A] flex items-center gap-2">
              ❓ Help & Support
            </h2>

            <div className="mt-4 space-y-2">
              {[
                'Frequently Asked Questions',
                'Contact Support',
                'About EduStore Connect AI',
              ].map((item) => (
                <button
                  key={item}
                  type="button"
                  className="w-full flex items-center justify-between px-3 py-3 rounded-xl hover:bg-[#F5F3EC] text-sm font-medium text-[#26332A] transition"
                >
                  <span>{item}</span>
                  <span>›</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E6E3D8] rounded-2xl p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#26332A] mb-4">Account Actions</h2>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-[#E8412C]/30 bg-[#E8412C]/10 hover:bg-[#E8412C]/20 transition"
            >
              <div className="text-left">
                <p className="text-sm font-bold text-[#C83220]">Log Out</p>
                <p className="text-xs text-[#C83220]/80">
                  Sign out of your account securely.
                </p>
              </div>
              <span className="text-[#C83220] font-bold">›</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          <span className="text-xs font-bold tracking-wider uppercase text-[#E8412C]">
            Welcome Back!
          </span>
          <h1 className="text-3xl font-extrabold text-[#26332A] mt-1">
            Welcome, {displayName}! 👋
          </h1>
          <p className="text-[#6E756D] text-sm mt-1">
            Discover affordable school supplies near you.
          </p>

          <div className="bg-white rounded-2xl border border-[#E6E3D8] p-6 mt-6 shadow-sm">
            <p className="text-sm font-bold text-[#26332A] mb-3">
              What school supplies are you looking for?
            </p>
            <Link
              to="/products"
              className="flex items-center justify-between w-full bg-[#F5F3EC] rounded-xl px-4 py-3.5 text-sm text-[#6E756D] hover:bg-[#ECE9DD] transition"
            >
              <span>🔍 Search notebooks, pens, bags, calculators...</span>
              <span className="text-[#26332A] font-bold">→</span>
            </Link>
          </div>

          <h2 className="text-lg font-bold text-[#26332A] mt-8 mb-4">Quick Access</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Link to="/products" className="bg-white rounded-2xl border border-[#E6E3D8] p-6 shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-[#EBF0E4] flex items-center justify-center text-2xl mb-4">📚</div>
              <h3 className="font-bold text-[#26332A]">Find Products</h3>
              <p className="text-sm text-[#6E756D] mt-1">Discover school essentials.</p>
              <p className="text-sm font-bold text-[#E8412C] mt-4">Explore →</p>
            </Link>

            <Link to="/products" className="bg-white rounded-2xl border border-[#E6E3D8] p-6 shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-[#FDF0E8] flex items-center justify-center text-2xl mb-4">💰</div>
              <h3 className="font-bold text-[#26332A]">Compare Prices</h3>
              <p className="text-sm text-[#6E756D] mt-1">Find affordable prices.</p>
              <p className="text-sm font-bold text-[#E8412C] mt-4">Explore →</p>
            </Link>

            <Link to="/stores" className="bg-white rounded-2xl border border-[#E6E3D8] p-6 shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-[#F5F3EC] flex items-center justify-center text-2xl mb-4">🏪</div>
              <h3 className="font-bold text-[#26332A]">Explore Stores</h3>
              <p className="text-sm text-[#6E756D] mt-1">Discover nearby stores.</p>
              <p className="text-sm font-bold text-[#E8412C] mt-4">Explore →</p>
            </Link>
          </div>
        </>
      )}
    </CustomerLayout>
  );
}