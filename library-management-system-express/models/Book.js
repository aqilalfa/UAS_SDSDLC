const { executeQuery } = require('../config/database');

class Book {
    constructor() {
        this.table = 'books';
    }

    // Get all books (SQL injection protected)
    async list() {
        const query = `
            SELECT id, name, \`desc\`, author, availability, edition, count 
            FROM ${this.table} 
            ORDER BY name
        `;
        return await executeQuery(query);
    }

    // Get book by ID (SQL injection protected)
    async getById(id) {
        const query = `
            SELECT id, name, \`desc\`, author, availability, edition, count 
            FROM ${this.table} 
            WHERE id = ?
        `;
        const results = await executeQuery(query, [id]);
        return results[0] || null;
    }

    // Search books by keyword (SQL injection protected)
    async search(keyword) {
        const searchTerm = `%${keyword}%`;
        const query = `
            SELECT id, name, \`desc\`, author, availability, edition, count 
            FROM ${this.table} 
            WHERE name LIKE ? OR author LIKE ? OR \`desc\` LIKE ?
            ORDER BY name
        `;
        return await executeQuery(query, [searchTerm, searchTerm, searchTerm]);
    }

    // Add new book (SQL injection protected)
    async add(bookData) {
        const { name, desc, author, edition, count } = bookData;
        const availability = count > 0 ? 1 : 0;
        
        const query = `
            INSERT INTO ${this.table} (name, \`desc\`, author, availability, edition, count) 
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        
        const result = await executeQuery(query, [name, desc, author, availability, edition, count]);
        return { id: result.insertId, ...bookData };
    }

    // Update book (SQL injection protected)
    async update(bookData, id) {
        const { name, desc, author, edition, count } = bookData;
        const availability = count > 0 ? 1 : 0;
        
        const query = `
            UPDATE ${this.table} 
            SET name = ?, \`desc\` = ?, author = ?, availability = ?, edition = ?, count = ? 
            WHERE id = ?
        `;
        
        const result = await executeQuery(query, [name, desc, author, availability, edition, count, id]);
        return result.affectedRows > 0;
    }

    // Delete book (SQL injection protected)
    async delete(id) {
        // First delete all reservations for this book
        await executeQuery('DELETE FROM reserve WHERE book_id = ?', [id]);
        
        // Then delete the book
        const query = `DELETE FROM ${this.table} WHERE id = ?`;
        const result = await executeQuery(query, [id]);
        return result.affectedRows > 0;
    }

    // Reserve book (SQL injection protected)
    async reserve(userId, bookId) {
        // Check if book exists and is available
        const book = await this.getById(bookId);
        if (!book || book.count <= 0) {
            throw new Error('Book not available for reservation');
        }

        // Check if user already reserved this book
        const existingReservation = await executeQuery(
            'SELECT id FROM reserve WHERE user_id = ? AND book_id = ?',
            [userId, bookId]
        );

        if (existingReservation.length > 0) {
            throw new Error('Book already reserved by this user');
        }

        // Add reservation and update book count
        const insertQuery = 'INSERT INTO reserve (user_id, book_id) VALUES (?, ?)';
        const updateQuery = `UPDATE ${this.table} SET count = count - 1 WHERE id = ?`;
        const availabilityQuery = `UPDATE ${this.table} SET availability = 0 WHERE id = ? AND count <= 1`;

        await executeQuery(insertQuery, [userId, bookId]);
        await executeQuery(updateQuery, [bookId]);
        await executeQuery(availabilityQuery, [bookId]);

        return true;
    }

    // Return book (SQL injection protected)
    async returnBook(userId, bookId) {
        // Check if reservation exists
        const reservation = await executeQuery(
            'SELECT id FROM reserve WHERE user_id = ? AND book_id = ?',
            [userId, bookId]
        );

        if (reservation.length === 0) {
            throw new Error('No reservation found for this book');
        }

        // Remove reservation and update book count
        const deleteQuery = 'DELETE FROM reserve WHERE user_id = ? AND book_id = ?';
        const updateQuery = `UPDATE ${this.table} SET count = count + 1, availability = 1 WHERE id = ?`;

        await executeQuery(deleteQuery, [userId, bookId]);
        await executeQuery(updateQuery, [bookId]);

        return true;
    }

    // Get books reserved by user (SQL injection protected)
    async getReservedBooksByUser(userId) {
        const query = `
            SELECT b.id, b.name, b.author, b.edition, r.id as reservation_id
            FROM ${this.table} b
            INNER JOIN reserve r ON r.book_id = b.id
            WHERE r.user_id = ?
            ORDER BY b.name
        `;
        return await executeQuery(query, [userId]);
    }

    // Get available books only (SQL injection protected)
    async getAvailableBooks() {
        const query = `
            SELECT id, name, \`desc\`, author, availability, edition, count 
            FROM ${this.table} 
            WHERE availability = 1 AND count > 0
            ORDER BY name
        `;
        return await executeQuery(query);
    }

    // Get books with reservation details (SQL injection protected)
    async getBooksWithReservations() {
        const query = `
            SELECT b.*, COUNT(r.id) as total_reservations
            FROM ${this.table} b
            LEFT JOIN reserve r ON r.book_id = b.id
            GROUP BY b.id, b.name, b.desc, b.author, b.availability, b.edition, b.count
            ORDER BY b.name
        `;
        return await executeQuery(query);
    }
}

module.exports = new Book();
