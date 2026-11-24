import { DataTypes, Sequelize } from "sequelize";
import { sequelize } from "../config/database";

export const EVENT_STATUS = { PENDING: 0, ACTIVE: 1, REJECTED: 2 };
export const EVENT_TIMING = { PAST: 0, UPCOMING: 1 };

const Event =
  sequelize.models.Event ??
  sequelize.define(
    "Event",
    {
       id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      title: { type: DataTypes.STRING(150), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
      location: { type: DataTypes.STRING(255), allowNull: false },
      attendance: { type: DataTypes.INTEGER, allowNull: false },
      eventType: { type: DataTypes.STRING(100), allowNull: false },
      headerBanner: { type: DataTypes.STRING(500), allowNull: false },
      othersFilePath: { type: DataTypes.STRING(500), allowNull: false },

      // 0 = pending, 1 = active, 2 = rejected
      status: {
        type: DataTypes.TINYINT,
        allowNull: false,
        defaultValue: EVENT_STATUS.PENDING,
        validate: { isIn: [[0, 1, 2]] },
      },

      // 1 = upcoming, 0 = past
      eventTimingType: {
        type: DataTypes.TINYINT,
        allowNull: false,
        defaultValue: EVENT_TIMING.UPCOMING,
        validate: { isIn: [[0, 1]] },
      },

      // Filled by the database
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
      tableName: "abybaby_event_page_data",
      timestamps: false, // Sequelize does NOT fill the dates; MySQL does
    }
  );

export default Event;