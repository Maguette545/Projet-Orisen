import Form from 'react-bootstrap/Form';
import '../../styles/login.css'
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link} from 'react-router-dom'
import axios from 'axios'

function Login() {

   const {connexion} = useAuth()

  const [email, setEmail] = useState("")
  const [motDePasse, setMotDePasse] = useState("")
  const [erreur, setErreur] = useState("")

  const navigate = useNavigate();

  const handleConnexion = async  (e) => {
        e.preventDefault()

    try {
        console.log("Début de la requête Axios");
          const config = { email, motDePasse }

          const routes = [
            {URL:"/admin", role:"admin"},
            {URL:"/utilisateur", role:"utilisateur"}
          ]
          let connexionReussie = false

          for (const route of routes) {
            try {
              const response = await axios.post( `http://localhost:8080/api/connexion${route.URL}`, config)

          console.log("Connexion réussie", response.data);
          console.log("Token reçu :", response.data.token);

          // À adapter à la structure réelle de ta réponse
            if (response.data.token) {

            localStorage.setItem("token", response.data.token);
            
            localStorage.setItem( "user", JSON.stringify(response.data.User) );

            connexion(response.data.User)

console.log("Informations utilisateur :", response.data.User);

              connexionReussie = true

            if (route.role === "admin") {
              navigate("/dashboardAdmin");
            } else if (route.role === "utilisateur") {
              navigate("/dashboardUsers");
            } else {
              navigate("/");
            }
            break
        }
        
            } catch (error) {
              continue;
            }
          }

          if (!connexionReussie) {
            setErreur("Email ou mot de passe incorrect.");
        }
          
        } catch (error) {
          console.error("Erreur Axios :", error);
            console.error(
                "Erreur de connexion :",
                error.response?.data?.message || error.message
            );
        }
      
  }
  return(
    <div className='page-login'>
      <Form onSubmit={handleConnexion} className="orisen-login-form" >
      <Form.Group className="login-group" controlId="formGroupEmail">
        <Form.Label>Adresse e-mail</Form.Label>
        <Form.Control
          type="email"
          placeholder="exemple@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Form.Group>
      <Form.Group className="login-group" controlId="formGroupPassword">
        <Form.Label>Mot de passe</Form.Label>
        <Form.Control
          type="password"
          placeholder="Saisissez votre mot de passe"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
        />
      </Form.Group>
      <div className="login-actions">
        <button type="submit" className="login-submit">
          Se connecter
        </button>
        <Link to='/motDePasseOublie'  className="login-forgot" >
          Mot de passe oublié ?
        </Link>
      </div>
    </Form>
  </div>
  );
}

export default Login