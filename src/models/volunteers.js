import db from './db.js';

const addVolunteer = async (userId, projectId) => {
    const query = `
        INSERT INTO project_volunteers (user_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT (user_id, project_id) DO NOTHING
    `;

    const queryParams = [userId, projectId];
    await db.query(query, queryParams);
};

const removeVolunteer = async (userId, projectId) => {
    const query = `
        DELETE FROM project_volunteers
        WHERE user_id = $1 AND project_id = $2
    `;

    const queryParams = [userId, projectId];
    await db.query(query, queryParams);
};

const getVolunteerProjectsByUserId = async (userId) => {
    const query = `
        SELECT p.project_id, p.title, p.location, p.date
        FROM project_volunteers AS pv
        JOIN service_projects AS p
            ON pv.project_id = p.project_id
        WHERE pv.user_id = $1
        ORDER BY p.date, p.project_id
    `;

    const queryParams = [userId];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const isUserVolunteering = async (userId, projectId) => {
    const query = `
        SELECT EXISTS (
            SELECT 1
            FROM project_volunteers
            WHERE user_id = $1 AND project_id = $2
        ) AS is_volunteering
    `;

    const queryParams = [userId, projectId];
    const result = await db.query(query, queryParams);

    return result.rows[0].is_volunteering;
};

export { 
    addVolunteer, 
    removeVolunteer, 
    getVolunteerProjectsByUserId,
    isUserVolunteering 
};