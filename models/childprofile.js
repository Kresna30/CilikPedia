'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ChildProfile extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      ChildProfile.belongsTo(models.User, {foreignKey: 'UserId'})
      ChildProfile.hasMany(models.ChildDiagnose, {foreignKey: 'ChildProfileId'})
    }
  }
  ChildProfile.init({
    name:{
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
    age: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Age required!"
        },
        notEmpty: {
          msg: "Age required!"
        }
      }
    },

    domicile:{
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Domicile required!"
        },
        notEmpty: {
          msg: "Domicile required!"
        }
      }
    },
    weight: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Weight required!"
        },
        notEmpty: {
          msg: "Weight required!"
        },
        min: {
          args: 1,
          msg: "Minimal weight is 1!"
        }
      }
    },
    height: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Height required!"
        },
        notEmpty: {
          msg: "Height required!"
        },       
        min: {
          args: 1,
          msg: "Minimal height is 1!"
        }
      }
    },
    UserId: DataTypes.INTEGER,
    bloodType: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Blood Type required!"
        },
        notEmpty: {
          msg: "Blood Type required!"
        }
      }
    },
  }, {
    sequelize,
    modelName: 'ChildProfile',
  });
  return ChildProfile;
};