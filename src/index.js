import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import * as serviceWorker from './serviceWorker';
import WinnerImagesGallery from './components/WinnerImagesGallery';
import PersonProfile from './components/PersonProfile';
import SiteLayout from './components/SiteLayout';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

const rootEl = document.getElementById('root');

ReactDOM.render(
  <BrowserRouter>
    <SiteLayout>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/winner-images" element={<WinnerImagesGallery />} />
        <Route path="/profile/:person" element={<PersonProfile />} />
      </Routes>
    </SiteLayout>
  </BrowserRouter>,
  rootEl,
);

serviceWorker.unregister();
