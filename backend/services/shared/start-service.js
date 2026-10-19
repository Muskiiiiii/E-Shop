const mongoose = require('mongoose');

function startService({ name, port, app, requiredEnvVars = [] }) {
    const required = ['API_URL', 'secret', 'CONNECTION_STRING', ...requiredEnvVars];
    const missing = required.filter(variable => !process.env[variable]);

    if (missing.length) {
        console.error(`Missing required environment variable(s): ${missing.join(', ')}. Check your .env file.`);
        process.exit(1);
    }

    mongoose.connect(process.env.CONNECTION_STRING)
        .then(() => {
            console.log(`${name}: database connection is ready.`);
            app.listen(port, () => {
                console.log(`${name} is running on port ${port}`);
            });
        })
        .catch(error => {
            console.error(`${name}: failed to connect to the database: ${error.message}`);
            process.exit(1);
        });
}

module.exports = startService;
