

## Getting Started

1. Import `../Backend/database/ems_database.sql` in phpMyAdmin.
2. Start the backend: `cd ../Backend && npm install && npm start`.
3. Start the frontend: `npm install && npm run dev`.
4. Open `http://localhost:5173`, register an HR account or log in with the
   demo account documented in `../Backend/README.md`.

`src/api/axios.js` sends requests to `VITE_API_URL` (default
`http://localhost:5000/api`) with credentials, so the HTTP-only session cookie
is used automatically. No passwords or session ids are stored in localStorage.

## Project Structure

```
src/
  api/          Axios instance for backend requests
  components/   Sidebar, forms, dialogs, layout pieces
  context/      Shared app state, authentication and API calls
  pages/        Route pages
  constants.js  Display/date helpers
  App.jsx
  main.jsx
  index.css
```
