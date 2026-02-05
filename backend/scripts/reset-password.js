const { sequelize, User } = require('../src/models');
const bcrypt = require('bcryptjs');

async function resetPassword() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        const email = 'admin@company.com';
        const newPassword = 'password123';

        const user = await User.findOne({ where: { email } });

        if (!user) {
            console.error('User not found!');
            process.exit(1);
        }

        // Hash with the library from node_modules
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(newPassword, salt);

        console.log('Generated Hash:', hash);

        // Update directly via query to avoid any hook issues, or via model
        // Via model is safer if hooks exist but let's just update the field

        await user.update({ passwordHash: hash });

        console.log(`Password for ${email} reset to: ${newPassword}`);
        process.exit(0);

    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

resetPassword();
