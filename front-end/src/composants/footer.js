import logoComplet from '../images/logoCB.jpeg' 
import '../styles/footer.css'

import {Link} from 'react-router-dom'


function Footer() {
    return (
        <footer className="orisen-footer">

            <div className="footer-main">

                {/* Identité OriSEN */}
                <div className="footer-brand">
                    <img src={logoComplet} alt="Logo OriSEN" />
                </div>

                {/* Navigation */}
                <div className="footer-column">
                    <h3>Navigation</h3>

                    <Link to="/">Accueil</Link>
                    <Link to="/Secteur">Secteurs & Métiers</Link>
                    <Link to="/Annonce">Annonces & Concours</Link>
                    <Link to="/Etablissement">Établissements</Link>
                </div>

                {/* Autres liens */}
                <div className="footer-column">
                    <h3>Autres liens</h3>

                    <Link to="/signal">Faire un signalement</Link>
                    <Link to="/signUpEtablis">Intégrer mon etablissement</Link>
                </div>

            </div>

            {/* Bas du footer */}
            <div className="footer-bottom">
                <p>© 2026 OriSEN — Tous droits réservés.</p>
            </div>

        </footer>
    );
}

export default Footer;
