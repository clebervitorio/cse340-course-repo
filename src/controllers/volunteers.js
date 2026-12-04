import { addVolunteer, removeVolunteer } from '../models/volunteers.js';
import { getProjectDetails } from '../models/projects.js';

const processVolunteerSignup = async (req, res, next) => {
    const projectId = Number(req.params.projectId);
    const userId = req.session.user.user_id;

    if (!Number.isInteger(projectId) || projectId < 1) {
        const error = new Error('Project not found');
        error.status = 404;
        return next(error);
    }

    const project = await getProjectDetails(projectId);

    if (!project) {
        const error = new Error('Project not found');
        error.status = 404;
        return next(error);
    }

    await addVolunteer(userId, projectId);

    req.flash('success', 'You are volunteering for this project.');
    res.redirect(`/project/${projectId}`);
};

const processVolunteerRemoval = async (req, res, next) => {
    const projectId = Number(req.params.projectId);
    const userId = req.session.user.user_id;

    if (!Number.isInteger(projectId) || projectId < 1) {
        const error = new Error('Project not found');
        error.status = 404;
        return next(error);
    }

    const project = await getProjectDetails(projectId);

    if (!project) {
        const error = new Error('Project not found');
        error.status = 404;
        return next(error);
    }

    await removeVolunteer(userId, projectId);

    req.flash('success', 'You are no longer volunteering for this project.');

    if (req.body.returnTo === 'dashboard') {
        return res.redirect('/dashboard');
    }

    res.redirect(`/project/${projectId}`);
};

export { processVolunteerSignup, processVolunteerRemoval };