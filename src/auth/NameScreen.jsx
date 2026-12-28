import React from "react";
import VolunteerProfileForm from "../components/VolunteerProfileForm.jsx";

export default function NameScreen({onIdentity,me,refereeRequired=false}) {
  return <div className="min-h-[100dvh] overflow-y-auto bg-slate-100 dark:bg-slate-700 grid place-items-start sm:place-items-center p-4 sm:p-6 font-sans"><div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
    <div className="mb-1 flex items-center gap-2"><img src="/refos-logo.svg" alt="" className="h-6 w-6 object-contain"/><span className="text-xs font-semibold uppercase tracking-wide text-slate-400">REF-OS</span></div>
    <h1 className="mb-4 text-lg font-bold text-slate-900 dark:text-slate-100">Set up your profile</h1>
    <VolunteerProfileForm me={me} refereeRequired={refereeRequired} onSave={onIdentity} submitLabel="Start logging"/>
  </div></div>;
}
