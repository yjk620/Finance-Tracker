//configuration for ESlint: a tool that check for erros and style errors
//ESlint does not konw anything about React or browsers, so make it suitable for this porject which uses react and runs in a browser

import js from '@eslint/js'; //import ESlint's JS rules
import globals from 'globals'; //import global variables for browsers
import reactHooks from 'eslint-plugin-react-hooks'; //import React hooks rules
import reactRefresh from 'eslint-plugin-react-refresh'; //import rules for FastRefresh
import { defineConfig, globalIgnores } from 'eslint/config'; //import functions to ignore desired files

export default defineConfig([
  globalIgnores(['dist']), //tell ESlint to ignore the dist folder which is generated and not part of our source code
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended, //turns on ESlint's built in functionalities in JS errors
      reactHooks.configs.flat.recommended, //adds detecttion for React Hooks errors/rules
      reactRefresh.configs.vite,
      //during a Fast Refresh (a process that updates modified components without a full reload)
      //Only React components can be exported
      //So this plugin checks that only React components are being exported during Fast Refresh and detects if not
    ],
    languageOptions: {
      globals: globals.browser, //tell ESlint global variables are not errors
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
]);
