 import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';

function Etablissement(props) {
    return(
    <>
    <Card style={{ width: '18rem' }}>
      <Card.Img variant="top" src={props.logo} />
      <Card.Body>
        <Card.Title> {props.nom} </Card.Title>
        <Card.Text> {props.description} </Card.Text>
        <Card.Text> {props.region} </Card.Text>
        <Card.Text> {props.adresse} </Card.Text>
        <Card.Text> {props.telephone} </Card.Text>
        <Card.Text> {props.siteWeb} </Card.Text>
        <Button variant="primary">Go somewhere</Button>
      </Card.Body>
    </Card>
    </>
  );
}


export default Etablissement;