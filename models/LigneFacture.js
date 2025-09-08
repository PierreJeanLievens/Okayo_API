const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const LigneFacture = sequelize.define("LigneFacture", {
  ligne_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  facture_id: { type: DataTypes.INTEGER, allowNull: false },
  designation: { type: DataTypes.STRING, allowNull: false },
  prix_unitaire: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  quantite: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  tva_taux: { type: DataTypes.DECIMAL(5, 4), allowNull: false },
  total_ht: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
});
// Permet d'avoir une association 1 vers Facture
LigneFacture.associate = (models) => {
  LigneFacture.belongsTo(models.Facture, { foreignKey: "facture_id", as: "facture" });
};

module.exports = LigneFacture;