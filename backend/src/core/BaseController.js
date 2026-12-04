class BaseController {
    // Atribut kelas
    db = require('../config/db');

    sendJson(res, data, statusCode = 200) {
        return res.status(statusCode).json(data);
    }

    sendError(res, error, defaultStatus = 400) {
        console.error(error);
        const statusCode = error.statusCode || defaultStatus;
        const message = error.message || 'Terjadi kesalahan pada server';
        return res.status(statusCode).json({ message });
    }
}

module.exports = BaseController;