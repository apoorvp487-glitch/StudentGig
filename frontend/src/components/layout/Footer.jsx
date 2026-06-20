import React from 'react';
import { Briefcase } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand section */}
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-emerald-500 text-white rounded-lg">
                <Briefcase className="h-5 w-5" />
              </div>
              <span className="text-white font-extrabold text-xl tracking-tight">
                Student<span className="text-emerald-400">Gig</span>
              </span>
            </div>
            <p className="text-sm max-w-sm leading-relaxed">
              StudentGig is the ultimate peer-to-peer freelance network empowering students to monetize their tech skills and helping clients outsource quality work securely.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-white font-bold text-sm mb-4 tracking-wide uppercase">For Students</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/marketplace" className="hover:text-white transition-colors">Browse Gigs</a></li>
              <li><a href="/register" className="hover:text-white transition-colors">Register as Freelancer</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Tips for Bidding</a></li>
            </ul>
          </div>

          {/* Business links */}
          <div>
            <h4 className="text-white font-bold text-sm mb-4 tracking-wide uppercase">For Clients</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/create-project" className="hover:text-white transition-colors">Post a Gig</a></li>
              <li><a href="/marketplace" className="hover:text-white transition-colors">Find Talent</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Security & Escrow</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} StudentGig Inc. Built with passion for student creators.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Support Center</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
