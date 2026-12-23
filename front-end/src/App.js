import { AuthProvider } from "./context/AuthContext";

import Footer from "./composants/footer";
import Navbar from "./composants/navBar";

import Secteur from './composants/HomePages/Secteur';
import Metier from "./composants/HomePages/Metier";
import Annonce from './composants/HomePages/Annonce';
import Accueil from './composants/HomePages/Accueil';
import Etablissement from './composants/HomePages/Etablissement';
import Login from './composants/HomePages/login'
import SignUp from './composants/HomePages/signUp'
import Signal from "./composants/HomePages/signal";
import SignUpEtablis from "./composants/HomePages/signUpEtablis";
import LoginEtablis from "./composants/HomePages/loginEtablis";
import Dashboardadmin from './Dashboard/dashboardAdmin'
import DashboardEtablis from "./Dashboard/dashboardEtablis";
import DashboardUser from "./Dashboard/dashboardUsers";
import MotDePasseOublie from "./composants/motDePasseOublie";
import ReinitialisePassWord from "./composants/reinitialisePassword";

import { BrowserRouter, Route, Routes, Outlet } from "react-router-dom";


function LayoutPulic() {
  return(
      <>
       <Navbar/>
          <main>
            <Outlet/>
          </main>
       <Footer/>
      </>
  )
}

function App() {
  return (
    <div>
      <AuthProvider>
      <BrowserRouter>
        
          <Routes>
            <Route element={<LayoutPulic/>} >
              <Route path='/' element={<Accueil/>} />
              <Route path='/Secteur' element={<Secteur/>} />
              <Route path='/Metier/:idMetier' element={<Metier/>} />
              <Route path='/Annonce' element={<Annonce/>} />
              <Route path='/Etablissement' element={<Etablissement/>} />
              <Route path='/login' element={<Login/>} />
              <Route path='/loginEtablis' element={<LoginEtablis/>} />
              <Route path='/signUp' element={<SignUp/>} />
              <Route path='/signal' element={<Signal/>} />
              <Route path='/signUpEtablis' element={<SignUpEtablis/>} />
              <Route path='/motDePasseOublie' element={<MotDePasseOublie/>} />
              <Route path='/réinitialisePassword' element={<ReinitialisePassWord/>} />
            </Route>

            <Route path='/dashboardAdmin' element={<Dashboardadmin/>} />
            <Route path='/dashboardUsers' element={< DashboardUser/>} />
            <Route path='/dashboardEtablis' element={<DashboardEtablis/>} />
        </Routes>
       
      </BrowserRouter>
      </AuthProvider>
    </div>
  );
}




export default App;
