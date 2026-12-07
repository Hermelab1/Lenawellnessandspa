module.exports = (sequelize, DataTypes) => {
  const Reservation = sequelize.define(
    "Reservation",
    {
      Id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

      // which page the booking came from
      type: {
        type: DataTypes.ENUM("spa", "beauty", "gift"),
        allowNull: false,
      },

      // customer
      name: { type: DataTypes.STRING(120), allowNull: false },
      email: { type: DataTypes.STRING(160), allowNull: false },
      phone: { type: DataTypes.STRING(40), allowNull: false },

      // schedule (for gifts: the date/time the request was made)
      date: { type: DataTypes.DATEONLY, allowNull: false },
      time: { type: DataTypes.TIME, allowNull: false },
      hours: { type: DataTypes.INTEGER, allowNull: true }, // spa only

      // what was booked (treatment / service / package / voucher title)
      serviceName: { type: DataTypes.STRING(160), allowNull: true },

      source: {
        type: DataTypes.ENUM("form", "package", "service"),
        allowNull: false,
        defaultValue: "form",
      },

      staffId: { type: DataTypes.INTEGER, allowNull: true },
      staffName: { type: DataTypes.STRING(160), allowNull: true },

      message: { type: DataTypes.TEXT, allowNull: true },

      // gift voucher fields (only used when type === "gift")
      amount: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      recipientName: { type: DataTypes.STRING(120), allowNull: true },
      recipientEmail: { type: DataTypes.STRING(160), allowNull: true },
      delivery: { type: DataTypes.STRING(20), allowNull: true },
      paymentMethod: { type: DataTypes.STRING(60), allowNull: true },
      paymentProvider: { type: DataTypes.STRING(60), allowNull: true },

      status: {
        type: DataTypes.ENUM("pending", "confirmed", "completed", "cancelled"),
        allowNull: false,
        defaultValue: "pending",
      },

      isDeleted: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: "Reservations",
      timestamps: true,
      indexes: [
        { fields: ["type"] },
        { fields: ["date"] },
        { fields: ["status"] },
        { fields: ["staffId", "date", "time"] },
      ],
    },
  );

  return Reservation;
};
