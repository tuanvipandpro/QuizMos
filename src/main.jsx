import React from 'react';
import ReactDOM from 'react-dom/client';
import AppRoot from './AppRoot';

import { registerOffline } from './services/offlineBanks';
registerOffline()?.catch(() => {});

ReactDOM.createRoot(document.getElementById('app')).render(<AppRoot />);
