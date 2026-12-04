const badgeService = require('../services/badge.service');

const getUserBadges = async (req, res) => {
    try {
        const { username } = req.params;
        const data = await badgeService.getProfileBadges(username, req.user?.userId || null);

        if (!data) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        res.json(data);
    } catch (error) {
        console.error('Error en getUserBadges:', error);
        res.status(500).json({ error: 'Error al obtener badges' });
    }
};

const updateFeaturedBadges = async (req, res) => {
    try {
        const { badges } = req.body;
        if (!Array.isArray(badges)) {
            return res.status(400).json({ error: 'El campo badges debe ser un arreglo' });
        }

        const saved = await badgeService.setFeaturedBadges(req.user.userId, badges);
        res.json({
            message: 'Badges actualizados',
            featuredBadges: saved,
            displayedBadges: saved,
        });
    } catch (error) {
        console.error('Error en updateFeaturedBadges:', error);
        res.status(500).json({ error: 'Error al guardar selección de badges' });
    }
};

module.exports = {
    getUserBadges,
    updateFeaturedBadges,
};