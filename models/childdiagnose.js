'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ChildDiagnose extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static async createBySymptoms(ChildProfileId, symptomIds) {
      const { Disease, Symptom } = this.sequelize.models
      const selectedIds = new Set((Array.isArray(symptomIds) ? symptomIds : [symptomIds]).map(String))
      const diseases = await Disease.findAll({ include: [Symptom], order: [['id', 'ASC']] })
      let bestMatch = null
      let maxMatchedCount = 0
      for (const disease of diseases) {
        let matchedCount = 0
        for (const symptom of disease.Symptoms) {
          if (selectedIds.has(String(symptom.id))) matchedCount++
        }
        if (matchedCount > maxMatchedCount) {
          maxMatchedCount = matchedCount
          bestMatch = disease
        }
      }
      if (!bestMatch) return null
      const diagnosis = await this.create({ ChildProfileId, DiseaseId: bestMatch.id })
      return this.findByPk(diagnosis.id, { include: [Disease] })
    }

    static associate(models) {
      ChildDiagnose.belongsTo(models.ChildProfile, {foreignKey: 'ChildProfileId'})
      ChildDiagnose.belongsTo(models.Disease, {foreignKey: 'DiseaseId'})
    }
  }
  ChildDiagnose.init({
    ChildProfileId: DataTypes.INTEGER,
    DiseaseId: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'ChildDiagnose',
  });
  return ChildDiagnose;
};