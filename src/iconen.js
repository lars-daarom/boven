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
 vlieg:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 12c0 .9-1.2 1.6-2.6 1.6h-4.3l-4 6.3c-.2.3-.5.5-.9.5H8.5c-.4 0-.6-.4-.5-.7l1.9-6.1H6.2l-1.6 2a.8.8 0 0 1-.6.3H3c-.4 0-.6-.3-.5-.7L3.4 12l-.9-3.2c-.1-.4.1-.7.5-.7h1c.2 0 .5.1.6.3l1.6 2h3.7L8 4.3c-.1-.3.1-.7.5-.7h1.3c.4 0 .7.2.9.5l4 6.3H19c1.4 0 2.6.7 2.6 1.6Z"/></svg>',
 noord:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4 15.2 12H8.8L12 3.4Z" fill="var(--accent)"/><path d="M12 20.6 8.8 12h6.4L12 20.6Z" fill="currentColor" opacity=".45"/></svg>'};
