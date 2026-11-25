import { DataTypes, Sequelize } from "sequelize";
import { sequelize } from "../config/database";

const Activation =
  sequelize.models.Activation ??
  sequelize.define(
    "Activation",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      title: { type: DataTypes.STRING(150), allowNull: false },
      audianceReach: { type: DataTypes.INTEGER, allowNull: false },
      activationType: { type: DataTypes.STRING(100), allowNull: false },
      headerBanner: { type: DataTypes.STRING(500), allowNull: false },
      othersFilePath: { type: DataTypes.JSON, allowNull: false },

      // Used if the client sends them, otherwise MySQL fills them
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      // Filled from the logged-in user later; NULL until then
      createdBy: { type: DataTypes.INTEGER, allowNull: true, defaultValue: null },
      updatedBy: { type: DataTypes.INTEGER, allowNull: true, defaultValue: null },
    },
    {
      tableName: "abybaby_activation_data",
      timestamps: false, // MySQL handles the dates, not Sequelize
    }
  );

export default Activation;