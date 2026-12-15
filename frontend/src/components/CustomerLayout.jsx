import { Link, useLocation } from 'react-router-dom';
import { getStoredUser } from '../services/auth';
import { useFavorites } from '../context/FavoritesContext';

export default function CustomerLayout({ children }) {
  const location = useLocation();
  const user = getStoredUser();
  const displayName = user?.name || user?.full_name || 'Customer';

  const { favorites } = useFavorites();

  const currentPath = `${location.pathname}${location.search}`;

  const mainMenu = [
    { label: 'Dashboard', to: '/dashboard/customer', icon: '⌂' },
    { label: 'Find Products', to: '/products', icon: '⌕' },
    { label: 'Explore Stores', to: '/stores', icon: '▣' },
    { label: 'AI Recommendations', to: '/products?tab=ai', icon: '✦' },
    { label: `Favorites (${favorites.length})`, to: '/favorites', icon: '♥' },
  ];

  const accountMenu = [
    { label: 'My Profile', to: '/dashboard/customer?tab=profile', icon: '♙' },
    { label: 'Settings', to: '/dashboard/customer?tab=settings', icon: '⚙' },
  ];

  return (
    <div className="min-h-screen bg-[#F5F3EC] flex">
      <aside className="w-64 bg-[#EBF0E4] border-r border-[#D6D1C4] p-5 shrink-0 sticky top-0 h-screen overflow-y-auto">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-xl bg-[#6B8F71] flex items-center justify-center text-white text-xl">
              🎓
            </div>
            <div>
              <p className="font-extrabold text-[#26332A] leading-tight">EduStore</p>
              <p className="text-[10px] font-semibold tracking-wider text-[#6B8F71]">CONNECT AI</p>
            </div>
          </div>

          <p className="text-[11px] font-bold tracking-wider text-[#6E756D] uppercase mb-2 px-2">
            Main Menu
          </p>

          <nav className="space-y-1">
            {mainMenu.map((item) => {
              const isDashboard = item.label === 'Dashboard';
              const isFindProducts = item.label === 'Find Products';

              const active = isDashboard
                ? location.pathname === '/dashboard/customer' && !location.search
                : isFindProducts
                ? location.pathname === '/products' && !location.search
                : currentPath === item.to;

              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm transition ${
                    active
                      ? 'bg-[#607855] text-white font-semibold shadow-sm'
                      : 'text-[#26332A] hover:bg-[#DCE4D3] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="w-4 text-center">{item.icon}</span>
                    {item.label}
                  </span>
                  {active && <span className="w-2 h-2 rounded-full bg-[#E8412C]" />}
                </Link>
              );
            })}
          </nav>

          <p className="text-[11px] font-bold tracking-wider text-[#6E756D] uppercase mt-8 mb-2 px-2">
            Account
          </p>

          <nav className="space-y-1">
            {accountMenu.map((item) => {
              const active = currentPath === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm transition ${
                    active
                      ? 'bg-[#607855] text-white font-semibold shadow-sm'
                      : 'text-[#26332A] hover:bg-[#DCE4D3] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="w-4 text-center">{item.icon}</span>
                    {item.label}
                  </span>
                  {active && <span className="w-2 h-2 rounded-full bg-[#E8412C]" />}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#E6E3D8] px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-[#6E756D] uppercase">
              Customer Portal
            </p>
            <p className="text-sm font-bold text-[#26332A]">EduStore Connect AI</p>
          </div>

          <div className="flex items-center gap-4">
            <button className="w-10 h-10 rounded-xl bg-[#F5F3EC] flex items-center justify-center relative">
              🔔
              <span className="w-2 h-2 rounded-full bg-[#E8412C] absolute top-2 right-2" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#607855] text-white flex items-center justify-center font-bold text-sm">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-bold text-[#26332A] leading-tight">{displayName}</p>
                <p className="text-xs text-[#6E756D]">Student Account</p>
              </div>
            </div>
          </div>
        </header>

        <main className="p-8 flex-1">{children}</main>
      </div>
    </div>
  );
}