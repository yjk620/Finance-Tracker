//why import our main script through main.jsx???
//App.jsx: defines what the app looks like. (Description)
//main.jsx: takes the description and execute to the browser (Execution)
//mount to browser DOM

//Steps to make scripts go on the browser:
//1. Write code in App.jsx (and other files)
//2. Import App.jsx to main.jsx and render it to the browser
//3. Vite takes main.jsx and bundles it into a single file in dist folder
//4. The bundled file is included in index.html and runs on the browser

//the process of Vite taking in the script and bundling into dist is another distinct step from writing the code
//So for better organization, we separate the code we write (App.jsx) and the code that runs it (main.jsx)

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

//bridge between React and DOM to render our app to the browser
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
