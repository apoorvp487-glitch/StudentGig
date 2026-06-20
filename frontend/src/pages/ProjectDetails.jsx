import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProjectById, submitProposal, fetchProposalsByProject, respondToProposal, resetCurrentProject } from '../features/projectSlice';
import { accessOrCreateChat } from '../features/chatSlice';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { 
  Calendar, DollarSign, Award, Star, Clock, Send, ShieldCheck, 
  MessageSquare, CheckCircle, AlertCircle, Loader2, Sparkles, CreditCard, ChevronRight
} from 'lucide-react';

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const { userInfo } = useSelector((state) => state.auth);
  const { currentProject, proposals, loading, error } = useSelector((state) => state.projects);

  // Proposal Form states
  const [coverLetter, setCoverLetter] = useState('');
  const [bidAmount, setBidAmount] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  const [submittingProposal, setSubmittingProposal] = useState(false);

  // Payment mock simulation modal states
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentData, setPaymentData] = useState(null);
  const [payingLoading, setPayingLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchProjectById(id));
    return () => {
      dispatch(resetCurrentProject());
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (currentProject && userInfo) {
      // If client owns the project, fetch proposals
      if (currentProject.client?._id === userInfo._id || userInfo.role === 'admin') {
        dispatch(fetchProposalsByProject(id));
      }
    }
  }, [currentProject, userInfo, id, dispatch]);

  useEffect(() => {
    if (error) {
      addToast(error, 'error');
    }
  }, [error, addToast]);

  const handleProposalSubmit = async (e) => {
    e.preventDefault();
    if (!coverLetter || !bidAmount || !deliveryTime) {
      addToast('Please complete all form fields', 'warning');
      return;
    }
    if (Number(bidAmount) <= 0 || Number(deliveryTime) <= 0) {
      addToast('Please enter positive values', 'warning');
      return;
    }

    setSubmittingProposal(true);
    try {
      await dispatch(submitProposal({
        projectId: id,
        coverLetter,
        bidAmount: Number(bidAmount),
        deliveryTime: Number(deliveryTime)
      })).unwrap();

      addToast('Proposal submitted successfully!', 'success');
      // Reset form
      setCoverLetter('');
      setBidAmount('');
      setDeliveryTime('');
      // Reload project to update proposal logs
      dispatch(fetchProjectById(id));
    } catch (err) {
      addToast(err || 'Failed to submit proposal', 'error');
    } finally {
      setSubmittingProposal(false);
    }
  };

  const handleChatInitiate = async (userId) => {
    try {
      const chat = await dispatch(accessOrCreateChat(userId)).unwrap();
      navigate(`/chats`);
    } catch (err) {
      addToast('Failed to open chat room', 'error');
    }
  };

  // Payment checkout initiator
  const handleHireCheckout = async (proposal) => {
    try {
      addToast('Initiating payment checkout...', 'info');
      const { data } = await api.post('/payments/order', {
        projectId: id,
        proposalId: proposal._id
      });

      setPaymentData({
        orderId: data.order.id,
        amount: data.order.amount / 100,
        projectId: id,
        proposalId: proposal._id,
        freelancerName: proposal.freelancer.name,
        isMock: data.isMock
      });

      if (data.isMock) {
        // If mock keys, open manual mock gateway modal
        setPaymentModalOpen(true);
      } else {
        // Load Razorpay script and open checkout
        const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_placeholder';
        const options = {
          key: razorpayKey,
          amount: data.order.amount,
          currency: data.order.currency,
          name: 'StudentGig Escrow',
          description: `Hire ${proposal.freelancer.name}`,
          order_id: data.order.id,
          handler: async (response) => {
            setPayingLoading(true);
            try {
              await api.post('/payments/verify', {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                projectId: id,
                proposalId: proposal._id
              });
              addToast('Payment escrow secured. Freelancer hired!', 'success');
              dispatch(fetchProjectById(id));
            } catch (err) {
              addToast('Payment verification failed', 'error');
            } finally {
              setPayingLoading(false);
            }
          },
          prefill: {
            name: userInfo.name,
            email: userInfo.email,
          },
          theme: {
            color: '#10b981',
          }
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Error processing hiring checkout', 'error');
    }
  };

  const handleMockPaymentSuccess = async () => {
    if (!paymentData) return;
    setPayingLoading(true);
    try {
      await api.post('/payments/verify', {
        razorpay_order_id: paymentData.orderId,
        razorpay_payment_id: 'pay_mock_' + Math.random().toString(36).substring(2, 9),
        razorpay_signature: 'sig_mock_' + Math.random().toString(36).substring(2, 9),
        projectId: paymentData.projectId,
        proposalId: paymentData.proposalId,
        isMockFlow: true
      });

      addToast('Simulated payment success. Escrow secured!', 'success');
      setPaymentModalOpen(false);
      dispatch(fetchProjectById(id));
    } catch (err) {
      addToast('Mock verification failed', 'error');
    } finally {
      setPayingLoading(false);
    }
  };

  const handleProposalReject = async (proposalId) => {
    try {
      await dispatch(respondToProposal({ proposalId, status: 'rejected' })).unwrap();
      addToast('Proposal declined', 'info');
    } catch (err) {
      addToast('Failed to reject proposal', 'error');
    }
  };

  if (loading || !currentProject) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 animate-pulse space-y-6">
        <div className="h-10 bg-slate-200 rounded-lg w-1/3"></div>
        <div className="h-4 bg-slate-100 rounded-lg w-1/2"></div>
        <div className="h-32 bg-slate-200 rounded-2xl"></div>
      </div>
    );
  }

  const isOwner = userInfo && currentProject.client?._id === userInfo._id;
  const isFreelancer = userInfo && userInfo.role === 'freelancer';
  const hasAlreadyProposed = proposals.some(p => p.freelancer?._id === userInfo?._id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button */}
      <div>
        <Link to="/marketplace" className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-primary-500 transition-colors">
          Browse Marketplace <ChevronRight className="h-3.5 w-3.5" /> Gig Info
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Details Panel */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-2">
                <span className="px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100/60 dark:bg-emerald-950/40 rounded-full">
                  {currentProject.category}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                  {currentProject.title}
                </h1>
                <p className="text-xs text-slate-400">
                  Posted on {new Date(currentProject.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-darkBorder/60 rounded-2xl flex flex-col items-center justify-center text-center min-w-[140px]">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Fixed Budget</span>
                <span className="text-xl font-black text-slate-900 dark:text-white">₹{currentProject.budget.toLocaleString()}</span>
                <span className="text-[9px] text-slate-400 flex items-center gap-1 mt-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  Secured Escrow
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Project Description</h3>
              <p className="text-sm text-slate-650 dark:text-slate-350 leading-relaxed whitespace-pre-line">
                {currentProject.description}
              </p>
            </div>

            {/* Skills required */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Required Skills</h3>
              <div className="flex flex-wrap gap-2">
                {currentProject.skillsRequired.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200/40 dark:border-darkBorder/40"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Project Status */}
            <div className="flex items-center justify-between border-t border-slate-100 dark:border-darkBorder/60 pt-6">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Gig Status</span>
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${
                    currentProject.status === 'open' 
                      ? 'bg-emerald-500 animate-pulse' 
                      : currentProject.status === 'ongoing' 
                      ? 'bg-amber-500' 
                      : 'bg-slate-450'
                  }`}></span>
                  <span className="text-xs font-bold capitalize text-slate-700 dark:text-slate-200">
                    {currentProject.status === 'open' ? 'Open for Bidding' : currentProject.status}
                  </span>
                </div>
              </div>
              
              <div className="space-y-1 text-right">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Deadline</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  {new Date(currentProject.deadline).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* Student Proposal Bid Panel */}
          {isFreelancer && currentProject.status === 'open' && (
            <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Send className="h-5 w-5 text-emerald-500" />
                Submit Your Proposal
              </h2>

              {hasAlreadyProposed ? (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-800/40 rounded-2xl flex items-center gap-3">
                  <CheckCircle className="h-6 w-6 text-emerald-500" />
                  <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                    You have already submitted a proposal for this project. Keep an eye on your dashboard notifications!
                  </p>
                </div>
              ) : (
                <form onSubmit={handleProposalSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Your Bid Amount (₹)</label>
                      <input
                        type="number"
                        required
                        placeholder="e.g. 5000"
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm font-bold text-slate-800 dark:text-white"
                      />
                      <p className="text-[10px] text-slate-400">Total client project budget is ₹{currentProject.budget}</p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Delivery Time (Days)</label>
                      <input
                        type="number"
                        required
                        placeholder="e.g. 5"
                        value={deliveryTime}
                        onChange={(e) => setDeliveryTime(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm font-bold text-slate-800 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Proposal Cover Letter</label>
                    <textarea
                      required
                      rows={5}
                      placeholder="Describe your relevant skills, explain why you're a great fit, and outline how you will deliver this project."
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm leading-relaxed text-slate-700 dark:text-slate-250"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingProposal}
                    className="w-full py-4 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400 text-white font-bold rounded-2xl transition-all shadow-xl shadow-primary-500/10 flex items-center justify-center gap-2 hover:scale-[1.01]"
                  >
                    {submittingProposal ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Submit Bid Proposal'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Client Bids Inspector Panel */}
          {isOwner && (
            <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="h-5 w-5 text-emerald-500" />
                Applicant Proposals ({proposals.length})
              </h2>

              {proposals.length === 0 ? (
                <div className="text-center py-10 text-slate-400">
                  No applications received yet.
                </div>
              ) : (
                <div className="space-y-6">
                  {proposals.map((proposal) => (
                    <div
                      key={proposal._id}
                      className={`p-6 rounded-2xl border transition-all ${
                        proposal.status === 'accepted'
                          ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10'
                          : 'border-slate-150 dark:border-darkBorder bg-slate-50/30'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-darkBorder/60 pb-4 mb-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={proposal.freelancer?.profile?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&q=80'}
                            alt="Freelancer photo"
                            className="h-10 w-10 rounded-xl object-cover"
                          />
                          <div>
                            <span className="font-extrabold text-slate-900 dark:text-white block hover:text-emerald-500 cursor-pointer">
                              {proposal.freelancer?.name}
                            </span>
                            <span className="text-[10px] text-amber-500 font-bold flex items-center gap-0.5">
                              <Star className="h-3 w-3 fill-current" />
                              {proposal.freelancer?.rating || '0.0'} ({proposal.freelancer?.reviewCount || 0} reviews)
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs font-bold">
                          <div className="text-right">
                            <p className="text-slate-400 text-[10px] uppercase font-semibold">Bid Price</p>
                            <p className="text-slate-900 dark:text-white">₹{proposal.bidAmount}</p>
                          </div>
                          <div className="text-right border-l border-slate-200 dark:border-darkBorder pl-4">
                            <p className="text-slate-400 text-[10px] uppercase font-semibold">Timeline</p>
                            <p className="text-slate-900 dark:text-white">{proposal.deliveryTime} Days</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                          {proposal.coverLetter}
                        </p>

                        <div className="flex flex-wrap gap-1">
                          {proposal.freelancer?.profile?.skills?.slice(0, 5).map((skill, index) => (
                            <span key={index} className="px-2 py-0.5 text-[9px] text-slate-500 bg-slate-100 dark:bg-slate-800 rounded-md">
                              {skill}
                            </span>
                          ))}
                        </div>

                        {/* Actions */}
                        {currentProject.status === 'open' && (
                          <div className="flex justify-end gap-3 pt-2">
                            <button
                              onClick={() => handleChatInitiate(proposal.freelancer._id)}
                              className="px-4 py-2 border border-slate-250 dark:border-darkBorder hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1.5 transition-colors"
                            >
                              <MessageSquare className="h-3.5 w-3.5" /> Chat
                            </button>
                            <button
                              onClick={() => handleProposalReject(proposal._id)}
                              className="px-4 py-2 hover:bg-rose-50 text-rose-500 rounded-xl text-xs font-bold transition-colors"
                            >
                              Decline
                            </button>
                            <button
                              onClick={() => handleHireCheckout(proposal)}
                              className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-xl text-xs shadow-md transition-all hover:scale-[1.02]"
                            >
                              Hire & Pay Escrow
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar Info Panel */}
        <div className="space-y-8">
          {/* Client profile preview card */}
          <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">About the Client</h3>
            <div className="flex items-center gap-3">
              <img
                src={currentProject.client?.profile?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                alt={currentProject.client?.name}
                className="h-12 w-12 rounded-2xl object-cover ring-2 ring-slate-100 dark:ring-darkBorder"
              />
              <div>
                <h4 className="font-extrabold text-slate-900 dark:text-white">{currentProject.client?.name}</h4>
                <div className="flex items-center gap-1 text-xs text-amber-500 font-bold">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {currentProject.client?.rating || '0.0'} ({currentProject.client?.reviewCount || 0} reviews)
                </div>
              </div>
            </div>

            {currentProject.client?.profile?.bio && (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed italic">
                "{currentProject.client.profile.bio}"
              </p>
            )}

            {/* Direct contact for freelancers */}
            {isFreelancer && (
              <button
                onClick={() => handleChatInitiate(currentProject.client._id)}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-2xl text-xs transition-colors flex items-center justify-center gap-2"
              >
                <MessageSquare className="h-4 w-4 text-emerald-500" />
                Message Client
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mock Credit Card Payment Modal */}
      {paymentModalOpen && paymentData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white dark:bg-darkCard max-w-md w-full border border-slate-200 dark:border-darkBorder rounded-3xl shadow-2xl p-6 relative space-y-6">
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-emerald-500" />
              Razorpay Test Mock Gateway
            </h3>

            <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-darkBorder rounded-2xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Order ID:</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{paymentData.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Freelancer:</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{paymentData.freelancerName}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200/60 dark:border-darkBorder/60 pt-2 text-sm">
                <span className="font-bold text-slate-800 dark:text-white">Amount (INR):</span>
                <span className="font-extrabold text-emerald-500">₹{paymentData.amount.toLocaleString()}</span>
              </div>
            </div>

            <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed">
              This environment is in **Mock Testing Mode**. Click the button below to simulate signature verification success and deposit funds into escrow.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="w-1/3 py-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-400 text-center"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleMockPaymentSuccess}
                disabled={payingLoading}
                className="w-2/3 py-3 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2"
              >
                {payingLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Simulate Success'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetails;
