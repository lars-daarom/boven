const S=(p,x='')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${p}</svg>`;
export const I={
 kaart:S('<path d="M9 4.6 4.4 6.4a1 1 0 0 0-.6.9v11a.7.7 0 0 0 1 .7L9 17.4l6 2.2 4.6-1.8a1 1 0 0 0 .6-.9v-11a.7.7 0 0 0-1-.7L15 6.8 9 4.6Zm0 0v12.8M15 6.8v12.8"/>'),
 boven:S('<path d="M4.2 16.2a7.9 7.9 0 0 1 15.6 0M8.2 16.6a3.9 3.9 0 0 1 7.6 0"/><circle cx="12" cy="17.6" r="1.5" fill="currentColor" stroke="none"/>'),
 hangar:S('<path d="M3.6 19.2v-7.6a2 2 0 0 1 1.1-1.8l6.4-3.2a2 2 0 0 1 1.8 0l6.4 3.2a2 2 0 0 1 1.1 1.8v7.6M7.4 19.2v-5.4a.9.9 0 0 1 .9-.9h7.4a.9.9 0 0 1 .9.9v5.4M7.6 16h8.8"/>'),
 zoek:S('<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.6 15.6 4.2 4.2"/>','stroke-width="2.1"'),
 plek:S('<path d="M19.6 4.9 13.9 19a.6.6 0 0 1-1.1-.1l-1.6-5.4a.7.7 0 0 0-.5-.5L5.3 11.4a.6.6 0 0 1-.1-1.1L19 4.3a.5.5 0 0 1 .6.6Z"/>'),
 stel:S('<path d="M4 8h7.4M17 8h3M4 16h3M12.6 16H20"/><circle cx="14.2" cy="8" r="2.4"/><circle cx="9.8" cy="16" r="2.4"/>'),
 kruis:S('<path d="m7 7 10 10M17 7 7 17"/>','stroke-width="2.2"'),
 deel:S('<path d="M12 14.6V4.4M8.6 7.6 12 4.2l3.4 3.4M8 10.4H7a1.8 1.8 0 0 0-1.8 1.8v6A1.8 1.8 0 0 0 7 20h10a1.8 1.8 0 0 0 1.8-1.8v-6a1.8 1.8 0 0 0-1.8-1.8h-1"/>'),
 plus:S('<rect x="4.4" y="4.4" width="15.2" height="15.2" rx="4.2"/><path d="M12 8.6v6.8M8.6 12h6.8"/>'),
 terug:S('<path d="M14.4 5.6 8 12l6.4 6.4"/>','stroke-width="2.2"'),verder:S('<path d="m9.6 5.6 6.4 6.4-6.4 6.4"/>','stroke-width="2.2"'),
 cockpit:S('<path d="M4 14.5 6.2 7.6a2 2 0 0 1 1.9-1.4h7.8a2 2 0 0 1 1.9 1.4l2.2 6.9M12 6.2v7.4M3.4 14.6c2.6-.7 5.5-1 8.6-1s6 .3 8.6 1v2.6a1 1 0 0 1-1 1H4.4a1 1 0 0 1-1-1v-2.6Z"/>'),luister:S('<path d="M4.4 14.2V12a7.6 7.6 0 0 1 15.2 0v2.2"/><rect x="3.6" y="13.4" width="4" height="6" rx="1.8"/><rect x="16.4" y="13.4" width="4" height="6" rx="1.8"/>'),wind:S('<path d="M12 19.5V5M6.8 10 12 4.6l5.2 5.4"/>','stroke-width="2.4"'),zon:S('<circle cx="12" cy="12" r="3.8"/><path d="M12 3.6v1.6M12 18.8v1.6M3.6 12h1.6M18.8 12h1.6M6.1 6.1l1.1 1.1M16.8 16.8l1.1 1.1M17.9 6.1l-1.1 1.1M7.2 16.8l-1.1 1.1"/>'),maan:S('<path d="M19.4 14.2A7.8 7.8 0 0 1 9.8 4.6a7.8 7.8 0 1 0 9.6 9.6Z"/>'),
 filter:S('<path d="M4.6 6.6h14.8M7.4 12h9.2M10.2 17.4h3.6"/>','stroke-width="2.1"'),terugkijk:S('<path d="M4.6 12a7.4 7.4 0 1 0 2.4-5.5M4.4 4.4v3.9h3.9M12 8v4.3l2.8 1.7"/>'),pauze:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.4" y="5" width="4" height="14" rx="1.5"/><rect x="13.6" y="5" width="4" height="14" rx="1.5"/></svg>',
 raam:S('<rect x="6" y="3.6" width="12" height="16.8" rx="5.6"/><path d="M6.2 14.2 17.6 11.6M15 12.2l1.3-3.7"/>'),wissel:S('<path d="M4.6 9h13.2M14.6 5.6 18 9l-3.4 3.4M19.4 15.6H6.2M9.4 12.4 6 15.6 9.4 19"/>'),
 storm:S('<path d="M3.6 9.2h10.2a2.6 2.6 0 1 0-2.5-3.4M3.6 13h14.4a2.7 2.7 0 1 1-2.6 3.5M3.6 16.8h7a2.1 2.1 0 1 1-2 2.7"/>'),
 speel:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.6v12.8a1 1 0 0 0 1.5.9l10.2-6.4a1 1 0 0 0 0-1.7L9.5 4.7A1 1 0 0 0 8 5.6Z"/></svg>',stop:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2.4"/></svg>',
 vlieg:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 12c0 .9-1.2 1.6-2.6 1.6h-4.3l-4 6.3c-.2.3-.5.5-.9.5H8.5c-.4 0-.6-.4-.5-.7l1.9-6.1H6.2l-1.6 2a.8.8 0 0 1-.6.3H3c-.4 0-.6-.3-.5-.7L3.4 12l-.9-3.2c-.1-.4.1-.7.5-.7h1c.2 0 .5.1.6.3l1.6 2h3.7L8 4.3c-.1-.3.1-.7.5-.7h1.3c.4 0 .7.2.9.5l4 6.3H19c1.4 0 2.6.7 2.6 1.6Z"/></svg>',
 noord:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4 15.2 12H8.8L12 3.4Z" fill="var(--accent)"/><path d="M12 20.6 8.8 12h6.4L12 20.6Z" fill="currentColor" opacity=".45"/></svg>'};
