import React from "react";
import {createPortal} from "react-dom";
import {X} from "lucide-react";
import VolunteerProfileForm from "../VolunteerProfileForm.jsx";

export default function IdentityModal({me,onSave,onClose,refereeRequired=false}) {
  return createPortal(<div className="fixed inset-0 z-[150] flex items-stretch justify-center bg-black/40 sm:items-center"><div className="flex max-h-[100dvh] w-full flex-col overflow-hidden bg-white dark:bg-slate-800 sm:max-h-[90dvh] sm:max-w-sm sm:rounded-2xl">
    <div className="flex shrink-0 items-center gap-3 border-b border-slate-200 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] dark:border-slate-700"><h2 className="min-w-0 flex-1 font-bold text-slate-900 dark:text-slate-100">Edit profile</h2><button onClick={onClose} className="shrink-0 rounded-lg p-1 text-slate-400" aria-label="Close edit name"><X size={22}/></button></div>
    <div className="min-h-0 overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"><VolunteerProfileForm me={me} refereeRequired={refereeRequired} onSave={onSave}/></div>
  </div></div>,document.body);
}
