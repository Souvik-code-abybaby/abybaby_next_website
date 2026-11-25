import { DataTypes } from "sequelize";
import { sequelize } from "../config/database";

// gallery is stored as JSON: [{ "src": "/path/or/url", "status": 1 }, ...]
//   status 1 = image, status 2 = video
// descriptions holds sanitized HTML (it may contain <img> tags).
const CaseStudy = sequelize.define(
  "CaseStudy",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    title: { type: DataTypes.STRING(255), allowNull: false },
    location: { type: DataTypes.STRING(255), allowNull: false },
    year: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: false },
    attendance: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
    },
    caseStudyType: { type: DataTypes.STRING(100), allowNull: false },
    headerImage: { type: DataTypes.STRING(500), allowNull: false },
    highlight: { type: DataTypes.TEXT, allowNull: true },
    descriptions: { type: DataTypes.TEXT("long"), allowNull: true },
    // No DB-level default: MySQL doesn't allow literal defaults on JSON columns.
    // The zod schema defaults it to [] instead.
    gallery: { type: DataTypes.JSON, allowNull: false },
  },
  {
    tableName: "case_studies",
    timestamps: true,
  }
);

export default CaseStudy;