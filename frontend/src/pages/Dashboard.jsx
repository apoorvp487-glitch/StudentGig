import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchClientProjects, fetchFreelancerProjects, fetchMyProposals, releaseEscrow, createProject 
} from '../features/projectSlice';
import { updateProfile, uploadAvatar, getProfile } from '../features/authSlice';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { 
  Plus, Edit, Eye, User, FileText, CheckCircle2, AlertCircle, Trash2, 
  Clock, DollarSign, Send, FolderGit2, Star, PlusCircle, Award, 
  BookOpen, Link as LinkIcon, Github, Linkedin, Loader2, CreditCard
} from 'lucide-react';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const { userInfo, profileData } = useSelector((state) => state.auth);
  const { myProjects, myProposals, loading } = useSelector((state) => state.projects);

  const [activeTab, setActiveTab] = useState('overview');

  // Transactions local log state
  const [transactions, setTransactions] = useState([]);
  const [transLoading, setTransLoading] = useState(false);

  // Edit Bio profile states
  const [bio, setBio] = useState('');
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [skills, setSkills] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarLoading, setAvatarLoading] = useState(false);

  // Form lists local builders
  const [educationList, setEducationList] = useState([]);
  const [school, setSchool] = useState('');
  const [degree, setDegree] = useState('');
  const [year, setYear] = useState('');

  const [experienceList, setExperienceList] = useState([]);
  const [company, setCompany] = useState('');
  const [expRole, setExpRole] = useState('');
  const [duration, setDuration] = useState('');

  const [portfolioList, setPortfolioList] = useState([]);
  const [pTitle, setPTitle] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pLink, setPLink] = useState('');
  const [pGithub, setPGithub] = useState('');

  // Project Post form states
  const [pPostTitle, setPPostTitle] = useState('');
  const [pPostDesc, setPPostDesc] = useState('');
  const [pPostCat, setPPostCat] = useState('Development');
  const [pPostBudget, setPPostBudget] = useState('');
  const [pPostDeadline, setPPostDeadline] = useState('');
  const [pPostSkills, setPPostSkills] = useState('');
  const [postingProject, setPostingProject] = useState(false);

  // Review Modal states
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewProjectId, setReviewProjectId] = useState('');
  const [revieweeId, setRevieweeId] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    dispatch(getProfile());
    if (userInfo?.role === 'client') {
      dispatch(fetchClientProjects());
    } else if (userInfo?.role === 'freelancer') {
      dispatch(fetchFreelancerProjects());
      dispatch(fetchMyProposals());
    }
    fetchTransactions();
  }, [dispatch, userInfo]);

  useEffect(() => {
    if (profileData?.profile) {
      setBio(profileData.profile.bio || '');
      setGithub(profileData.profile.github || '');
      setLinkedin(profileData.profile.linkedin || '');
      setSkills(profileData.profile.skills?.join(', ') || '');
      setEducationList(profileData.profile.education || []);
      setExperienceList(profileData.profile.experience || []);
      setPortfolioList(profileData.profile.portfolio || []);
    }
  }, [profileData]);

  const fetchTransactions = async () => {
    setTransLoading(true);
    try {
      const { data } = await api.get('/payments/transactions');
      setTransactions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setTransLoading(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const skillsArray = skills.split(',').map((s) => s.trim()).filter((s) => s);
      await dispatch(
        updateProfile({
          bio,
          github,
          linkedin,
          skills: skillsArray,
          education: educationList,
          experience: experienceList,
          portfolio: portfolioList,
        })
      ).unwrap();
      addToast('Profile updated successfully!', 'success');
    } catch (err) {
      addToast(err || 'Failed to update profile', 'error');
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    setAvatarLoading(true);
    try {
      await dispatch(uploadAvatar(formData)).unwrap();
      addToast('Profile avatar uploaded successfully!', 'success');
      dispatch(getProfile());
    } catch (err) {
      addToast(err || 'Avatar upload failed', 'error');
    } finally {
      setAvatarLoading(false);
    }
  };

  // Add Item Helpers
  const addEducation = () => {
    if (!school || !degree || !year) {
      addToast('Please complete all education fields', 'warning');
      return;
    }
    setEducationList([...educationList, { school, degree, year: Number(year) }]);
    setSchool('');
    setDegree('');
    setYear('');
  };

  const removeEducation = (index) => {
    setEducationList(educationList.filter((_, idx) => idx !== index));
  };

  const addExperience = () => {
    if (!company || !expRole || !duration) {
      addToast('Please complete all experience fields', 'warning');
      return;
    }
    setExperienceList([...experienceList, { company, role: expRole, duration }]);
    setCompany('');
    setExpRole('');
    setDuration('');
  };

  const removeExperience = (index) => {
    setExperienceList(experienceList.filter((_, idx) => idx !== index));
  };

  const addPortfolio = () => {
    if (!pTitle || !pDesc) {
      addToast('Title and Description are required', 'warning');
      return;
    }
    setPortfolioList([...portfolioList, { title: pTitle, description: pDesc, link: pLink, github: pGithub }]);
    setPTitle('');
    setPDesc('');
    setPLink('');
    setPGithub('');
  };

  const removePortfolio = (index) => {
    setPortfolioList(portfolioList.filter((_, idx) => idx !== index));
  };

  // Post project handler
  const handlePostProjectSubmit = async (e) => {
    e.preventDefault();
    if (!pPostTitle || !pPostDesc || !pPostBudget || !pPostDeadline || !pPostSkills) {
      addToast('Please complete all project fields', 'warning');
      return;
    }

    setPostingProject(true);
    try {
      const skillsArray = pPostSkills.split(',').map(s => s.trim()).filter(s => s);
      await dispatch(createProject({
        title: pPostTitle,
        description: pPostDesc,
        category: pPostCat,
        budget: Number(pPostBudget),
        deadline: new Date(pPostDeadline),
        skillsRequired: skillsArray
      })).unwrap();

      addToast('Gig project posted successfully!', 'success');
      setPPostTitle('');
      setPPostDesc('');
      setPPostBudget('');
      setPPostDeadline('');
      setPPostSkills('');
      setActiveTab('overview');
      dispatch(fetchClientProjects());
    } catch (err) {
      addToast(err || 'Failed to post project', 'error');
    } finally {
      setPostingProject(false);
    }
  };

  // Complete & Release Escrow Payment
  const handleCompleteRelease = async (projectId, freelancerId) => {
    if (!window.confirm('Are you sure you want to approve delivery and release the funds from escrow? This action is irreversible.')) {
      return;
    }

    try {
      await dispatch(releaseEscrow(projectId)).unwrap();
      addToast('Escrow released to freelancer!', 'success');
      
      // Open Review Modal immediately after completing project
      setReviewProjectId(projectId);
      setRevieweeId(freelancerId);
      setReviewModalOpen(true);

      dispatch(fetchClientProjects());
      fetchTransactions();
    } catch (err) {
      addToast(err || 'Failed to release escrow', 'error');
    }
  };

  // Submit Rating Review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment) {
      addToast('Please fill out a written review', 'warning');
      return;
    }

    setReviewLoading(true);
    try {
      await api.post('/reviews', {
        projectId: reviewProjectId,
        revieweeId: revieweeId,
        rating: Number(reviewRating),
        comment: reviewComment
      });

      addToast('Review submitted successfully!', 'success');
      setReviewModalOpen(false);
      setReviewComment('');
      setReviewRating(5);
    } catch (err) {
      addToast(err.response?.data?.message || 'Error submitting review', 'error');
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* User profile preview block */}
      <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <img
              src={profileData?.profile?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
              alt={userInfo?.name}
              className="h-16 w-16 rounded-2xl object-cover ring-2 ring-primary-500/20"
            />
            <label className="absolute inset-0 flex items-center justify-center bg-slate-900/60 rounded-2xl cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-[10px] font-bold text-white uppercase">Upload</span>
              <input type="file" onChange={handleAvatarUpload} className="hidden" accept="image/*" />
            </label>
            {avatarLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/70 rounded-2xl">
                <Loader2 className="h-5 w-5 animate-spin text-white" />
              </div>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">{userInfo?.name}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize font-medium flex items-center gap-1.5">
              <span className="px-2 py-0.5 text-[9px] bg-slate-100 dark:bg-slate-800 rounded font-bold">{userInfo?.role}</span>
              {userInfo?.role === 'freelancer' && `⭐ ${profileData?.rating || '0.0'} (${profileData?.reviewCount || 0} reviews)`}
            </p>
          </div>
        </div>

        {userInfo?.role === 'freelancer' && (
          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-darkBorder/60 px-6 py-3 rounded-2xl">
            <p className="text-[10px] font-bold text-slate-400 uppercase">My Earnings</p>
            <p className="text-2xl font-black text-emerald-500">₹{profileData?.earnings?.toLocaleString() || '0'}</p>
          </div>
        )}
      </div>

      {/* Tabs Row */}
      <div className="flex border-b border-slate-200 dark:border-darkBorder gap-4 overflow-x-auto pb-1.5">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 text-sm font-bold transition-all border-b-2 px-1 whitespace-nowrap ${
            activeTab === 'overview'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          Overview
        </button>

        {userInfo?.role === 'freelancer' && (
          <>
            <button
              onClick={() => setActiveTab('profile')}
              className={`pb-3 text-sm font-bold transition-all border-b-2 px-1 whitespace-nowrap ${
                activeTab === 'profile'
                  ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              Resume Profile Builder
            </button>
            <button
              onClick={() => setActiveTab('proposals')}
              className={`pb-3 text-sm font-bold transition-all border-b-2 px-1 whitespace-nowrap ${
                activeTab === 'proposals'
                  ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              My Proposal Bids ({myProposals.length})
            </button>
          </>
        )}

        {userInfo?.role === 'client' && (
          <button
            onClick={() => setActiveTab('create-project')}
            className={`pb-3 text-sm font-bold transition-all border-b-2 px-1 whitespace-nowrap ${
              activeTab === 'create-project'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            Post a Gig
          </button>
        )}

        <button
          onClick={() => setActiveTab('transactions')}
          className={`pb-3 text-sm font-bold transition-all border-b-2 px-1 whitespace-nowrap ${
            activeTab === 'transactions'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          Transaction Ledger
        </button>
      </div>

      {/* Tabs Content */}
      <div className="space-y-6">
        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Active Projects</h2>
            
            {myProjects.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl space-y-4">
                <FolderGit2 className="h-10 w-10 text-slate-350 mx-auto" />
                <p className="text-slate-550 dark:text-slate-400 font-semibold">No ongoing projects currently</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {myProjects.map((project) => (
                  <div
                    key={project._id}
                    className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 flex flex-col justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-start gap-4">
                        <span className={`px-2.5 py-0.5 text-[9px] font-bold uppercase rounded-md ${
                          project.status === 'ongoing' 
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' 
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        }`}>
                          {project.status}
                        </span>
                        <span className="font-extrabold text-slate-800 dark:text-white">₹{project.budget}</span>
                      </div>
                      <h3 className="font-extrabold text-slate-900 dark:text-white text-lg">{project.title}</h3>
                      <p className="text-xs text-slate-550 dark:text-slate-400 line-clamp-2">{project.description}</p>
                    </div>

                    <div className="border-t border-slate-100 dark:border-darkBorder/60 pt-4 flex items-center justify-between">
                      {userInfo?.role === 'client' ? (
                        <div className="flex items-center gap-2">
                          <img
                            src={project.hiredFreelancer?.profile?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&q=80'}
                            alt="Freelancer"
                            className="h-6 w-6 rounded-md object-cover"
                          />
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-250">
                            Freelancer: {project.hiredFreelancer?.name || 'Assigned'}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <img
                            src={project.client?.profile?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&q=80'}
                            alt="Client"
                            className="h-6 w-6 rounded-md object-cover"
                          />
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-250">
                            Client: {project.client?.name}
                          </span>
                        </div>
                      )}

                      {/* Escrow payout controls for clients */}
                      {userInfo?.role === 'client' && project.status === 'ongoing' && (
                        <button
                          onClick={() => handleCompleteRelease(project._id, project.hiredFreelancer?._id)}
                          className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all hover:scale-[1.03]"
                        >
                          Complete & Release Escrow
                        </button>
                      )}

                      {/* Freelancer rating prompt for completed projects */}
                      {project.status === 'completed' && (
                        <button
                          onClick={() => {
                            setReviewProjectId(project._id);
                            setRevieweeId(userInfo.role === 'client' ? project.hiredFreelancer?._id : project.client?._id);
                            setReviewModalOpen(true);
                          }}
                          className="px-3 py-1.5 border border-emerald-500 hover:bg-emerald-50 text-emerald-500 rounded-xl text-xs font-bold transition-all"
                        >
                          Rate Collaboration
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Resume Profile Builder */}
        {activeTab === 'profile' && userInfo?.role === 'freelancer' && (
          <form onSubmit={handleProfileSave} className="space-y-8 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Profile Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Short Professional Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="I am a full-stack developer with 2 years of experience..."
                  className="w-full px-4 py-3 border rounded-xl dark:bg-slate-900 dark:border-darkBorder focus:ring-2 focus:ring-emerald-500/20 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Skills (Comma Separated)</label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="React, Node.js, Python, Figma"
                  className="w-full px-4 py-3 border rounded-xl dark:bg-slate-900 dark:border-darkBorder focus:ring-2 focus:ring-emerald-500/20 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">GitHub Link</label>
                <div className="relative">
                  <Github className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                  <input
                    type="url"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    placeholder="https://github.com/username"
                    className="w-full pl-10 pr-4 py-3 border rounded-xl dark:bg-slate-900 dark:border-darkBorder focus:ring-2 focus:ring-emerald-500/20 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">LinkedIn Link</label>
                <div className="relative">
                  <Linkedin className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                  <input
                    type="url"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full pl-10 pr-4 py-3 border rounded-xl dark:bg-slate-900 dark:border-darkBorder focus:ring-2 focus:ring-emerald-500/20 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Education Sub-Builder */}
            <div className="border-t border-slate-100 dark:border-darkBorder pt-6 space-y-4">
              <h3 className="font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-emerald-500" /> Education History
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <input
                  type="text"
                  placeholder="School / College"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  className="px-3 py-2 border rounded-xl dark:bg-slate-900 text-xs"
                />
                <input
                  type="text"
                  placeholder="Degree"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="px-3 py-2 border rounded-xl dark:bg-slate-900 text-xs"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Graduation Year"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl dark:bg-slate-900 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addEducation}
                    className="p-2 bg-emerald-500 text-white rounded-xl"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {educationList.length > 0 && (
                <div className="space-y-2 pt-2">
                  {educationList.map((edu, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-100 dark:border-darkBorder/60 text-xs">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-white">{edu.school}</span>
                        <span className="text-slate-400"> - {edu.degree} ({edu.year})</span>
                      </div>
                      <button type="button" onClick={() => removeEducation(idx)} className="text-rose-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Experience Sub-Builder */}
            <div className="border-t border-slate-100 dark:border-darkBorder pt-6 space-y-4">
              <h3 className="font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                <Award className="h-5 w-5 text-emerald-500" /> Work Experience
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <input
                  type="text"
                  placeholder="Company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="px-3 py-2 border rounded-xl dark:bg-slate-900 text-xs"
                />
                <input
                  type="text"
                  placeholder="Role"
                  value={expRole}
                  onChange={(e) => setExpRole(e.target.value)}
                  className="px-3 py-2 border rounded-xl dark:bg-slate-900 text-xs"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Duration (e.g. 6 Months)"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl dark:bg-slate-900 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addExperience}
                    className="p-2 bg-emerald-500 text-white rounded-xl"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {experienceList.length > 0 && (
                <div className="space-y-2 pt-2">
                  {experienceList.map((exp, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-100 dark:border-darkBorder/60 text-xs">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-white">{exp.company}</span>
                        <span className="text-slate-400"> - {exp.role} ({exp.duration})</span>
                      </div>
                      <button type="button" onClick={() => removeExperience(idx)} className="text-rose-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Portfolio Project Gallery Builder */}
            <div className="border-t border-slate-100 dark:border-darkBorder pt-6 space-y-4">
              <h3 className="font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                <FolderGit2 className="h-5 w-5 text-emerald-500" /> Portfolio Showcase
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Project Title"
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  className="px-3 py-2 border rounded-xl dark:bg-slate-900 text-xs"
                />
                <input
                  type="url"
                  placeholder="Live Demo Link"
                  value={pLink}
                  onChange={(e) => setPLink(e.target.value)}
                  className="px-3 py-2 border rounded-xl dark:bg-slate-900 text-xs"
                />
                <input
                  type="url"
                  placeholder="GitHub Repository Link"
                  value={pGithub}
                  onChange={(e) => setPGithub(e.target.value)}
                  className="px-3 py-2 border rounded-xl dark:bg-slate-900 text-xs"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Short Description"
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl dark:bg-slate-900 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addPortfolio}
                    className="p-2 bg-emerald-500 text-white rounded-xl"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {portfolioList.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {portfolioList.map((port, idx) => (
                    <div key={idx} className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-100 dark:border-darkBorder/60 text-xs space-y-2 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-800 dark:text-white">{port.title}</span>
                          <button type="button" onClick={() => removePortfolio(idx)} className="text-rose-500">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">{port.description}</p>
                      </div>
                      <div className="flex gap-3 pt-2 text-[10px] font-bold text-emerald-500">
                        {port.link && <a href={port.link} target="_blank" rel="noreferrer">Live Demo</a>}
                        {port.github && <a href={port.github} target="_blank" rel="noreferrer">GitHub</a>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400 text-white font-bold rounded-2xl shadow-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Profile Changes'}
            </button>
          </form>
        )}

        {/* Tab 3: Post a Gig (Client only) */}
        {activeTab === 'create-project' && userInfo?.role === 'client' && (
          <form onSubmit={handlePostProjectSubmit} className="space-y-6 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Create Gig Posting</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Gig Title</label>
                <input
                  type="text"
                  required
                  placeholder="Build React/Tailwind Web App"
                  value={pPostTitle}
                  onChange={(e) => setPPostTitle(e.target.value)}
                  className="w-full px-4 py-3 border rounded-xl dark:bg-slate-900 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                <select
                  value={pPostCat}
                  onChange={(e) => setPPostCat(e.target.value)}
                  className="w-full px-4 py-3 border rounded-xl dark:bg-slate-900 text-sm"
                >
                  <option value="Development">Development</option>
                  <option value="Design">Design</option>
                  <option value="Content Writing">Content Writing</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Video Editing">Video Editing</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Budget (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 5000"
                  value={pPostBudget}
                  onChange={(e) => setPPostBudget(e.target.value)}
                  className="w-full px-4 py-3 border rounded-xl dark:bg-slate-900 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Submission Deadline</label>
                <input
                  type="date"
                  required
                  value={pPostDeadline}
                  onChange={(e) => setPPostDeadline(e.target.value)}
                  className="w-full px-4 py-3 border rounded-xl dark:bg-slate-900 text-sm"
                />
              </div>

              <div className="space-y-1 col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Required Skills (Comma Separated)</label>
                <input
                  type="text"
                  required
                  placeholder="React, Node.js, MongoDB"
                  value={pPostSkills}
                  onChange={(e) => setPPostSkills(e.target.value)}
                  className="w-full px-4 py-3 border rounded-xl dark:bg-slate-900 text-sm"
                />
              </div>

              <div className="space-y-1 col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Gig Requirements & Details</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Describe in detail what you expect to be built, code deliverables, and project scopes."
                  value={pPostDesc}
                  onChange={(e) => setPPostDesc(e.target.value)}
                  className="w-full px-4 py-3 border rounded-xl dark:bg-slate-900 text-sm leading-relaxed"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={postingProject}
              className="w-full py-4 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-2xl transition-colors shadow-lg flex items-center justify-center gap-2"
            >
              {postingProject ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Publish Gig Posting'}
            </button>
          </form>
        )}

        {/* Tab 4: Proposals (Freelancers only) */}
        {activeTab === 'proposals' && userInfo?.role === 'freelancer' && (
          <div className="space-y-6">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Active Proposal Bids</h2>
            
            {myProposals.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl space-y-4">
                <Send className="h-10 w-10 text-slate-350 mx-auto" />
                <p className="text-slate-550 dark:text-slate-400 font-semibold">You haven't bid on any gigs yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {myProposals.map((prop) => (
                  <div key={prop._id} className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-slate-900 dark:text-white text-base">{prop.project?.title}</h4>
                      <p className="text-xs text-slate-400">
                        Client: {prop.project?.client?.name} | Bid: ₹{prop.bidAmount} | Delivery: {prop.deliveryTime} Days
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-md ${
                        prop.status === 'accepted'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : prop.status === 'rejected'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          : 'bg-slate-100 text-slate-800 dark:bg-slate-950 dark:text-slate-300'
                      }`}>
                        {prop.status}
                      </span>
                      <Link to={`/projects/${prop.project?._id}`} className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-700">
                        View Gig
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Transaction Ledger */}
        {activeTab === 'transactions' && (
          <div className="space-y-6">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Transaction Logs</h2>

            {transLoading ? (
              <div className="text-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-500 mx-auto" />
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl space-y-4">
                <CreditCard className="h-10 w-10 text-slate-350 mx-auto" />
                <p className="text-slate-550 dark:text-slate-400 font-semibold">No payment history found</p>
              </div>
            ) : (
              <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-450 dark:text-slate-400 uppercase font-bold border-b border-slate-150">
                      <tr>
                        <th className="p-4">Order ID</th>
                        <th className="p-4">Project</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-darkBorder">
                      {transactions.map((t) => (
                        <tr key={t._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="p-4 font-mono font-bold text-slate-800 dark:text-slate-300">{t.orderId}</td>
                          <td className="p-4 font-semibold text-slate-700 dark:text-slate-200">{t.project?.title}</td>
                          <td className="p-4 font-black text-slate-900 dark:text-white">₹{t.amount}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                              t.status === 'released'
                                ? 'bg-emerald-100 text-emerald-800'
                                : t.status === 'escrowed'
                                ? 'bg-amber-100 text-amber-800'
                                : t.status === 'refunded'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-slate-100 text-slate-800'
                            }`}>
                              {t.status}
                            </span>
                          </td>
                          <td className="p-4 text-slate-400">{new Date(t.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Review & Rating submission popup modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white dark:bg-darkCard max-w-md w-full border border-slate-200 dark:border-darkBorder rounded-3xl shadow-2xl p-6 relative space-y-4">
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Star className="h-5 w-5 text-emerald-500 fill-emerald-500" />
              Write a Collaboration Review
            </h3>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Rating (1 to 5 Stars)</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star className={`h-6 w-6 ${star <= reviewRating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Written Feedback</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe your experience working together on this gig..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl dark:bg-slate-900 dark:border-darkBorder text-sm leading-relaxed"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="w-1/3 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-500"
                >
                  Skip
                </button>
                <button
                  type="submit"
                  disabled={reviewLoading}
                  className="w-2/3 py-2.5 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2"
                >
                  {reviewLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
