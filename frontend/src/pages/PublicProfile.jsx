import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { accessOrCreateChat } from '../features/chatSlice';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { 
  User, Mail, Star, Github, Linkedin, Award, BookOpen, 
  FolderGit2, MessageSquare, Loader2, ArrowLeft, ExternalLink
} from 'lucide-react';

const PublicProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const { userInfo } = useSelector((state) => state.auth);

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  useEffect(() => {
    const fetchUserProfile = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/auth/profile/${id}`);
        setUser(data);
      } catch (err) {
        addToast('User profile not found', 'error');
      } finally {
        setLoading(false);
      }
    };

    const fetchUserReviews = async () => {
      setReviewsLoading(true);
      try {
        const { data } = await api.get(`/reviews/user/${id}`);
        setReviews(data);
      } catch (err) {
        console.error(err);
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchUserProfile();
    fetchUserReviews();
  }, [id]);

  const handleMessageUser = async () => {
    if (!userInfo) {
      addToast('Please login to send messages', 'warning');
      navigate('/login');
      return;
    }
    try {
      await dispatch(accessOrCreateChat(id)).unwrap();
      navigate('/chats');
    } catch (err) {
      addToast('Error opening chat room', 'error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500 mx-auto" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-slate-500">
        User profile not found.
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back link */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary-500 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Go Back
        </button>
      </div>

      {/* Main card */}
      <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start justify-between gap-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <img
            src={user.profile?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
            alt={user.name}
            className="h-24 w-24 rounded-3xl object-cover ring-4 ring-slate-100 dark:ring-darkBorder"
          />
          <div className="text-center sm:text-left space-y-2">
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">{user.name}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize font-bold flex items-center justify-center sm:justify-start gap-2">
              <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-bold">{user.role}</span>
              {user.role === 'freelancer' && `⭐ ${user.rating || '0.0'} (${user.reviewCount || 0} reviews)`}
            </p>
            {user.profile?.bio && (
              <p className="text-sm text-slate-650 dark:text-slate-350 leading-relaxed max-w-lg mt-2">
                "{user.profile.bio}"
              </p>
            )}
          </div>
        </div>

        <div className="w-full md:w-auto space-y-4">
          {/* Social Links */}
          <div className="flex justify-center md:justify-end gap-3">
            {user.profile?.github && (
              <a href={user.profile.github} target="_blank" rel="noreferrer" className="p-2 border rounded-xl hover:bg-slate-55 transition-colors">
                <Github className="h-5 w-5 text-slate-600 dark:text-slate-300" />
              </a>
            )}
            {user.profile?.linkedin && (
              <a href={user.profile.linkedin} target="_blank" rel="noreferrer" className="p-2 border rounded-xl hover:bg-slate-55 transition-colors">
                <Linkedin className="h-5 w-5 text-slate-600 dark:text-slate-300" />
              </a>
            )}
          </div>

          {userInfo?._id !== user._id && (
            <button
              onClick={handleMessageUser}
              className="w-full px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-2xl text-xs transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              <MessageSquare className="h-4 w-4" /> Message {user.name.split(' ')[0]}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Core items list */}
        <div className="lg:col-span-2 space-y-8">
          {/* Skills */}
          {user.profile?.skills?.length > 0 && (
            <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Expertise Skills</h3>
              <div className="flex flex-wrap gap-2">
                {user.profile.skills.map((s, idx) => (
                  <span key={idx} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 rounded-lg">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Portfolio */}
          {user.profile?.portfolio?.length > 0 && (
            <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <FolderGit2 className="h-5 w-5 text-emerald-500" /> Project Showcase
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {user.profile.portfolio.map((p, idx) => (
                  <div key={idx} className="p-4 border border-slate-150 dark:border-darkBorder rounded-2xl flex flex-col justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-slate-900 dark:text-white">{p.title}</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{p.description}</p>
                    </div>
                    <div className="flex gap-3 text-[10px] font-bold text-emerald-500 pt-2 border-t dark:border-darkBorder">
                      {p.link && <a href={p.link} target="_blank" rel="noreferrer" className="flex items-center gap-0.5">Live Demo <ExternalLink className="h-3 w-3" /></a>}
                      {p.github && <a href={p.github} target="_blank" rel="noreferrer" className="flex items-center gap-0.5">GitHub <ExternalLink className="h-3 w-3" /></a>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews list */}
          <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Written Feedback Reviews ({reviews.length})</h3>
            
            {reviewsLoading ? (
              <div className="text-center py-4"><Loader2 className="h-5 w-5 animate-spin mx-auto text-emerald-500" /></div>
            ) : reviews.length === 0 ? (
              <p className="text-xs text-slate-400">No reviews submitted yet</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r._id} className="p-4 bg-slate-50/60 dark:bg-slate-900/40 rounded-2xl border dark:border-darkBorder text-xs space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <img
                          src={r.reviewer?.profile?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&q=80'}
                          alt={r.reviewer?.name}
                          className="h-5 w-5 rounded-full object-cover"
                        />
                        <span className="font-bold text-slate-700 dark:text-slate-350">{r.reviewer?.name}</span>
                      </div>
                      <span className="text-[10px] text-amber-500 font-bold">⭐ {r.rating}.0</span>
                    </div>
                    <p className="text-slate-500 leading-relaxed italic">"{r.comment}"</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar credentials */}
        <div className="space-y-6">
          {/* Education */}
          {user.profile?.education?.length > 0 && (
            <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-emerald-500" /> Education
              </h3>
              <div className="space-y-3">
                {user.profile.education.map((edu, idx) => (
                  <div key={idx} className="text-xs">
                    <p className="font-bold text-slate-900 dark:text-white">{edu.school}</p>
                    <p className="text-[10px] text-slate-400">{edu.degree} ({edu.year})</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Experience */}
          {user.profile?.experience?.length > 0 && (
            <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Award className="h-5 w-5 text-emerald-500" /> Experience
              </h3>
              <div className="space-y-3">
                {user.profile.experience.map((exp, idx) => (
                  <div key={idx} className="text-xs">
                    <p className="font-bold text-slate-900 dark:text-white">{exp.company}</p>
                    <p className="text-[10px] text-slate-400">{exp.role} - {exp.duration}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicProfile;
