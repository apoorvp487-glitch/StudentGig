import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  ArrowRight, ShieldCheck, Zap, MessageCircle, DollarSign, Award, Users, BookOpen
} from 'lucide-react';

const Home = () => {
  const { userInfo } = useSelector((state) => state.auth);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-12 lg:pt-28">
        {/* Ambient Gradient Background Blobs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-450/15 dark:bg-emerald-500/10 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-blue-450/15 dark:bg-blue-500/10 rounded-full blur-3xl -z-10"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100/60 dark:bg-emerald-950/40 rounded-full ring-1 ring-emerald-500/20">
            <Zap className="h-3 w-3 fill-current" />
            The Ultimate Peer-to-Peer Gig Marketplace
          </span>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-slate-900 dark:text-white leading-tight tracking-tight max-w-4xl mx-auto">
            Hire Talented <span className="bg-gradient-to-r from-emerald-500 to-teal-400 bg-clip-text text-transparent">Students</span> for Your Projects
          </h1>

          <p className="text-base sm:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Connecting ambitious student freelancers with clients. Get quality code, design, and writing done while helping students grow their portfolios.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {userInfo ? (
              <Link
                to="/dashboard"
                className="w-full sm:w-auto px-8 py-4 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-2xl shadow-xl shadow-primary-500/25 flex items-center justify-center gap-2 hover:scale-[1.02] transition-all"
              >
                Go to Portal
                <ArrowRight className="h-5 w-5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-8 py-4 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-2xl shadow-xl shadow-primary-500/25 flex items-center justify-center gap-2 hover:scale-[1.02] transition-all"
                >
                  Join as Freelancer
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-darkBorder font-bold rounded-2xl flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:scale-[1.02] transition-all"
                >
                  Hire a Student
                </Link>
              </>
            )}
            <Link
              to="/marketplace"
              className="w-full sm:w-auto px-8 py-4 text-sm font-bold text-slate-650 dark:text-slate-350 hover:text-primary-550 transition-colors text-center"
            >
              Explore Gigs Feed
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 p-8 bg-white dark:bg-darkCard rounded-3xl border border-slate-200 dark:border-darkBorder shadow-xl text-center">
          <div className="space-y-1">
            <p className="text-4xl font-extrabold text-slate-900 dark:text-white">₹50K+</p>
            <p className="text-sm text-slate-450 dark:text-slate-550 font-medium">Student Earnings Distributed</p>
          </div>
          <div className="space-y-1 border-y sm:border-y-0 sm:border-x border-slate-100 dark:border-slate-800 py-6 sm:py-0">
            <p className="text-4xl font-extrabold text-slate-900 dark:text-white">1,200+</p>
            <p className="text-sm text-slate-450 dark:text-slate-555 font-medium">Projects Delivered Successfully</p>
          </div>
          <div className="space-y-1">
            <p className="text-4xl font-extrabold text-slate-900 dark:text-white">99%</p>
            <p className="text-sm text-slate-450 dark:text-slate-555 font-medium">Client Satisfaction Rating</p>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Why Choose StudentGig?
          </h2>
          <p className="text-slate-500 dark:text-slate-400">
            Our platform guarantees security, speed, and support so you can collaborate with peace of mind.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Pillar 1 */}
          <div className="p-8 bg-white dark:bg-darkCard rounded-2xl border border-slate-200 dark:border-darkBorder shadow-sm space-y-4 hover:shadow-md transition-shadow">
            <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl w-fit">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Escrow Payment Protection</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Clients deposit the project budget before starting. Funds are locked securely in escrow and released only when work is completed.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="p-8 bg-white dark:bg-darkCard rounded-2xl border border-slate-200 dark:border-darkBorder shadow-sm space-y-4 hover:shadow-md transition-shadow">
            <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl w-fit">
              <DollarSign className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Affordable & Secure</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Say goodbye to hefty 20% platform cuts. Our platform maintains low transaction feeds and processes payments directly via Razorpay.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="p-8 bg-white dark:bg-darkCard rounded-2xl border border-slate-200 dark:border-darkBorder shadow-sm space-y-4 hover:shadow-md transition-shadow">
            <div className="p-3 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl w-fit">
              <MessageCircle className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Real-Time Chat & Sharing</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Negotiate, send designs, and share progress updates using our built-in instant messaging panel powered by Socket.io.
            </p>
          </div>
        </div>
      </section>

      {/* Role specific features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-slate-100 dark:bg-slate-900/50 rounded-3xl border border-slate-200/50 dark:border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 p-8 lg:p-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-bold text-emerald-500 tracking-wider uppercase">For Students</span>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white">
              Launch Your Career, Earn While You Learn.
            </h2>
            <p className="text-slate-550 dark:text-slate-400 leading-relaxed">
              Build a stunning portfolio, verify your GitHub projects, connect your LinkedIn, and grab real projects from startups and businesses.
            </p>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
                <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                Add skills, experience, and school history
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
                <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                Track your active proposals and project deadlines
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
                <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                Receive payouts directly to your local bank
              </li>
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-6 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-2xl space-y-2 shadow-sm">
              <BookOpen className="h-8 w-8 text-emerald-500" />
              <h4 className="font-bold text-slate-900 dark:text-white">Portfolio Sync</h4>
              <p className="text-xs text-slate-550 dark:text-slate-400">Sync projects from your GitHub profile.</p>
            </div>
            <div className="p-6 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-2xl space-y-2 shadow-sm">
              <Users className="h-8 w-8 text-emerald-500" />
              <h4 className="font-bold text-slate-900 dark:text-white">Client Network</h4>
              <p className="text-xs text-slate-550 dark:text-slate-400">Directly contact verified founders.</p>
            </div>
            <div className="p-6 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-2xl space-y-2 shadow-sm col-span-2">
              <Award className="h-8 w-8 text-emerald-500" />
              <h4 className="font-bold text-slate-900 dark:text-white">Micro-Credentials</h4>
              <p className="text-xs text-slate-555 dark:text-slate-400">Get reviews and build ratings for top-tier roles.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
