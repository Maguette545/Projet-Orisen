
import Form from 'react-bootstrap/Form'
import '../../styles/signUp.css'
import {Link} from 'react-router-dom'
import { useState, useEffect } from 'react'
import axios from 'axios'

function SignUpEtablis() {
   const [users, setUsers] = useState([])
    const [chargement, setChargement] = useState(false)
    const [erreur, setErreur] = useState("") 
   const [nom, setNom] = useState("")
    const [region, setRegion] = useState("")
    const [email, setEmail] = useState("")
   const [motDePasse, setMotDePasse] = useState("")
   const [adresse, setAdresse] = useState("")
   const [telephone, setTelephone] = useState("")
   const [siteWeb, setSiteWeb] = useState("")
   const [afficherFormulaire, setAfficherFormulaire] = useState(true)
   const [messageFlash, setMessageFlash] = useState("")

  const creerEtablissement = async (e) =>{
        e.preventDefault()
        setChargement(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")
            const response = await axios.post(`http://localhost:8080/api/newEtablis`,
                {nom, region, adresse, telephone, siteWeb, email, motDePasse},
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            setMessageFlash("Compte créé avec succès !");
            setUsers(response.data.user);

            setNom("")
            setRegion("")
            setAdresse("")
            setTelephone("")
            setSiteWeb("")
            setEmail("")
            setMotDePasse("")
            
            setAfficherFormulaire(false)
            
        } catch (error) {
            setErreur("Erreur lors de la creation de l'etablissement")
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

          <Form.Group className="signup-group" controlId="formGroupNom">
            <Form.Label>Nom Etablissement</Form.Label>
            <Form.Control
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupPrenom">
            <Form.Label> La région </Form.Label>
            <Form.Control
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupPrenom">
            <Form.Label> L'adresse</Form.Label>
            <Form.Control
              type="text"
              value={adresse}
              onChange={(e) => setAdresse(e.target.value)}
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupPrenom">
            <Form.Label> Télèphone etablissement</Form.Label>
            <Form.Control
              type="telephone"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupPrenom">
            <Form.Label> SiteWeb</Form.Label>
            <Form.Control
              type="text"
              value={siteWeb}
              onChange={(e) => setSiteWeb(e.target.value)}
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupEmail">
            <Form.Label>Adresse e-mail</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupPassword">
            <Form.Label>Mot de passe</Form.Label>
            <Form.Control
              type="password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
            />
          </Form.Group>

          <div className="signup-actions">
            <button className="signup-submit" type="submit"
                onClick={creerEtablissement}
            >
              Créer mon compte
            </button>
          </div>

          <p className="signup-footer">
            Vous avez déjà un compte ?
            <Link to='/Accueil'> Se connecter</Link>
          </p>

        </Form>
      </div>
    </div>
    )
}


export default SignUpEtablis