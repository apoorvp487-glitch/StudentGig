import React from 'react';

export const CardSkeleton = () => (
  <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-2xl p-6 animate-pulse space-y-4">
    <div className="flex justify-between items-start">
      <div className="space-y-2 flex-1">
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-md w-3/4"></div>
        <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-md w-1/2"></div>
      </div>
      <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded-md w-16"></div>
    </div>
    <div className="space-y-2">
      <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-md w-full"></div>
      <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-md w-5/6"></div>
    </div>
    <div className="flex gap-2 flex-wrap pt-2">
      <div className="h-6 bg-slate-100 dark:bg-slate-800 rounded-full w-14"></div>
      <div className="h-6 bg-slate-100 dark:bg-slate-800 rounded-full w-20"></div>
      <div className="h-6 bg-slate-100 dark:bg-slate-800 rounded-full w-16"></div>
    </div>
    <div className="border-t border-slate-100 dark:border-darkBorder pt-4 flex justify-between items-center">
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-md w-24"></div>
      </div>
      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-md w-16"></div>
    </div>
  </div>
);

export const DashboardStatsSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-2xl p-6 flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-md w-20"></div>
          <div className="h-8 bg-slate-300 dark:bg-slate-600 rounded-md w-12"></div>
        </div>
        <div className="h-12 w-12 rounded-xl bg-slate-200 dark:bg-slate-700"></div>
      </div>
    ))}
  </div>
);

export const ChatSkeleton = () => (
  <div className="flex h-full animate-pulse border border-slate-200 dark:border-darkBorder rounded-2xl overflow-hidden bg-white dark:bg-darkCard">
    <div className="w-80 border-r border-slate-200 dark:border-darkBorder p-4 space-y-4">
      <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 p-2">
            <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-700"></div>
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-md w-2/3"></div>
              <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-md w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
    <div className="flex-1 flex flex-col p-6 space-y-4">
      <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-darkBorder">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-700"></div>
          <div className="space-y-2">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-md w-24"></div>
            <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-md w-16"></div>
          </div>
        </div>
      </div>
      <div className="flex-1 space-y-4 py-8">
        <div className="flex justify-start">
          <div className="h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-tl-none w-1/3"></div>
        </div>
        <div className="flex justify-end">
          <div className="h-16 bg-slate-200 dark:bg-slate-700 rounded-2xl rounded-tr-none w-1/4"></div>
        </div>
        <div className="flex justify-start">
          <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-tl-none w-1/2"></div>
        </div>
      </div>
      <div className="h-12 bg-slate-100 dark:bg-slate-800 rounded-lg"></div>
    </div>
  </div>
);
