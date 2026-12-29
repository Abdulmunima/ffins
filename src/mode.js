// Is this the demo? It opens at /demo and lasts until the tab is closed.
export const KEY = 'ffins-demo-4', store = sessionStorage;
if (location.pathname === '/demo' || new URLSearchParams(location.search).has('demo')) { if (!store.getItem(KEY)) store.setItem(KEY, '{}'); if (location.pathname === '/demo') history.replaceState(null, '', '/'); }
export const inDemo = !!store.getItem(KEY);
export const leaveDemo = () => { store.removeItem(KEY); location.href = '/' };
