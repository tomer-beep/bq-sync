import { BigQuery } from "@google-cloud/bigquery";


//installationAggregatedEvents
class BigQueryService {

    constructor() {
        const nodeEnv = process.env.NODE_ENV;
        console.log("Initialize BigQueryService in environment: ", nodeEnv);
        this.clientPromise = this.initializeClient();
    }

    async initializeClient() {
        return new BigQuery();
    }

    async queryView(viewName) {
        const bigQueryClient = await this.clientPromise;
        
        const sqlQuery = `SELECT * FROM \`${process.env.GCP_PROJECT_ID}.Data_Views.${viewName}\``;
        const options = {
            query: sqlQuery,
            location: 'US'
        }

        try {
            const [rows] = await bigQueryClient.query(options);
            return rows;
        } catch(err) {
            console.error('Error executing BigQuery query: ', err);
            throw new Error('Internal Server Error')
        }
    }
}

export default BigQueryService;