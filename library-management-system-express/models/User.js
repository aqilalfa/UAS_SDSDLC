const { executeQuery } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
    constructor() {
        this.table = 'users';
    }

    // Get all users with book count (SQL injection protected)
    async list() {
        const query = `
            SELECT u.id, u.name, u.email, u.bio, u.mob, u.lock, u.created_at, 
                   COUNT(r.book_id) as books_owned 
            FROM ${this.table} u 
            LEFT JOIN reserve r ON r.user_id = u.id 
            GROUP BY u.id, u.name, u.email, u.bio, u.mob, u.lock, u.created_at
        `;
        return await executeQuery(query);
    }

    // Get user by ID (SQL injection protected)
    async getById(id) {
        const query = `SELECT * FROM ${this.table} WHERE id = ?`;
        const results = await executeQuery(query, [id]);
        return results[0] || null;
    }

    // Get user by email (SQL injection protected)
    async getByEmail(email) {
        const query = `SELECT * FROM ${this.table} WHERE email = ?`;
        const results = await executeQuery(query, [email]);
        return results[0] || null;
    }

    // Get users by book ID (SQL injection protected)
    async getUsersByBook(bookId) {
        const query = `
            SELECT u.*, r.id as reserve_id 
            FROM ${this.table} u 
            LEFT JOIN reserve r ON r.user_id = u.id 
            WHERE r.book_id = ?
        `;
        return await executeQuery(query, [bookId]);
    }

    // Add new user (SQL injection protected)
    async add(userData) {
        const { name, email, password } = userData;
        
        // Hash password for security
        const hashedPassword = await bcrypt.hash(password, 12);
        
        const query = `
            INSERT INTO ${this.table} (name, email, password, created_at) 
            VALUES (?, ?, ?, NOW())
        `;
        
        try {
            const result = await executeQuery(query, [name, email, hashedPassword]);
            return { id: result.insertId, name, email };
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                throw new Error('Email already exists');
            }
            throw error;
        }
    }

    // Update user (SQL injection protected)
    async update(userData, id) {
        const { name, email, password, bio } = userData;
        let query, params;

        if (password) {
            const hashedPassword = await bcrypt.hash(password, 12);
            query = `
                UPDATE ${this.table} 
                SET name = ?, email = ?, password = ?, bio = ? 
                WHERE id = ?
            `;
            params = [name, email, hashedPassword, bio || '', id];
        } else {
            query = `
                UPDATE ${this.table} 
                SET name = ?, email = ?, bio = ? 
                WHERE id = ?
            `;
            params = [name, email, bio || '', id];
        }

        const result = await executeQuery(query, params);
        return result.affectedRows > 0;
    }

    // Verify user credentials (SQL injection protected with backward compatibility)
    async verifyCredentials(email, password) {
        const user = await this.getByEmail(email);
        if (!user) {
            return null;
        }

        let isValidPassword = false;

        // Check if password is already bcrypt format
        if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
            // New bcrypt format
            isValidPassword = await bcrypt.compare(password, user.password);
        } else {
            // Old hash format (from Flask) - check multiple possible formats
            const crypto = require('crypto');
            
            // Try different hash methods that might have been used
            const possibleHashes = [
                // Simple hash function (common in Python)
                crypto.createHash('sha256').update(password).digest('hex'),
                // MD5 (less secure but sometimes used)
                crypto.createHash('md5').update(password).digest('hex'),
                // Direct comparison (if stored as plain text - very insecure)
                password
            ];

            for (const hash of possibleHashes) {
                if (user.password === hash) {
                    isValidPassword = true;
                    
                    // Automatically upgrade to bcrypt for security
                    const newHash = await bcrypt.hash(password, 12);
                    await executeQuery(
                        `UPDATE ${this.table} SET password = ? WHERE id = ?`,
                        [newHash, user.id]
                    );
                    console.log(`🔄 Password upgraded to bcrypt for user: ${user.email}`);
                    break;
                }
            }
        }

        if (!isValidPassword) {
            return null;
        }

        // Remove password from returned user object
        delete user.password;
        return user;
    }

    // Lock/unlock user account (SQL injection protected)
    async toggleLock(id, lockStatus) {
        const query = `UPDATE ${this.table} SET \`lock\` = ? WHERE id = ?`;
        const result = await executeQuery(query, [lockStatus ? 1 : 0, id]);
        return result.affectedRows > 0;
    }

    // Delete user (SQL injection protected)
    async delete(id) {
        // First delete user's reservations
        await executeQuery('DELETE FROM reserve WHERE user_id = ?', [id]);
        
        // Then delete user
        const query = `DELETE FROM ${this.table} WHERE id = ?`;
        const result = await executeQuery(query, [id]);
        return result.affectedRows > 0;
    }
}

module.exports = new User();
