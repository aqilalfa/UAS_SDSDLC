const { Sequelize, DataTypes } = require('sequelize');
const sequelize = new Sequelize('sqlite:library.db'); // Ganti dengan path ke file SQLite

const User = sequelize.define('User', {
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false },
    bio: { type: DataTypes.TEXT, allowNull: true }
});

const Admin = sequelize.define('Admin', {
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false }
});

const Book = sequelize.define('Book', {
    title: { type: DataTypes.STRING, allowNull: false },
    author: { type: DataTypes.STRING, allowNull: false },
    isbn: { type: DataTypes.STRING, unique: true, allowNull: false },
    available: { type: DataTypes.BOOLEAN, defaultValue: true },
    quantity: { type: DataTypes.INTEGER, defaultValue: 1, allowNull: false }
});

const Borrow = sequelize.define('Borrow', {
    userId: { type: DataTypes.INTEGER, allowNull: false },
    bookId: { type: DataTypes.INTEGER, allowNull: false },
    borrowDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    returnDate: { type: DataTypes.DATE, allowNull: true }
});

// Define relationships
User.hasMany(Borrow, { foreignKey: 'userId', as: 'borrows' });
Book.hasMany(Borrow, { foreignKey: 'bookId', as: 'borrows' });
Borrow.belongsTo(User, { foreignKey: 'userId' });
Borrow.belongsTo(Book, { foreignKey: 'bookId' });

module.exports = { User, Admin, Book, Borrow, sequelize };