import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProjects } from '../features/projectSlice';
import { CardSkeleton } from '../components/common/Skeletons';
import { Link } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, ArrowUpDown, Calendar, DollarSign, Award, Star } from 'lucide-react';

const Marketplace = () => {
  const dispatch = useDispatch();

  const { projects, loading, pages, total } = useSelector((state) => state.projects);

  // Search & Filter state variables
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [skills, setSkills] = useState('');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // State to toggle mobile filters panel
  const [filtersOpen, setFiltersOpen] = useState(false);

  const loadProjects = () => {
    dispatch(
      fetchProjects({
        search,
        category,
        skills,
        minBudget,
        maxBudget,
        sortBy,
        order,
        page,
        limit: 6,
      })
    );
  };

  useEffect(() => {
    loadProjects();
  }, [category, sortBy, order, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadProjects();
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('');
    setSkills('');
    setMinBudget('');
    setMaxBudget('');
    setSortBy('createdAt');
    setOrder('desc');
    setPage(1);
    dispatch(fetchProjects({ page: 1, limit: 6 }));
  };

  const categories = ['Development', 'Design', 'Content Writing', 'Marketing', 'Video Editing', 'Translation'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Project Marketplace</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Discover open student freelancing contracts ({total} gigs available)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Sidebar filters (Desktop only) */}
        <div className="hidden lg:block bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 space-y-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Filter className="h-4 w-4 text-emerald-500" />
              Filter By
            </h3>
            <button
              onClick={handleClearFilters}
              className="text-xs font-semibold text-slate-405 hover:text-emerald-555 transition-colors"
            >
              Reset All
            </button>
          </div>

          {/* Category Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Category</label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Skills Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Required Skills</label>
            <input
              type="text"
              placeholder="e.g. React, Python"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <p className="text-[10px] text-slate-400">Comma-separated values</p>
          </div>

          {/* Budget Range */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Budget Range (₹)</label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minBudget}
                onChange={(e) => setMinBudget(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <button
            onClick={() => {
              setPage(1);
              loadProjects();
            }}
            className="w-full py-2.5 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-primary-500/10"
          >
            Apply Filters
          </button>
        </div>

        {/* Listings Section */}
        <div className="lg:col-span-3 space-y-6">
          {/* Search, Sorting headers */}
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-2xl p-4 shadow-sm">
            <form onSubmit={handleSearchSubmit} className="flex-1 w-full relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search gigs by keywords, technologies..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm"
              />
            </form>

            <div className="flex items-center gap-2 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0">
              <ArrowUpDown className="h-4 w-4 text-slate-400" />
              <select
                value={`${sortBy}-${order}`}
                onChange={(e) => {
                  const [field, dir] = e.target.value.split('-');
                  setSortBy(field);
                  setOrder(dir);
                  setPage(1);
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 text-xs focus:outline-none"
              >
                <option value="createdAt-desc">Newest First</option>
                <option value="budget-desc">Budget: High to Low</option>
                <option value="budget-asc">Budget: Low to High</option>
                <option value="deadline-asc">Urgent (Nearest Deadline)</option>
              </select>

              <button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className="lg:hidden p-2 border border-slate-200 dark:border-darkBorder rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <SlidersHorizontal className="h-4 w-4 text-slate-550" />
              </button>
            </div>
          </div>

          {/* Mobile filters drawer */}
          {filtersOpen && (
            <div className="lg:hidden bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-2xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-700 dark:text-slate-200">Filters</span>
                <button onClick={handleClearFilters} className="text-xs font-semibold text-emerald-500">Reset</button>
              </div>

              {/* Mobile Inputs... */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-450 uppercase">Category</span>
                  <select
                    value={category}
                    onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs dark:bg-slate-950"
                  >
                    <option value="">All</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-450 uppercase">Skills</span>
                  <input
                    type="text"
                    value={skills}
                    placeholder="React, etc."
                    onChange={(e) => setSkills(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs dark:bg-slate-950"
                  />
                </div>
              </div>
              <button
                onClick={() => { setFiltersOpen(false); setPage(1); loadProjects(); }}
                className="w-full py-2 bg-primary-500 text-white rounded-lg text-xs font-bold"
              >
                Apply Filters
              </button>
            </div>
          )}

          {/* Projects Listing Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl space-y-4">
              <Filter className="h-12 w-12 text-slate-300 mx-auto" />
              <p className="text-slate-500 dark:text-slate-400 font-medium">No open gigs matching your filters.</p>
              <button onClick={handleClearFilters} className="px-4 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((project) => {
                const daysLeft = Math.ceil((new Date(project.deadline) - new Date()) / (1000 * 60 * 60 * 24));
                return (
                  <div
                    key={project._id}
                    className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl p-6 flex flex-col justify-between gap-6 hover:shadow-xl hover:border-emerald-500/20 dark:hover:border-emerald-500/20 transition-all group"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-start gap-4">
                        <span className="px-2.5 py-1 text-[10px] font-bold text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-950 rounded-lg">
                          {project.category}
                        </span>
                        <span className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center">
                          ₹{project.budget.toLocaleString()}
                        </span>
                      </div>

                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight group-hover:text-emerald-500 transition-colors">
                        {project.title}
                      </h3>

                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                        {project.description}
                      </p>
                    </div>

                    <div className="space-y-4">
                      {/* Skills */}
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {project.skillsRequired.map((skill, index) => (
                          <span
                            key={index}
                            className="px-2 py-0.5 text-[9px] font-bold text-slate-600 dark:text-slate-350 bg-slate-100 dark:bg-slate-800 rounded-md"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      <div className="border-t border-slate-100 dark:border-darkBorder/60 pt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        {/* Client details */}
                        <div className="flex items-center gap-2">
                          <img
                            src={project.client?.profile?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&q=80'}
                            alt="Client avatar"
                            className="h-6 w-6 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-darkBorder"
                          />
                          <div>
                            <span className="font-bold text-slate-800 dark:text-slate-200 block truncate max-w-[80px]">
                              {project.client?.name}
                            </span>
                            <span className="text-[10px] text-amber-500 font-bold flex items-center gap-0.5">
                              <Star className="h-3 w-3 fill-current" />
                              {project.client?.rating || '0.0'}
                            </span>
                          </div>
                        </div>

                        {/* Deadline */}
                        <span className={`text-[10px] font-semibold flex items-center gap-1 ${daysLeft <= 3 ? 'text-rose-500 animate-pulse' : 'text-slate-400'}`}>
                          <Calendar className="h-3.5 w-3.5" />
                          {daysLeft > 0 ? `${daysLeft} days left` : 'Expired'}
                        </span>

                        <Link
                          to={`/projects/${project._id}`}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-primary-500 hover:text-white dark:bg-slate-800 dark:hover:bg-primary-500 font-bold text-slate-700 dark:text-slate-200 rounded-xl transition-all hover:scale-[1.03]"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controllers */}
          {pages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-6">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-4 py-2 border border-slate-200 dark:border-darkBorder rounded-xl text-xs font-bold dark:text-slate-350 disabled:opacity-40 transition-colors"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500 font-semibold">
                Page {page} of {pages}
              </span>
              <button
                disabled={page === pages}
                onClick={() => setPage((p) => p + 1)}
                className="px-4 py-2 border border-slate-200 dark:border-darkBorder rounded-xl text-xs font-bold dark:text-slate-350 disabled:opacity-40 transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Marketplace;
