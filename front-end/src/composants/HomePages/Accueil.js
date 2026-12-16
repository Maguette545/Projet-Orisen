import Card from 'react-bootstrap/Card';
import { Compass, BriefcaseBusiness, GraduationCap } from 'lucide-react';
import banniere from '../../images/Ban.png'
import '../../styles/accueil.css'
import '../../styles/accueilCard.css'
import {Link} from 'react-router-dom'

function Accueil() {
    return(
        <>
    <section className="orisen-hero">
        <img
            src={banniere}
            alt="Étudiante préparant son avenir"
            className="hero-image"
        />
        <div className="hero-overlay"></div>

        <div className="hero-content">
            <span className="hero-label">
                TON ORIENTATION, TON AVENIR
            </span>

            <h1 className="hero-titre">
                Ton avenir commence 
                <br />
                par le <span>bon choix.</span>
            </h1>
            <p className="hero-text">
                Découvre les métiers, explore les formations
                et trouve ta voie après le bac.
            </p>

            <Link className="hero-btn" to="/Secteur">
                Découvrir les métiers
                <span>→</span>
            </Link>
        </div>
    </section>
   
    <section className="orisen-cards">

        <Card className="head-card">
            <div className="card-icon">
                <Compass size={90} />
            </div>

            <Card.Body className="body-card">
                <Card.Title className="card-title">
                    Découvrir les secteurs
                </Card.Title>

                <Card.Text className="card-text">
                    Explore différents domaines professionnels
                    et découvre les possibilités qu'ils offrent.
                </Card.Text>

                <Link className="card-button" to="/Secteur">
                    <span>→</span>
                </Link>
            </Card.Body>
        </Card>

        <Card className="head-card">
            <div className="card-icon">
                <BriefcaseBusiness size={90} />
            </div>

            <Card.Body className="body-card">
                <Card.Title className="card-title">
                    Comprendre les métiers
                </Card.Title>

                <Card.Text className="card-text">
                    Découvre les missions, les compétences
                    et les débouchés des différents métiers.
                </Card.Text>

                <Link className="card-button" to="/Secteur">
                    <span>→</span>
                </Link>
            </Card.Body>
        </Card>

        <Card className="head-card">
            <div className="card-icon">
                <GraduationCap size={90} />
            </div>

            <Card.Body className="body-card">
                <Card.Title className="card-title">
                    Explorer les formations
                </Card.Title>

                <Card.Text className="card-text">
                    Identifie les formations et les établissements
                    pour construire ton parcours.
                </Card.Text>

                <Link className="card-button" to="/Etablissement">
                    <span>→</span>
                </Link>
            </Card.Body>
        </Card>

    </section>

        </>
    )
}


export default Accueil;