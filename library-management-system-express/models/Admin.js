const { executeQuery } = require('../config/database');
const bcrypt = require('bcryptjs');

class Admin {
    constructor() {
        this.table = 'admin';
    }

    // Get admin by email (SQL injection protected)
    async getByEmail(email) {
        const query = `SELECT * FROM ${this.table} WHERE email = ?`;
        const results = await executeQuery(query, [email]);
        return results[0] || null;
    }

    // Get admin by ID (SQL injection protected)
    async getById(id) {
        const query = `SELECT id, email FROM ${this.table} WHERE id = ?`;
        const results = await executeQuery(query, [id]);
        return results[0] || null;
    }

    // Verify admin credentials (SQL injection protected)
    async verifyCredentials(email, password) {
        const admin = await this.getByEmail(email);
        if (!admin) {
            return null;
        }

        // Check if password is hashed (new format) or plain text (old format)
        let isValidPassword = false;
        
        if (admin.password.length === 64) {
            // Old SHA256 hash format - for backward compatibility
            const crypto = require('crypto');
            const hashedInput = crypto.createHash('sha256').update(password).digest('hex');
            isValidPassword = hashedInput === admin.password;
        } else {
            // New bcrypt format
            isValidPassword = await bcrypt.compare(password, admin.password);
        }

        if (!isValidPassword) {
            return null;
        }

        // Remove password from returned admin object
        delete admin.password;
        return admin;
    }

    // Add new admin (SQL injection protected)
    async add(adminData) {
        const { email, password } = adminData;
        
        // Hash password for security
        const hashedPassword = await bcrypt.hash(password, 12);
        
        const query = `INSERT INTO ${this.table} (email, password) VALUES (?, ?)`;
        
        try {
            const result = await executeQuery(query, [email, hashedPassword]);
            return { id: result.insertId, email };
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                throw new Error('Admin email already exists');
            }
            throw error;
        }
    }

    // Update admin password (SQL injection protected)
    async updatePassword(id, newPassword) {
        const hashedPassword = await bcrypt.hash(newPassword, 12);
        const query = `UPDATE ${this.table} SET password = ? WHERE id = ?`;
        const result = await executeQuery(query, [hashedPassword, id]);
        return result.affectedRows > 0;
    }

    // Get all admins (SQL injection protected)
    async list() {
        const query = `SELECT id, email FROM ${this.table} ORDER BY email`;
        return await executeQuery(query);
    }

    // Delete admin (SQL injection protected)
    async delete(id) {
        const query = `DELETE FROM ${this.table} WHERE id = ?`;
        const result = await executeQuery(query, [id]);
        return result.affectedRows > 0;
    }
}

module.exports = new Admin();
