const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(403).json({ message: 'Akses ditolak, token tidak ada' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'rahasia_negara');
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token tidak valid' });
    }
};

const authorizeRole = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Anda tidak memiliki akses ke fitur ini' });
        }
        next();
    };
};

module.exports = { verifyToken, authorizeRole };