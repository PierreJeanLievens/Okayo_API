const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const TVA = sequelize.define("TVA", {
  tva_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  taux: { type: DataTypes.DECIMAL(5, 4), allowNull: false },
  date_debut: { type: DataTypes.DATE, allowNull: false },
  date_fin: DataTypes.DATE,
});
// Permet une association * vers produit
TVA.associate = (models) => {
  TVA.hasMany(models.Produit, { foreignKey: "tva_id", as: "produits" });
};

module.exports = TVA;