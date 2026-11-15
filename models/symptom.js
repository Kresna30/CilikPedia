'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Symptom extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Symptom.belongsToMany(models.Disease, {through: models.DiseaseSymptoms,foreignKey: 'SymptomId'})
    }
  }
  Symptom.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Name required!"
        },
        notEmpty: {
          msg: "Name required!"
        }
      }
    },
    description:{
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Description required!"
        },
        notEmpty: {
          msg: "Description required!"
        }
      }
    }
  }, {
    sequelize,
    modelName: 'Symptom',
  });
  return Symptom;
};