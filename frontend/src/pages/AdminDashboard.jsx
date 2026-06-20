import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { 
  Users, Briefcase, DollarSign, ShieldAlert, Ban, CheckCircle2, 
  Search, Loader2, ArrowUpDown, TrendingUp, AlertTriangle, RefreshCw
} from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  
  const { userInfo } = useSelector((state) => state.auth);

  // Stats states
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Users management states
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [searchUser, setSearchUser] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [userPages, setUserPages] = useState(1);

  // Dispute tracking state
  const [disputes, setDisputes] = useState([]);
  const [disputesLoading, setDisputesLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('stats');

  useEffect(() => {
    // RBAC check
    if (!userInfo || userInfo.role !== 'admin') {
      navigate('/');
      return;
    }
    loadStats();
    loadUsers();
    loadDisputes();
  }, [userInfo, navigate]);

  const loadStats = async () => {
    setStatsLoading(true);
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
    } catch (err) {
      addToast('Error loading stats', 'error');
    } finally {
      setStatsLoading(false);
    }
  };

  const loadUsers = async () => {
    setUsersLoading(true);
    try {
      const { data } = await api.get(`/admin/users?search=${searchUser}&role=${roleFilter}&page=${userPage}&limit=8`);
      setUsers(data.users);
      setUserPages(data.pages);
    } catch (err) {
      addToast('Error loading users', 'error');
    } finally {
      setUsersLoading(false);
    }
  };

  const loadDisputes = async () => {
    setDisputesLoading(true);
    try {
      const { data } = await api.get('/admin/disputes');
      setDisputes(data);
    } catch (err) {
      addToast('Error loading disputes', 'error');
    } finally {
      setDisputesLoading(false);
    }
  };

  useEffect(() => {
    if (userInfo && userInfo.role === 'admin') {
      loadUsers();
    }
  }, [searchUser, roleFilter, userPage]);

  // Block/Unblock toggle
  const handleUserBlockToggle = async (userId) => {
    try {
      const { data } = await api.put(`/admin/users/${userId}/block`);
      addToast(data.message, 'success');
      // Reload users list and stats
      loadUsers();
      loadStats();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error blocking user', 'error');
    }
  };

  // Resolve disputes
  const handleDisputeRefund = async (projectId) => {
    if (!window.confirm('Are you sure you want to refund this escrow payment back to the client?')) return;
    try {
      await api.post(`/payments/refund/${projectId}`);
      addToast('Dispute resolved. Escrow payment refunded successfully.', 'success');
      loadDisputes();
      loadStats();
    } catch (err) {
      addToast('Dispute refund failed', 'error');
    }
  };

  const handleDisputePayout = async (projectId) => {
    if (!window.confirm('Are you sure you want to release this escrow payment to the freelancer?')) return;
    try {
      await api.post(`/payments/release/${projectId}`);
      addToast('Dispute resolved. Escrow payment released successfully.', 'success');
      loadDisputes();
      loadStats();
    } catch (err) {
      addToast('Dispute payout release failed', 'error');
    }
  };

  if (!userInfo || userInfo.role !== 'admin') return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            Admin Governance Panel
          </h1>
          <p className="text-sm text-slate-500">Monitor transactions, users, and settle project disputes</p>
        </div>

        <button
          onClick={() => {
            loadStats();
            loadUsers();
            loadDisputes();
            addToast('Dashboard data refreshed', 'success');
          }}
          className="p-2 border border-slate-200 dark:border-darkBorder rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 text-xs font-bold"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-darkBorder gap-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('stats')}
          className={`pb-3 text-sm font-bold border-b-2 px-1 ${
            activeTab === 'stats' ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' : 'border-transparent text-slate-550'
          }`}
        >
          System Analytics
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 text-sm font-bold border-b-2 px-1 ${
            activeTab === 'users' ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' : 'border-transparent text-slate-555'
          }`}
        >
          User Moderation
        </button>
        <button
          onClick={() => setActiveTab('disputes')}
          className={`pb-3 text-sm font-bold border-b-2 px-1 ${
            activeTab === 'disputes' ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' : 'border-transparent text-slate-555'
          }`}
        >
          Dispute Escrows ({disputes.length})
        </button>
      </div>

      {/* Tab Contents */}
      <div className="space-y-6">
        {/* Tab 1: Stats */}
        {activeTab === 'stats' && (
          <div className="space-y-8">
            {statsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-28 bg-slate-200 rounded-3xl"></div>)}
              </div>
            ) : stats ? (
              <>
                {/* Stats Counters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Total Users */}
                  <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 flex justify-between items-center shadow-sm">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400 font-bold uppercase">Total Registered</p>
                      <p className="text-2xl font-black text-slate-900 dark:text-white">{stats.users.total}</p>
                      <span className="text-[10px] text-slate-400">{stats.users.freelancers} Students | {stats.users.clients} Clients</span>
                    </div>
                    <div className="p-3 bg-blue-500/10 text-blue-600 rounded-2xl"><Users className="h-6 w-6" /></div>
                  </div>

                  {/* Total Gigs */}
                  <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 flex justify-between items-center shadow-sm">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400 font-bold uppercase">Total Gigs Posted</p>
                      <p className="text-2xl font-black text-slate-900 dark:text-white">{stats.projects.total}</p>
                      <span className="text-[10px] text-emerald-500 font-bold">{stats.projects.open} Open for bidding</span>
                    </div>
                    <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-2xl"><Briefcase className="h-6 w-6" /></div>
                  </div>

                  {/* Volume Escrowed */}
                  <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 flex justify-between items-center shadow-sm">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400 font-bold uppercase">Volume in Escrow</p>
                      <p className="text-2xl font-black text-slate-900 dark:text-white">₹{stats.finance.totalEscrow.toLocaleString()}</p>
                      <span className="text-[10px] text-amber-500 font-bold">{stats.projects.ongoing} Ongoing contracts</span>
                    </div>
                    <div className="p-3 bg-amber-500/10 text-amber-600 rounded-2xl"><DollarSign className="h-6 w-6" /></div>
                  </div>

                  {/* Volume Released */}
                  <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 flex justify-between items-center shadow-sm">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400 font-bold uppercase">Volume Disbursed</p>
                      <p className="text-2xl font-black text-slate-900 dark:text-white">₹{stats.finance.totalPayouts.toLocaleString()}</p>
                      <span className="text-[10px] text-slate-400">{stats.projects.completed} Completed projects</span>
                    </div>
                    <div className="p-3 bg-purple-500/10 text-purple-600 rounded-2xl"><TrendingUp className="h-6 w-6" /></div>
                  </div>
                </div>

                {/* Additional Stats lists */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Category distributions */}
                  <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 shadow-sm space-y-4">
                    <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase">Project Categories Distribution</h3>
                    <div className="space-y-3">
                      {stats.categoryStats.length === 0 ? (
                        <p className="text-xs text-slate-400">No project categorizations found</p>
                      ) : (
                        stats.categoryStats.map(cat => (
                          <div key={cat._id} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold">
                              <span className="text-slate-700 dark:text-slate-350">{cat._id || 'Unassigned'}</span>
                              <span className="text-slate-900 dark:text-white">{cat.count}</span>
                            </div>
                            <div className="w-full bg-slate-100 dark:bg-slate-850 h-2 rounded-full overflow-hidden">
                              <div 
                                className="bg-emerald-500 h-full rounded-full" 
                                style={{ width: `${Math.min(100, (cat.count / stats.projects.total) * 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Growth stats block */}
                  <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase mb-2">Platform Revenue</h3>
                      <p className="text-3xl font-black text-slate-900 dark:text-white">₹{(stats.finance.totalPayouts * 0.1).toLocaleString()}</p>
                      <p className="text-xs text-slate-400 mt-1">Hypothetical platform earnings (calculated as 10% on finalized escrow releases)</p>
                    </div>
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250 dark:border-emerald-800/20 rounded-2xl flex items-center gap-3">
                      <ShieldAlert className="h-8 w-8 text-emerald-500" />
                      <p className="text-[11px] text-emerald-800 dark:text-emerald-300 leading-relaxed font-semibold">
                        All platform deposits are verified via SHA256 HMAC digital checkout signatures to assure zero leakages.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* Tab 2: Users */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-2xl p-4 shadow-sm">
              <div className="flex-1 w-full relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search users by name, email..."
                  value={searchUser}
                  onChange={(e) => { setSearchUser(e.target.value); setUserPage(1); }}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 focus:outline-none text-sm"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => { setRoleFilter(e.target.value); setUserPage(1); }}
                className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 text-xs focus:outline-none"
              >
                <option value="">All Roles</option>
                <option value="freelancer">Students</option>
                <option value="client">Clients</option>
              </select>
            </div>

            {usersLoading ? (
              <div className="text-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-500 mx-auto" />
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-10 text-slate-400 bg-white dark:bg-darkCard border rounded-3xl">No users registered</div>
            ) : (
              <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-450 uppercase font-bold border-b">
                      <tr>
                        <th className="p-4">User Details</th>
                        <th className="p-4">Role</th>
                        <th className="p-4">Join Date</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Moderation Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-darkBorder">
                      {users.map((u) => (
                        <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={u.profile?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&q=80'}
                                alt={u.name}
                                className="h-8 w-8 rounded-lg object-cover"
                              />
                              <div>
                                <span className="font-bold text-slate-800 dark:text-slate-200 block">{u.name}</span>
                                <span className="text-[10px] text-slate-400 block">{u.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 capitalize font-semibold">{u.role}</td>
                          <td className="p-4 text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${u.isBlocked ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                              {u.isBlocked ? 'Blocked' : 'Active'}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            {u.role !== 'admin' && (
                              <button
                                onClick={() => handleUserBlockToggle(u._id)}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors ${
                                  u.isBlocked
                                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                                    : 'bg-rose-100 hover:bg-rose-200 text-rose-600'
                                }`}
                              >
                                {u.isBlocked ? 'Unblock Account' : 'Block User'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {userPages > 1 && (
                  <div className="p-4 border-t border-slate-100 flex items-center justify-center gap-4">
                    <button
                      disabled={userPage === 1}
                      onClick={() => setUserPage(p => p - 1)}
                      className="px-3 py-1 text-[10px] border rounded disabled:opacity-40"
                    >
                      Prev
                    </button>
                    <span className="text-[10px] text-slate-400">Page {userPage} of {userPages}</span>
                    <button
                      disabled={userPage === userPages}
                      onClick={() => setUserPage(p => p + 1)}
                      className="px-3 py-1 text-[10px] border rounded disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Disputes */}
        {activeTab === 'disputes' && (
          <div className="space-y-6">
            {disputesLoading ? (
              <div className="text-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-500 mx-auto" />
              </div>
            ) : disputes.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl space-y-4">
                <CheckCircle2 className="h-10 w-10 text-slate-350 mx-auto" />
                <p className="text-slate-550 dark:text-slate-400 font-semibold">No ongoing contracts to dispute monitor</p>
              </div>
            ) : (
              <div className="space-y-4">
                {disputes.map(({ project, payment }) => (
                  <div key={project._id} className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 space-y-4 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 border-slate-100 dark:border-darkBorder">
                      <div>
                        <h4 className="font-extrabold text-slate-900 dark:text-white text-base">{project.title}</h4>
                        <p className="text-xs text-slate-400">Escrow Value: ₹{payment?.amount}</p>
                      </div>
                      <span className="px-2.5 py-1 text-[9px] bg-amber-500 text-white font-bold rounded-lg uppercase tracking-wide">
                        Escrow Locked
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 block uppercase font-bold text-[9px]">Client Details</span>
                        <span className="font-bold text-slate-700 dark:text-slate-300">{project.client?.name}</span>
                        <span className="text-slate-400 block text-[10px]">{project.client?.email}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block uppercase font-bold text-[9px]">Hired Freelancer</span>
                        <span className="font-bold text-slate-700 dark:text-slate-300">{project.hiredFreelancer?.name}</span>
                        <span className="text-slate-400 block text-[10px]">{project.hiredFreelancer?.email}</span>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        onClick={() => handleDisputeRefund(project._id)}
                        className="px-4 py-2 border border-rose-200 hover:bg-rose-50 rounded-xl text-xs font-bold text-rose-500 transition-colors"
                      >
                        Refund Money to Client
                      </button>
                      <button
                        onClick={() => handleDisputePayout(project._id)}
                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs shadow-md transition-all"
                      >
                        Release Payment to Freelancer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
