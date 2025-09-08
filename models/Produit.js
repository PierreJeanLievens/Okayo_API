const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const Produit = sequelize.define("Produit", {
  produit_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  designation: { type: DataTypes.STRING, allowNull: false },
  prix_unitaire: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  tva_id: { type: DataTypes.INTEGER, allowNull: false },
  actif: { type: DataTypes.BOOLEAN, defaultValue: true },
});
// Permet une association 1 vers Tva 
Produit.associate = (models) => {
  Produit.belongsTo(models.TVA, { foreignKey: "tva_id", as: "tva" });
};

module.exports = Produit;