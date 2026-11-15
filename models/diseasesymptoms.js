'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class DiseaseSymptoms extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
     DiseaseSymptoms.belongsTo(models.Disease,{foreignKey:'DiseaseId'})
     DiseaseSymptoms.belongsTo(models.Symptom,{foreignKey:'SymptomId'})
    }
  }
  DiseaseSymptoms.init({
    DiseaseId: DataTypes.INTEGER,
    SymptomId: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'DiseaseSymptoms',
  });
  return DiseaseSymptoms;
};