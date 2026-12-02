import bcrypt from 'bcrypt';
import db from './db.js';

const createUser = async (name, email, passwordHash) => {
    const default_role = 'user';
    const query = `
        INSERT INTO users (name, email, password_hash, role_id) 
        VALUES ($1, $2, $3, (SELECT role_id FROM roles WHERE role_name = $4)) 
        RETURNING user_id
    `;
    const queryParams = [name, email, passwordHash, default_role];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create user');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new user with ID:', result.rows[0].user_id);
    }

    return result.rows[0].user_id;
};

const findUserByEmail = async (email) => {
    const query = `
        SELECT u.user_id, u.name, u.email, u.password_hash, r.role_name
        FROM users u
        LEFT JOIN roles r ON u.role_id = r.role_id
        WHERE LOWER(TRIM(u.email)) = LOWER(TRIM($1))
        `;
    const queryParams = [email];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        return null; // User not found
    }

    return result.rows[0];
};

const verifyPassword = async (password, passwordHash) => {
    return bcrypt.compare(password, passwordHash);
};

const authenticateUser = async (email, password) => {
    const user = await findUserByEmail(email);

    if (!user) {
        console.log('LOGIN DEBUG: User not found.');
        return null;
    }
    console.log('LOGIN DEBUG: User found.');
    console.log('LOGIN DEBUG: Hash length:', user.password_hash?.length);
    console.log('LOGIN DEBUG: Hash prefix:', user.password_hash?.substring(0, 60));

    const passwordMatches = await verifyPassword(password, user.password_hash);

    console.log('LOGIN DEBUG: Password matches:', passwordMatches);

    if (!passwordMatches) {
        return null;
    }

    delete user.password_hash;
    return user;
};

const getAllUsers = async () => {
    const query = `
        select 
            u.name,
            u.email,
            r.role_name
        from users as u
        left join roles as r 
            on u.role_id = r.role_id
        order by r.role_name, u.name
    `;

    const result = await db.query(query);
    return result.rows;
};

export { createUser, authenticateUser, getAllUsers };