import { DataTypes, Sequelize } from "sequelize";
import { sequelize } from "../config/database";

const MessageSent =
  sequelize.models.Message ??
  sequelize.define(
    "Message",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(100), allowNull: false },
      email: { type: DataTypes.STRING(150), allowNull: false },
      contact: { type: DataTypes.STRING(15), allowNull: false },
      purpose: { type: DataTypes.TEXT, allowNull: false },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    },
    {
      tableName: "message_sent_data",
      timestamps: false, // MySQL fills createdAt, not Sequelize
    }
  );

export default MessageSent;