
import { getStoredUser } from '../services/auth';

export default function Profile() {
  const user = getStoredUser() || {};

  const userName =
    user.name ||
    `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
    'Althea Mabangis';

  const userEmail = user.email || 'althea@edustore.com';

  return (
    <div className="w-full min-h-[calc(100vh-100px)]">
      <h1 className="text-3xl font-extrabold text-[#26332A] mb-2">
        My Profile
      </h1>

      <p className="text-sm text-[#6E756D] mb-7">
        View and manage your account details.
      </p>

      <div className="w-full min-h-[420px] bg-white rounded-2xl border border-[#E6E3D8] p-8 md:p-10 shadow-sm">

        {/* PROFILE HEADER */}
        <div className="flex items-center gap-5 pb-8 border-b border-[#E6E3D8]">
          <div className="w-20 h-20 rounded-full bg-[#4F6F52] text-white flex items-center justify-center text-3xl font-bold shrink-0">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-[#26332A]">
              {userName}
            </h2>

            <p className="text-sm text-[#6E756D] mt-1">
              {user.role === 'student' ||
              user.role === 'customer' ||
              !user.role
                ? 'Student Account'
                : `${user.role} Account`}
            </p>
          </div>
        </div>

        {/* ACCOUNT INFORMATION */}
        <div className="mt-8">
          <h3 className="text-lg font-bold text-[#26332A] mb-6">
            Account Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div className="bg-[#F7F5EF] rounded-xl p-6">
              <p className="text-xs font-bold text-[#7A7A7A] mb-3">
                FULL NAME
              </p>

              <p className="text-base font-semibold text-[#26332A]">
                {userName}
              </p>
            </div>

            <div className="bg-[#F7F5EF] rounded-xl p-6">
              <p className="text-xs font-bold text-[#7A7A7A] mb-3">
                EMAIL ADDRESS
              </p>

              <p className="text-base font-semibold text-[#26332A] break-all">
                {userEmail}
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
