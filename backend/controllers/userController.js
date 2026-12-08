const User = require("../models/User");

exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { username, profileImage, favoriteGenres } = req.body;

        const user = await User.findByIdAndUpdate(
            req.userId,
            {
                username,
                profileImage,
                favoriteGenres
            },
            {
                new: true
            }
        ).select("-password");

        res.json(user);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};