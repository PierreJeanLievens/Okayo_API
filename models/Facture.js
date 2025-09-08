const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const Facture = sequelize.define("Facture", {
  facture_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  reference: { type: DataTypes.STRING, allowNull: false, unique: true },
  date_facture: { type: DataTypes.DATE, allowNull: false },
  date_echeance: { type: DataTypes.DATE, allowNull: false },
  client_id: { type: DataTypes.INTEGER, allowNull: false },
  total_ht: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  total_tva: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  total_ttc: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
});
// Permet d'avoir une association 1 vers client et * vers lignes
Facture.associate = (models) => {
  Facture.belongsTo(models.Client, { foreignKey: "client_id", as: "client" });
  Facture.hasMany(models.LigneFacture, { foreignKey: "facture_id", as: "lignes" });
};

module.exports = Facture;