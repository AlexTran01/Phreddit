// ************** THIS IS YOUR APP'S ENTRY POINT. CHANGE THIS FILE AS NEEDED. **************
// ************** DEFINE YOUR REACT COMPONENTS in ./components directory **************
import './stylesheets/App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Phreddit from './components/phreddit.js'
import WelcomePage from './components/WelcomePage.jsx';
import AppPage from './AppPage.jsx';
import SignUpPage from './components/SignupPage.jsx';

function App() {
  return (

    <Router>
      <Routes>
        <Route path="/" element={<WelcomePage/>} />    {/* Welcome page at / */}
        <Route path="/signup" element={<SignUpPage/>}/>
        <Route path="/appPage" element={<AppPage/>} /> {/* Login page at / */}
      </Routes>
    </Router>
    

  );
}

export default App;
