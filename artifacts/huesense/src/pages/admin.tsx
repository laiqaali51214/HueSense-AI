import { useGetAdminStats, useListAdminUsers } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Users, Wand2, Palette, TrendingUp } from "lucide-react";

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: usersData } = useListAdminUsers({ limit: 20, offset: 0 });
  const users = usersData?.users ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-extrabold text-[#1A1A2E]">Admin Dashboard</h1>
          <span className="bg-red-50 text-red-600 text-xs font-semibold px-3 py-1.5 rounded-full border border-red-100">Admin Only</span>
        </div>

        {statsLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map(i => <div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-purple-100" />)}
          </div>
        ) : stats && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { icon: Users, label: "Total Users", value: stats.totalUsers, sub: `+${stats.recentUsers} this week` },
                { icon: Wand2, label: "Analyses", value: stats.totalAnalyses, sub: `+${stats.recentAnalyses} this week` },
                { icon: Palette, label: "Palettes", value: stats.totalPalettes, sub: "saved" },
                { icon: TrendingUp, label: "Top Season", value: stats.seasonBreakdown[0]?.season ?? "—", sub: `${stats.seasonBreakdown[0]?.count ?? 0} analyses` },
              ].map(stat => (
                <div key={stat.label} className="bg-white rounded-2xl p-5 border border-purple-100">
                  <div className="w-8 h-8 rounded-lg gradient-pill flex items-center justify-center mb-3">
                    <stat.icon className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-2xl font-extrabold text-[#1A1A2E]">{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                  <p className="text-xs text-[#E91E8C] mt-1">{stat.sub}</p>
                </div>
              ))}
            </div>

            {/* Season breakdown */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-2xl p-5 border border-purple-100">
                <h3 className="font-bold text-[#1A1A2E] mb-4">Season Distribution</h3>
                {stats.seasonBreakdown.map(s => (
                  <div key={s.season} className="flex items-center gap-3 mb-3">
                    <span className="text-sm text-gray-700 w-16">{s.season}</span>
                    <div className="flex-1 h-2 bg-purple-50 rounded-full overflow-hidden">
                      <div
                        className="h-full gradient-pill rounded-full transition-all"
                        style={{ width: `${stats.totalAnalyses > 0 ? (s.count / stats.totalAnalyses) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 w-8 text-right">{s.count}</span>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl p-5 border border-purple-100">
                <h3 className="font-bold text-[#1A1A2E] mb-4">Undertone Distribution</h3>
                {stats.undertoneBreakdown.map(u => (
                  <div key={u.undertone} className="flex items-center gap-3 mb-3">
                    <span className="text-sm text-gray-700 w-16 capitalize">{u.undertone}</span>
                    <div className="flex-1 h-2 bg-purple-50 rounded-full overflow-hidden">
                      <div
                        className="h-full gradient-pill rounded-full transition-all"
                        style={{ width: `${stats.totalAnalyses > 0 ? (u.count / stats.totalAnalyses) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 w-8 text-right">{u.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Users table */}
        <div className="bg-white rounded-2xl border border-purple-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-purple-100">
            <h3 className="font-bold text-[#1A1A2E]">Users ({usersData?.total ?? 0})</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-purple-50">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Name</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Email</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Role</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Analyses</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className="border-b border-purple-50 hover:bg-purple-50/30 transition-colors">
                    <td className="px-5 py-3 text-sm font-medium text-[#1A1A2E]">{user.name}</td>
                    <td className="px-5 py-3 text-sm text-gray-500">{user.email}</td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-semibold ${user.role === "admin" ? "bg-red-50 text-red-600" : "bg-purple-50 text-purple-600"}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-500">{user.totalAnalyses}</td>
                    <td className="px-5 py-3 text-xs text-gray-400">{new Date(user.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
