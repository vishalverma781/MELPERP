import dotenv from "dotenv"
import path from "path"
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, '.env') });

import SuperAdmin from "./model/superAdminModel.js";
import authEssentials from "./controller/index.js";

const dotenvVar= {
    PORT: process.env.PORT,
    JWT_SECRET: process.env.JWT_SECRET,
    MONGODB_URI: process.env.MONGODB_URI,
    SALT: process.env.SALT,
    USER_MAILER: process.env.USER_MAILER,
    PASS_MAILER: process.env.PASS_MAILER,
    ADMIN_USERNAME: process.env.ADMIN_USERNAME,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    REFRESH_SECRET: process.env.REFRESH_SECRET,
    NODE_ENV: process.env.NODE_ENV
}

const init = async () => {
    try {
        const hash = await authEssentials.createHash(dotenvVar.ADMIN_PASSWORD, dotenvVar.SALT);
        let admin = await SuperAdmin.findOne({
            $or: [
                { username: dotenvVar.ADMIN_USERNAME },
                { email: dotenvVar.ADMIN_EMAIL }
            ]
        });

        if (admin) {
            admin.username = dotenvVar.ADMIN_USERNAME;
            admin.email = dotenvVar.ADMIN_EMAIL;
            admin.password = hash;
            await admin.save();
            console.log(`✅ SuperAdmin synced with .env credentials: ${admin.username}`);
        } else {
            const firstAdmin = await SuperAdmin.findOne();
            if (firstAdmin) {
                firstAdmin.username = dotenvVar.ADMIN_USERNAME;
                firstAdmin.email = dotenvVar.ADMIN_EMAIL;
                firstAdmin.password = hash;
                await firstAdmin.save();
                console.log(`✅ Existing SuperAdmin updated to: ${firstAdmin.username}`);
            } else {
                const newAdmin = new SuperAdmin({
                    username: dotenvVar.ADMIN_USERNAME,
                    email: dotenvVar.ADMIN_EMAIL,
                    password: hash
                });
                await newAdmin.save();
                console.log(`✅ New SuperAdmin created: ${newAdmin.username}`);
            }
        }
    } catch (err) {
        console.error("SuperAdmin init error:", err);
    }
};

export { dotenvVar, init}