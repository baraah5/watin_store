const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const HeartIcon = (p) => (<svg {...base} {...p}><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.7 7.8 3.6 5 6.6 5c1.8 0 3.2.9 4 2.2l1.4 2 1.4-2C14.2 5.9 15.6 5 17.4 5c3 0 4.9 2.8 3.8 6.1-1.7 4.8-9.2 9.4-9.2 9.4z" /></svg>);
export const SearchIcon = (p) => (<svg {...base} {...p}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></svg>);
export const SlidersIcon = (p) => (<svg {...base} {...p}><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></svg>);
export const GlobeIcon = (p) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></svg>);
export const ChevronIcon = (p) => (<svg {...base} {...p}><path d="M15 5l-7 7 7 7" /></svg>); // points toward "start" in LTR
export const CheckIcon = (p) => (<svg {...base} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>);
export const PlusIcon = (p) => (<svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const MinusIcon = (p) => (<svg {...base} {...p}><path d="M5 12h14" /></svg>);
export const BagIcon = (p) => (<svg {...base} {...p}><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6.5a3 3 0 016 0V8" /></svg>);
export const HangerIcon = (p) => (<svg {...base} strokeWidth={1.4} {...p}><path d="M12 7.5a2 2 0 10-2-2" /><path d="M12 7.5v2.2L3.6 15.4a1.6 1.6 0 00.9 2.9h15a1.6 1.6 0 00.9-2.9L12 9.7" /></svg>);
export const PhoneIcon = (p) => (<svg {...base} {...p}><path d="M5 4h3.5l1.5 4-2 1.3a11 11 0 005.7 5.7L15 13l4 1.5V18a2 2 0 01-2 2A13 13 0 013 6a2 2 0 012-2z" /></svg>);

export const TrashIcon = (p) => (<svg {...base} {...p}><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" /></svg>);