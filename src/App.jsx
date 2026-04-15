import React, { useState, useEffect } from 'react';
import { flowers } from './data/flowers';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable'; // Importe-le comme ça
import './App.css';

// Composant pour l'animation des pétales
const CherryBlossoms = () => {
  return (
    <div className="cherry-container">
      {[...Array(15)].map((_, i) => (
        <div key={i} className="petal" style={{
          left: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 5}s`,
          animationDuration: `${5 + Math.random() * 5}s`
        }}>🌸</div>
      ))}
    </div>
  );
};

function App() {
  const [cart, setCart] = useState([]);
  const [view, setView] = useState('shop');
  const [customer, setCustomer] = useState({ name: '', email: '', address: '' });

  const addToCart = (flower) => {
    setCart([...cart, flower]);
    alert(`${flower.name} a été ajouté au panier !`);
  };

const generatePDF = async () => {
    // 1. Vérification
    if (!customer.name || !customer.email || !customer.address || cart.length === 0) {
      alert("Veuillez remplir vos coordonnées et ajouter des fleurs au panier.");
      return;
    }

    try {
      const doc = new jsPDF();
      const total = cart.reduce((acc, curr) => acc + curr.price, 0);

      // --- DESIGN DU PDF ---
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(40, 167, 69); 
      doc.text("DEMETER", 105, 20, { align: "center" });
      
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text("Votre messager floral - Antananarivo, Madagascar", 105, 27, { align: "center" });

      doc.setDrawColor(200);
      doc.line(20, 35, 190, 35); 

      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text(`Nom : ${customer.name}`, 20, 52);
      doc.text(`Email : ${customer.email}`, 20, 59);
      doc.text(`Adresse : ${customer.address}`, 20, 66);

      // 2. CRÉATION DE LA VARIABLE (C'est ce qui manquait !)
      const tableRows = cart.map(item => [item.name, "1", `${item.price} Ar`]);

      // 3. APPEL DU TABLEAU (Syntaxe corrigée)
      autoTable(doc, {
        startY: 75,
        head: [['Produit', 'Quantité', 'Prix Unitaire']],
        body: tableRows,
        theme: 'grid',
        headStyles: { fillColor: [40, 167, 69], halign: 'center' },
      });

      // 4. SAUVEGARDE ET ENVOI
      doc.save(`Facture_Demeter_${customer.name.replace(/\s+/g, '_')}.pdf`);

      await fetch('http://localhost:5000/send-mail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_name: customer.name,
          user_email: customer.email,
          user_address: customer.address
        }),
      });

      alert("Succès ! La facture est téléchargée et le mail est envoyé.");

    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur lors de la génération. Vérifie la console.");
    }
  };

  return (
    <div style={{ backgroundColor: '#f9f9f9', minHeight: '100vh', position: 'relative', overflowX: 'hidden' }}>
      <CherryBlossoms />
      
      {/* NAVBAR STYLE BAKKER */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top py-3 shadow-sm">
        <div className="container">
          <a className="navbar-brand fw-bold text-success fs-2" href="#" onClick={() => setView('shop')} style={{ fontFamily: 'Georgia, serif' }}>
            Demeter
          </a>
          <button className="btn btn-outline-dark rounded-pill px-4 position-relative" onClick={() => setView('cart')}>
            Panier {cart.length > 0 && <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">{cart.length}</span>}
          </button>
        </div>
      </nav>

      {view === 'shop' ? (
        <>
          {/* HERO SLIDER */}
          <div className="container mt-4">
            <div className="carousel slide shadow-sm rounded-5 overflow-hidden">
              <div className="carousel-inner">
                <div className="carousel-item active" style={{ height: '450px' }}>
                  <img src="https://images.unsplash.com/photo-1526344966-89049886b28d?w=1200&auto=format&fit=crop" className="d-block w-100 h-100 object-fit-cover" alt="Hero" />
                  <div className="carousel-caption d-none d-md-block top-50 start-50 translate-middle">
                    <div className="bg-danger bg-opacity-75 p-5 rounded-5 shadow-lg text-dark border border-white">
                      <h1 className="display-5 fw-bold mb-3">Couleurs du printemps</h1>
                      <p className="lead mb-4">Nos créations florales jusqu'à -25%</p>
                      <button className="btn btn-dark btn-lg rounded-pill px-5">J'en profite</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* GRILLE PRODUITS */}
          <main className="container my-5">
            <h3 className="text-center mb-5 fw-light" style={{ fontFamily: 'Georgia, serif' }}>Nos sélections pour vous</h3>
            <div className="row g-4">
              {flowers.map((flower) => (
                <div key={flower.id} className="col-12 col-md-4 text-center">
                  <div className="p-3 bg-white rounded-5 shadow-sm border-0 h-100 card-hover">
                    <div className="overflow-hidden rounded-5 mb-3" style={{ height: '300px' }}>
                      <img src={flower.image} alt={flower.name} className="w-100 h-100 object-fit-cover img-zoom" />
                    </div>
                    <h5 className="fw-bold">{flower.name}</h5>
                    <p className="text-muted small px-3">{flower.description}</p>
                    <div className="d-flex justify-content-between align-items-center mt-3 px-3">
                      <span className="fw-bold text-success fs-5">{flower.price} Ar</span>
                      <button className="btn btn-success rounded-pill px-4" onClick={() => addToCart(flower)}>Ajouter</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </main>
        </>
      ) : (
        /* VUE PANIER */
        <div className="container my-5" style={{ minHeight: '60vh' }}>
          <h2 className="mb-4 fw-bold">Votre Panier Demeter</h2>
          <div className="row">
            <div className="col-md-7">
              {cart.map((item, index) => (
                <div key={index} className="d-flex align-items-center bg-white p-3 rounded-4 shadow-sm mb-3">
                  <img src={item.image} alt={item.name} className="rounded-3" style={{ width: '80px', height: '80px', objectFit: 'cover' }} />
                  <div className="ms-3 flex-grow-1">
                    <h6 className="mb-0 fw-bold">{item.name}</h6>
                    <small className="text-muted">{item.price} Ar</small>
                  </div>
                </div>
              ))}
            </div>
            <div className="col-md-5">
              <div className="bg-white p-4 rounded-5 shadow-sm border">
                <h5>Livraison à Antananarivo</h5>
                <input type="text" className="form-control mb-3 rounded-pill" placeholder="Nom complet" onChange={(e) => setCustomer({...customer, name: e.target.value})} />
                <input type="email" className="form-control mb-3 rounded-pill" placeholder="Email" onChange={(e) => setCustomer({...customer, email: e.target.value})} />
                <textarea className="form-control mb-3 rounded-4" placeholder="Adresse" rows="2" onChange={(e) => setCustomer({...customer, address: e.target.value})}></textarea>
                <button className="btn btn-dark w-100 rounded-pill py-3 fw-bold" onClick={generatePDF} disabled={!customer.name || !customer.email || !customer.address || cart.length === 0}>
                  Confirmer & Télécharger la Facture
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <footer className="text-center py-5 text-muted bg-white border-top mt-5">
        <p>© 2026 Demeter - Votre Boutique Florale</p>
      </footer>
    </div>
  );
}

export default App;