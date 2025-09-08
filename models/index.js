const Client = require("./Client");
const TVA = require("./Tva");
const Produit = require("./Produit");
const Facture = require("./Facture");
const LigneFacture = require("./LigneFacture");

// Définir toutes les associations
const models = {
  Client,
  TVA,
  Produit,
  Facture,
  LigneFacture,
};

// Exécuter les associations
Object.keys(models).forEach((modelName) => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

module.exports = models;