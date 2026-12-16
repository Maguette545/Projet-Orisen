import Form from 'react-bootstrap/Form'
import '../../styles/signUp.css'
import {Link} from 'react-router-dom'
import { useState, useEffect } from 'react'
import axios from 'axios'

function SignUp() {
   const [users, setUsers] = useState([])
    const [chargement, setChargement] = useState(false)
    const [erreur, setErreur] = useState("") 
   const [nom, setNom] = useState("")
    const [prenom, setPrenom] = useState("")
    const [email, setEmail] = useState("")
   const [motDePasse, setMotDePasse] = useState("")
   const [afficherFormulaire, setAfficherFormulaire] = useState(true)
   const [messageFlash, setMessageFlash] = useState("")

  const creerUtilisateur = async (e) =>{
        e.preventDefault()
        setChargement(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")
            const response = await axios.post(`http://localhost:8080/api/newUser`,
                {nom, prenom, email, motDePasse},
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            setMessageFlash("Compte créé avec succès !");
            setUsers(response.data.user);

            setNom("")
            setPrenom("")
            setEmail("")
            setMotDePasse("")
            
            setAfficherFormulaire(false)
            
        } catch (error) {
            setErreur("Erreur lors de la creation de l'utilisateur")
        }finally{
            setChargement(false)
        }

    }

    useEffect(() => {
    if (messageFlash) {
        const timer = setTimeout(() => {
            setMessageFlash("");
        }, 4000);

        return () => clearTimeout(timer);
    }
}, [messageFlash]);

    return(
      
       <div className="signup-page">
        {messageFlash && (
          <div className="message-flash">
              <span>✓</span>
              {messageFlash}
          </div>
        )}

      <div className="signup-card">

        <div className="signup-header">
          <h2>Créer un compte</h2>
          <p>Rejoignez OriSEN et préparez votre avenir.</p>
        </div>

        <Form className="orisen-signup-form">

          <Form.Group className="signup-group" controlId="formGroupPrenom">
            <Form.Label>Prénom</Form.Label>
            <Form.Control
              type="text"
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              placeholder="Saisissez votre prénom"
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupNom">
            <Form.Label>Nom</Form.Label>
            <Form.Control
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Saisissez votre nom"
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupEmail">
            <Form.Label>Adresse e-mail</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@gmail.com"
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupPassword">
            <Form.Label>Mot de passe</Form.Label>
            <Form.Control
              type="password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              placeholder="Saisissez votre mot de passe"
            />
          </Form.Group>

          <div className="signup-actions">
            <button className="signup-submit" type="submit"
                onClick={creerUtilisateur}
            >
              Créer mon compte
            </button>
          </div>

          <p className="signup-footer">
            Vous avez déjà un compte ?
            <Link to='/login'> Se connecter</Link>
          </p>

        </Form>
      </div>
    </div>
    )
}


export default SignUp