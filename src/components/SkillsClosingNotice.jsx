import React from 'react';
import {skillsClosingNotice} from '../skillsQueueClosing.js';
export default function SkillsClosingNotice({value,clock,dark=false}) {
 const notice=skillsClosingNotice(value,clock);if(!notice)return null;
 return <aside aria-label="Skills closing notice" className={`rounded-2xl border p-4 sm:p-6 ${dark?'border-amber-400 bg-amber-950 text-amber-100':'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-600 dark:bg-amber-950 dark:text-amber-100'}`}>
  <p className={`${dark?'text-2xl sm:text-3xl':'text-lg'} font-bold`}>{notice.closed?'Skills line closed to new teams':`Skills line closes ${notice.when}`}</p>
  <p className="mt-2">{notice.closed?`Entry to the skills line closed ${notice.when}. Teams already in line can continue to be called.`:'Please join the line before the closing time. Teams already in line can continue to be called afterward.'}</p>
 </aside>;
}
