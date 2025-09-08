const express = require("express");
const sequelize = require("./db");
const { Client, Facture, LigneFacture, TVA, Produit } = require("./models");

const app = express();
app.use(express.json());

sequelize.sync({ force: false }).then(() => {
  console.log("Base de données synchronisée");
}).catch((error) => {
  console.error("Erreur de synchronisation:", error);
});



// ######################## CRUD ########################

// ------------------- ROUTES CLIENTS -------------------

// Obtenir tous les clients
app.get("/clients", async (req, res) => {
  try {
    const clients = await Client.findAll(); 
    res.json(clients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtenir un client par ID
app.get("/clients/:id", async (req, res) => {
  try {
    const client = await Client.findByPk(req.params.id);
    if (!client) return res.status(404).json({ error: "Client non trouvé" });
    res.json(client);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Créer un client
app.post("/clients", async (req, res) => {
  try {
    const client = await Client.create(req.body);
    res.status(201).json(client);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Modifier un client
app.put("/clients/:id", async (req, res) => {
  try {
    const [updated] = await Client.update(req.body, {
      where: { client_id: req.params.id }
    });
    if (updated) {
      const client = await Client.findByPk(req.params.id);
      res.json(client);
    } else {
      res.status(404).json({ error: "Client non trouvé" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Supprimer un client
app.delete("/clients/:id", async (req, res) => {
  try {
    const deleted = await Client.destroy({
      where: { client_id: req.params.id }
    });
    if (deleted) {
      res.json({ message: "Client supprimé" });
    } else {
      res.status(404).json({ error: "Client non trouvé" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------- ROUTES FACTURES -------------------

// Obtenir toutes les factures
app.get("/factures", async (req, res) => {
  try {
    const factures = await Facture.findAll({
      include: [
        { model: Client, as: "client" },
        { model: LigneFacture, as: "lignes" }
      ]
    });
    res.json(factures);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtenir une facture avec ses lignes et client
app.get("/factures/:id", async (req, res) => {
  try {
    const facture = await Facture.findByPk(req.params.id, {
      include: [
        { model: Client, as: "client" },
        { model: LigneFacture, as: "lignes" }
      ]
    });
    if (!facture) return res.status(404).json({ error: "Facture non trouvée" });
    res.json(facture);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Créer une facture avec ses lignes
app.post("/factures", async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { reference, date_facture, date_echeance, total_ht, total_tva, total_ttc, client_id, lignes } = req.body;

    // Créer la facture
    const facture = await Facture.create({
      reference,
      date_facture,
      date_echeance,
      total_ht,
      total_tva,
      total_ttc,
      client_id
    }, { transaction });

    // Créer les lignes de facture si elles existent
    if (lignes && lignes.length > 0) {
      const lignesAvecFactureId = lignes.map(ligne => ({
        ...ligne,
        facture_id: facture.facture_id
      }));
      
      await LigneFacture.bulkCreate(lignesAvecFactureId, { transaction });
    }

    await transaction.commit();

    // Récupérer la facture complète
    const factureComplete = await Facture.findByPk(facture.facture_id, {
      include: [
        { model: Client, as: "client" },
        { model: LigneFacture, as: "lignes" }
      ]
    });

    res.status(201).json(factureComplete);
  } catch (err) {
    await transaction.rollback();
    res.status(500).json({ error: err.message });
  }
});

// Modifier une facture
app.put("/factures/:id", async (req, res) => {
  try {
    const [updated] = await Facture.update(req.body, {
      where: { facture_id: req.params.id }
    });
    if (updated) {
      const facture = await Facture.findByPk(req.params.id, {
        include: [
          { model: Client, as: "client" },
          { model: LigneFacture, as: "lignes" }
        ]
      });
      res.json(facture);
    } else {
      res.status(404).json({ error: "Facture non trouvée" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Supprimer une facture
app.delete("/factures/:id", async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    // Supprimer d'abord les lignes de facture
    await LigneFacture.destroy({
      where: { facture_id: req.params.id },
      transaction
    });

    // Puis supprimer la facture
    const deleted = await Facture.destroy({
      where: { facture_id: req.params.id },
      transaction
    });

    if (deleted) {
      await transaction.commit();
      res.json({ message: "Facture supprimée" });
    } else {
      await transaction.rollback();
      res.status(404).json({ error: "Facture non trouvée" });
    }
  } catch (err) {
    await transaction.rollback();
    res.status(500).json({ error: err.message });
  }
});

// ------------------- ROUTES PRODUITS -------------------

// Obtenir tous les produits
app.get("/produits", async (req, res) => {
  try {
    const produits = await Produit.findAll({
      include: [{ model: TVA, as: "tva" }]
    });
    res.json(produits);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtenir un produit
app.get("/produits/:id", async (req, res) => {
  try {
    const produit = await Produit.findByPk(req.params.id, {
      include: [{ model: TVA, as: "tva" }]
    });
    if (!produit) return res.status(404).json({ error: "Produit non trouvé" });
    res.json(produit);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Créer un produit
app.post("/produits", async (req, res) => {
  try {
    const produit = await Produit.create(req.body);
    const produitComplete = await Produit.findByPk(produit.produit_id, {
      include: [{ model: TVA, as: "tva" }]
    });
    res.status(201).json(produitComplete);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------- ROUTES TVA -------------------

// Obtenir tous les taux de TVA
app.get("/tva", async (req, res) => {
  try {
    const tvas = await TVA.findAll();
    res.json(tvas);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Créer un taux de TVA
app.post("/tva", async (req, res) => {
  try {
    const tva = await TVA.create(req.body);
    res.status(201).json(tva);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------- ROUTES LIGNES FACTURE -------------------

// Obtenir toutes les lignes de facture
app.get("/lignes-facture", async (req, res) => {
  try {
    const lignes = await LigneFacture.findAll();
    res.json(lignes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtenir les lignes d'une facture spécifique
app.get("/factures/:id/lignes", async (req, res) => {
  try {
    const lignes = await LigneFacture.findAll({
      where: { facture_id: req.params.id }
    });
    res.json(lignes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -----------------------------------------------

app.listen(3000, () => {
  console.log("Serveur Express démarré sur http://localhost:3000");
});

module.exports = app;