'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Disease extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    get levelDisease() {
      if (this.level === 1) return 'Mild'
      if (this.level === 2) return 'Moderate'
      return 'Danger'
    }

    static associate(models) {
      Disease.hasMany(models.ChildDiagnose,{foreignKey: 'DiseaseId'})
      Disease.belongsToMany(models.Symptom,{through: models.DiseaseSymptoms,foreignKey: 'DiseaseId'})
    }
  }
  Disease.init({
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
    description: {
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
    },
    level: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Level required!"
        },
        notEmpty: {
          msg: "Level required!"
        }
      }
    }
  }, {
    sequelize,
    modelName: 'Disease',
  });
  return Disease;
};