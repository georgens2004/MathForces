import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';

import App from './components/App';
import { store, persistor } from './redux/store';
import { PersistGate } from 'redux-persist/integration/react';

import logoPng from './media/logo.png';

const link = document.createElement('link');
link.rel = 'icon';
link.href = logoPng;
document.head.appendChild(link);

const root = createRoot(document.getElementById('root'));
root.render(
    <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
            <BrowserRouter>
                <App />
            </BrowserRouter>
        </PersistGate>
    </Provider>
);
