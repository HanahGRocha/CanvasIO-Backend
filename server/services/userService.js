const users = new Map();

function createUser(username) {
    const userId = "user-" + Math.floor(Math.random() * 100000);

    const user = {
        userId,
        username
    };

    users.set(userId, user);
    return user;
}

function getUser(userId) {
    return users.get(userId);
}

module.exports = {
    createUser,
    getUser
};