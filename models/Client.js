const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const Client = sequelize.define("Client", {
  client_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  code_client: { type: DataTypes.STRING, allowNull: false, unique: true },
  nom: { type: DataTypes.STRING, allowNull: false },
  adresse: DataTypes.STRING,
  code_postal: DataTypes.STRING,
  ville: DataTypes.STRING,
  pays: DataTypes.STRING,
});
// Permet d'avoir une association * vers factures
Client.associate = (models) => {
    Client.hasMany(models.Facture, { foreignKey: "client_id", as: "factures" });
  };

module.exports = Client;
