import Form from 'react-bootstrap/Form'
import '../../styles/signUp.css'
import {Link} from 'react-router-dom'
import { useState, useEffect } from 'react'
import axios from 'axios'

function Signal() {
   const [signal, setSignal] = useState([])
    const [chargement, setChargement] = useState(false)
    const [erreur, setErreur] = useState("") 
    const [description, setDescription] = useState("")
    const [email, setEmail] = useState("")
   const [afficherFormulaire, setAfficherFormulaire] = useState(true)
   const [messageFlash, setMessageFlash] = useState("")

  const creerSignal = async (e) =>{
        e.preventDefault()
        setChargement(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")
            const response = await axios.post(`http://localhost:8080/api/newSignal`,
                {email, description},
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            setMessageFlash(" Le signalement est envoyé avec succès !");
            setSignal(response.data.signal);

            setEmail("")
            setDescription("")
            
            setAfficherFormulaire(false)
            
        } catch (error) {
            setErreur("Erreur lors de la creation du signal")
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
          <p>Rejoignez OriSEN et préparez votre avenir.</p>
        </div>

        <Form className="orisen-signup-form">

          <Form.Group className="signup-group" controlId="formGroupEmail">

            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@gmail.com"
            />
          </Form.Group>

          <Form.Group className="signup-group" controlId="formGroupPassword">
            <Form.Control
              as ="textarea"
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Saisissez le motif"
            />
          </Form.Group>

          <div className="signup-actions">
            <button className="signup-submit" type="submit"
                onClick={creerSignal}
            >
              Soumettre
            </button>
          </div>

        </Form>
      </div>
    </div>
    )
}


export default Signal