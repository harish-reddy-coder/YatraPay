import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { 
  Package, MapPin, Wallet, User, TrendingUp, LogOut, 
  Navigation2, Send, Clock, Award, ArrowRight, Map, Plus, Menu, X
} from 'lucide-react';
import { useAuthStore } from '@/store';
import { useWebSocket } from '@/hooks/useWebSocket';
import { motion } from 'framer-motion';
import { travelRoutesAPI, parcelsAPI } from '@/lib/api';

export default function Dashboard() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState('home');
  const [routes, setRoutes] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  useWebSocket(user?.id || null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [routesRes, parcelsRes] = await Promise.all([
        travelRoutesAPI.getMyRoutes().catch(() => ({ data: [] })),
        parcelsAPI.getMyParcels().catch(() => ({ data: [] })),
      ]);
      setRoutes(routesRes.data || []);
      setParcels(parcelsRes.data || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const handleLogout = () => {
    logout();
  };

  const tabVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  const tabs = [
    { id: 'home', label: 'Overview', icon: <MapPin className="h-4 w-4" /> },
    { id: 'travel', label: 'Post Travel', icon: <Navigation2 className="h-4 w-4" /> },
    { id: 'send', label: 'Send Parcel', icon: <Send className="h-4 w-4" /> },
    { id: 'active', label: 'Active Trips', icon: <Clock className="h-4 w-4" /> },
    { id: 'profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
  ];

  return (
    <>
      <Head>
        <title>Dashboard - YatraPay</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        {/* Header */}
        <header className="bg-gradient-to-r from-slate-800/90 to-purple-900/90 backdrop-blur-md border-b border-purple-500/30 sticky top-0 z-50 shadow-2xl">
          <div className="max-w-7xl mx-auto px-4 py-5">
            <div className="flex justify-between items-center">
              {/* Logo */}
              <div className="flex items-center space-x-3 group cursor-pointer">
                <div className="relative w-10 h-10">
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 rounded-xl blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
                  <div className="relative w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center">
                    <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Y</span>
                  </div>
                </div>
                <div>
                  <span className="text-2xl font-black bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">YatraPay</span>
                  <p className="text-xs text-purple-400 font-semibold">Smart Delivery Network</p>
                </div>
              </div>
              
              {/* User Info & Logout */}
              <div className="flex items-center space-x-6">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-white">{user.fullName}</p>
                  <p className="text-xs text-purple-300 flex items-center gap-1 justify-end">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    Demo Mode
                  </p>
                </div>
                <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full flex items-center justify-center">
                  <Award className="h-5 w-5 text-white" />
                </div>
                <button
                  onClick={handleLogout}
                  title="Reset Demo"
                  className="p-2 hover:bg-purple-500/30 text-gray-300 hover:text-cyan-400 transition rounded-lg group"
                >
                  <LogOut className="h-5 w-5 group-hover:scale-110 transition" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 py-8 pb-32 md:pb-8">
          
          {/* Stats Cards */}
          <motion.div 
            className="grid md:grid-cols-4 gap-6 mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <StatsCard
              icon={<Wallet className="h-6 w-6 text-emerald-400" />}
              title="Wallet Balance"
              value={`₹${Number(user.walletBalance || 0).toFixed(2)}`}
              subtitle="Available"
              color="emerald"
            />
            <StatsCard
              icon={<TrendingUp className="h-6 w-6 text-cyan-400" />}
              title="Total Earnings"
              value={`₹${Number(user.totalEarnings || 0).toFixed(2)}`}
              subtitle="All time"
              color="cyan"
            />
            <StatsCard
              icon={<Package className="h-6 w-6 text-purple-400" />}
              title="Deliveries"
              value={user.totalDeliveries || 0}
              subtitle={`${user.successfulDeliveries || 0} successful`}
              color="purple"
            />
            <StatsCard
              icon={<Award className="h-6 w-6 text-amber-400" />}
              title="Rating"
              value={`${(Number(user.trustScore) || 5).toFixed(1)} ⭐`}
              subtitle={`${user.totalDeliveries || 0} trips`}
              color="amber"
            />
          </motion.div>

          {/* Tab Navigation */}
          <motion.div 
            className="flex flex-wrap gap-2 mb-8 bg-slate-800/50 backdrop-blur-sm p-2 rounded-lg shadow-lg border border-purple-500/20 overflow-x-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-all text-sm font-medium ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-xl'
                    : 'text-gray-300 hover:bg-slate-700/50 hover:text-cyan-300'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </motion.div>

          {/* Tab Content */}
          <motion.div
            key={activeTab}
            variants={tabVariants}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'home' && <HomeTab routes={routes} parcels={parcels} loading={loading} />}
            {activeTab === 'travel' && <TravelTab routes={routes} />}
            {activeTab === 'send' && <SendTab />}
            {activeTab === 'active' && <ActiveTab parcels={parcels} loading={loading} />}
            {activeTab === 'profile' && <ProfileTab user={user} />}
          </motion.div>
        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-slate-800/90 backdrop-blur-md border-t border-purple-500/30 md:hidden z-50">
          <div className="flex justify-around py-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center py-2 px-4 text-xs transition-colors ${
                  activeTab === tab.id ? 'text-cyan-400' : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                {tab.icon}
                <span className="mt-1">{tab.label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </>
  );
}

function StatsCard({ icon, title, value, subtitle, color }: any) {
  const colorClasses: any = {
    emerald: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/30 hover:border-emerald-500/50',
    cyan: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/30 hover:border-cyan-500/50',
    purple: 'from-purple-500/20 to-purple-500/5 border-purple-500/30 hover:border-purple-500/50',
    amber: 'from-amber-500/20 to-amber-500/5 border-amber-500/30 hover:border-amber-500/50',
  };

  return (
    <motion.div
      className={`bg-gradient-to-br ${colorClasses[color] || 'from-gray-500/20 to-gray-500/5 border-gray-500/30'} border rounded-lg p-6 hover:shadow-2xl hover:shadow-${color}-500/20 transition cursor-pointer backdrop-blur-sm`}
      whileHover={{ y: -8, boxShadow: '0 20px 25px -5rgba(0, 0, 0, 0.3)' }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="p-2 rounded-lg bg-slate-800/50">{icon}</div>
        <ArrowRight className="h-4 w-4 text-gray-500" />
      </div>
      <p className="text-gray-400 text-sm mb-2">{title}</p>
      <p className="text-3xl font-bold text-white">{value}</p>
      <p className="text-xs text-gray-400 mt-2">{subtitle}</p>
    </motion.div>
  );
}

function HomeTab({ routes, parcels, loading }: any) {
  const router = useRouter();

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <motion.div
        className="grid md:grid-cols-2 gap-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <Link href="/travel/post-route">
          <motion.div
            className="bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 border border-cyan-500/30 text-white rounded-lg p-8 cursor-pointer hover:shadow-2xl hover:shadow-cyan-500/20 hover:border-cyan-500/50 transition backdrop-blur-sm group"
            whileHover={{ y: -8 }}
          >
            <div className="p-3 bg-cyan-500/20 rounded-lg w-fit mb-4 group-hover:bg-cyan-500/30 transition">
              <Navigation2 className="h-10 w-10 text-cyan-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Post a Travel Route</h3>
            <p className="text-gray-300">Share your journey and earn money</p>
          </motion.div>
        </Link>

        <Link href="/parcel/send">
          <motion.div
            className="bg-gradient-to-br from-purple-500/20 to-purple-500/5 border border-purple-500/30 text-white rounded-lg p-8 cursor-pointer hover:shadow-2xl hover:shadow-purple-500/20 hover:border-purple-500/50 transition backdrop-blur-sm group"
            whileHover={{ y: -8 }}
          >
            <div className="p-3 bg-purple-500/20 rounded-lg w-fit mb-4 group-hover:bg-purple-500/30 transition">
              <Send className="h-10 w-10 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Send a Parcel</h3>
            <p className="text-gray-300">Get your items delivered safely</p>
          </motion.div>
        </Link>
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        className="bg-gradient-to-br from-slate-800/50 to-slate-800/30 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-purple-500/20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="text-lg font-bold mb-4 text-white">Recent Activity</h3>
        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : parcels.length === 0 ? (
          <div className="text-center py-8">
            <Package className="h-12 w-12 text-gray-500 mx-auto mb-3 opacity-50" />
            <p className="text-gray-400">No recent activity</p>
            <p className="text-gray-500 text-sm">Start by posting a route or sending a parcel</p>
          </div>
        ) : (
          <div className="space-y-3">
            {parcels.slice(0, 5).map((parcel: any) => (
              <motion.div key={parcel.id} className="flex items-center justify-between py-3 border-b border-gray-700/50 hover:bg-slate-700/30 px-3 rounded transition" whileHover={{ x: 4 }}>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-cyan-500/20 rounded-lg">
                    <Package className="h-4 w-4 text-cyan-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white text-sm">
                      {parcel.pickupLocation?.substring(0, 20)}... → {parcel.dropLocation?.substring(0, 20)}...
                    </p>
                    <p className="text-xs text-gray-400">
                      {parcel.status?.replace(/_/g, ' ')}
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-emerald-400">
                  ₹{parcel.deliveryFee?.toFixed(2) || '0.00'}
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

function TravelTab({ routes }: any) {
  const router = useRouter();

  return (
    <div className="bg-gradient-to-br from-slate-800/50 to-slate-800/30 backdrop-blur-sm rounded-lg shadow-lg p-8 border border-purple-500/20">
      <h2 className="text-2xl font-bold mb-6 text-white">Post a Travel Route</h2>
      <p className="text-gray-300 mb-6">
        Share your travel plans and earn money by carrying parcels along your route.
      </p>
      <Link href="/travel/post-route">
        <motion.button
          className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-6 py-3 rounded-lg hover:shadow-xl hover:shadow-cyan-500/30 transition font-semibold"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Plus className="h-5 w-5" />
          Post New Route
        </motion.button>
      </Link>
      
      {routes && routes.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4 text-white">Your Active Routes ({routes.length})</h3>
          <div className="space-y-4">
            {routes.map((route: any) => (
              <motion.div
                key={route.id}
                className="border border-purple-500/20 rounded-lg p-4 hover:shadow-lg hover:shadow-purple-500/20 hover:border-purple-500/50 transition bg-slate-700/30 backdrop-blur-sm"
                whileHover={{ y: -2 }}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-white">
                      {route.fromLocation} → {route.toLocation}
                    </p>
                    <p className="text-sm text-gray-400">
                      {new Date(route.departureTime).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-cyan-400">
                      {route.currentParcelsCount}/{route.maxParcelsAllowed} parcels
                    </p>
                    <div className="w-24 bg-gray-700 rounded-full h-2 mt-2">
                      <div
                        className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full"
                        style={{
                          width: `${(route.currentParcelsCount / route.maxParcelsAllowed) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SendTab() {
  return (
    <div className="bg-gradient-to-br from-slate-800/50 to-slate-800/30 backdrop-blur-sm rounded-lg shadow-lg p-8 border border-purple-500/20">
      <h2 className="text-2xl font-bold mb-6 text-white">Send a Parcel</h2>
      <p className="text-gray-300 mb-6">
        Get your parcel delivered safely by verified travelers heading your way.
      </p>
      <Link href="/parcel/send">
        <motion.button
          className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-lg hover:shadow-xl hover:shadow-purple-500/30 transition font-semibold"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Plus className="h-5 w-5" />
          Send New Parcel
        </motion.button>
      </Link>
    </div>
  );
}

function ActiveTab({ parcels, loading }: any) {
  return (
    <div className="bg-gradient-to-br from-slate-800/50 to-slate-800/30 backdrop-blur-sm rounded-lg shadow-lg p-8 border border-purple-500/20">
      <h2 className="text-2xl font-bold mb-6 text-white">Active Trips</h2>
      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : parcels.length === 0 ? (
        <div className="text-center py-8">
          <Clock className="h-12 w-12 text-gray-500 mx-auto mb-3 opacity-50" />
          <p className="text-gray-400">No active trips yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {parcels.map((parcel: any) => (
            <motion.div
              key={parcel.id}
              className="border border-cyan-500/20 rounded-lg p-4 hover:shadow-lg hover:shadow-cyan-500/20 hover:border-cyan-500/50 transition bg-slate-700/30 backdrop-blur-sm"
              whileHover={{ y: -2 }}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-cyan-400" />
                    <p className="font-semibold text-white">
                      {parcel.pickupLocation} → {parcel.dropLocation}
                    </p>
                  </div>
                  <p className="text-sm text-gray-400 mt-2">
                    Status: <span className="font-semibold capitalize text-cyan-400">{parcel.status}</span>
                  </p>
                  <p className="text-xs text-gray-500">
                    Required by: {new Date(parcel.requiredByTime).toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-emerald-400">
                    ₹{parcel.deliveryFee?.toFixed(2) || '0.00'}
                  </p>
                  <ArrowRight className="h-5 w-5 text-gray-500 mt-2" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProfileTab({ user }: any) {
  return (
    <div className="bg-gradient-to-br from-slate-800/50 to-slate-800/30 backdrop-blur-sm rounded-lg shadow-lg p-8 border border-purple-500/20">
      <h2 className="text-2xl font-bold mb-6 text-white">Profile</h2>
      <div className="space-y-4 max-w-2xl">
        <ProfileField label="Full Name" value={user.fullName} />
        <ProfileField label="Email" value={user.email} />
        <ProfileField label="Phone" value={user.phone} />
        <ProfileField label="Role" value={user.role?.charAt(0).toUpperCase() + user.role?.slice(1)} />
        <ProfileField label="KYC Status" value={user.kycStatus?.toUpperCase()} highlight={true} />
        <div className="border-t border-gray-700 pt-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-slate-700/30 border border-emerald-500/20 rounded-lg p-4">
              <p className="text-emerald-400 text-sm font-semibold mb-1">Trust Score</p>
              <p className="text-3xl font-bold text-white">{(Number(user.trustScore) || 0).toFixed(1)}</p>
              <p className="text-xs text-gray-400 mt-1">/ 10.0</p>
            </div>
            <div className="bg-slate-700/30 border border-cyan-500/20 rounded-lg p-4">
              <p className="text-cyan-400 text-sm font-semibold mb-1">Wallet Balance</p>
              <p className="text-3xl font-bold text-white">₹{Number(user.walletBalance || 0).toFixed(2)}</p>
              <p className="text-xs text-gray-400 mt-1">Available funds</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileField({ label, value, highlight }: any) {
  return (
    <div className="flex justify-between items-center py-3 border-b border-gray-700/50 hover:bg-slate-700/30 px-3 rounded transition">
      <span className="text-gray-400">{label}</span>
      <span className={`font-semibold ${highlight ? 'text-emerald-400' : 'text-white'}`}>{value}</span>
    </div>
  );
}
