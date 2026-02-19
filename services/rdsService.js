import mysql from "mysql2/promise";

class RDSService { 
    constructor() {
        this.connectionPromise = this.initializeConnection();
    }

    async initializeConnection() {
 
            const config = {
                host: process.env.host,
                user: process.env.username,
                password: process.env.password,
                database: process.env.database,
                port: process.env.port
            }

        

        return mysql.createConnection(config);
    }

    async insertData(data, tableName) {
        const connection = await this.connectionPromise;
        const columns = Object.keys(data[0]).join(", ");
        const keys = Object.keys(data[0]);

        const updateCols = keys.filter(key => key !== 'date' && key !== 'product_id').map(key => `${key} = VALUES(${key})`).join(", ");

        const query = `
            INSERT INTO ${tableName} (${columns}) 
            VALUES ?
            ON DUPLICATE KEY UPDATE ${updateCols};
        `;

        const values = data.map((row) => {
            return keys.map((key) => {
                const val = row[key];
                if (val && typeof val === 'object' && 'value' in val) {
                    return val.value ?? null;
                }
                return val ?? null;
            });
        });
        await connection.query(query, [values]);
    }

    async close() {
        const connection = await this.connectionPromise;
        await connection.end();
    }
}

export default RDSService;