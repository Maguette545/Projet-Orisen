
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
   const [formation, setFormation] = useState("")
   const [description, setDescription] = useState("")
   const [logo, setLogo] = useState(null)
   const [justificatifs, setJustificatifs] = useState(null)
   const [confirmationMotDePasse, SetConfirmationMotDePasse] = useState("")
   const [afficherFormulaire, setAfficherFormulaire] = useState(true)
   const [messageFlash, setMessageFlash] = useState("")

  const creerEtablissement = async (e) =>{
        e.preventDefault()
        setChargement(true)
        setErreur("")
        if (motDePasse !== confirmationMotDePasse) {
          setErreur("Les mots de passe ne correspondent pas")
          setChargement(false)
          return
        }
        if (!justificatifs) {
          setErreur("Veuiller joindre un justificatif")
          setChargement(false)
          return
        }
        try {
            const donnees = new FormData()
            donnees.append("nom", nom)
            donnees.append("region", region)
            donnees.append("adresse", adresse)
            donnees.append("telephone", telephone)
            donnees.append("siteWeb", siteWeb)
            donnees.append("email", email)
            donnees.append("motDePasse", motDePasse)
            donnees.append("description", description)
            donnees.append("formation", formation)
            if (logo) {
              donnees.append("logo", logo)
            }
            donnees.append("justificatifs", justificatifs)

            const response = await axios.post(`http://localhost:8080/api/newEtablis`, 
              donnees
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
            setFormation("")
            setDescription("")
            setLogo(null)
            setJustificatifs(null)
            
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

        <Form className="orisen-signup-form" onSubmit={creerEtablissement} >

          <Form.Group className="signup-group" controlId="formGroupNom">
            <Form.Label>Nom Etablissement</Form.Label>
            <Form.Control
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupPrenom">
            <Form.Label> La région </Form.Label>
            <Form.Control
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupPrenom">
            <Form.Label> L'adresse</Form.Label>
            <Form.Control
              type="text"
              value={adresse}
              onChange={(e) => setAdresse(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupPrenom">
            <Form.Label> Télèphone etablissement</Form.Label>
            <Form.Control
              type="tel"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupPrenom">
            <Form.Label> SiteWeb</Form.Label>
            <Form.Control
              type="text"
              value={siteWeb}
              onChange={(e) => setSiteWeb(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupEmail">
            <Form.Label>Adresse e-mail</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupPassword">
            <Form.Label>Mot de passe</Form.Label>
            <Form.Control
              type="password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupPassword">
            <Form.Label>Confirmé mot de passe</Form.Label>
            <Form.Control
              type="password"
              value={confirmationMotDePasse}
              onChange={(e) => SetConfirmationMotDePasse(e.target.value)}
              required
            />
          </Form.Group>


          <Form.Group className="signup-group">
            <Form.Label>Description de l'etablissement</Form.Label>
            <Form.Control
              as={'textarea'}
              rows={10}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="signup-group">
            <Form.Label>Formations proposées</Form.Label>
            <Form.Control
              as={'textarea'}
              rows={30}
              value={formation}
              onChange={(e) => setFormation(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="signup-group">
            <Form.Label>Logo de l'établissement</Form.Label>
            <Form.Control
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setLogo(e.target.files[0])}
                required
            />
            <Form.Text muted>
                Formats acceptés : PNG, JPG et WebP.
            </Form.Text>
          </Form.Group>

          <Form.Group className="signup-group">
            <Form.Label>Document justificatif d'accréditation</Form.Label>
            <Form.Control
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setJustificatifs(e.target.files[0])}
                required
            />
            <Form.Text muted>
                Joignez un document officiel au format PDF ou image.
            </Form.Text>
          </Form.Group>


          <div className="signup-actions">
            <button className="signup-submit" type="submit"
                disabled={chargement}
            >
              {chargement ? "Création en cour" : "Créer mon compte"}
            </button>
          </div>

          <p className="signup-footer">
            Vous avez déjà un compte ?
            <Link to='/loginEtablis'> Se connecter</Link>
          </p>

        </Form>
      </div> 
      
    </div>
    )
}


export default SignUpEtablis