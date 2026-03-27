import { BigQuery } from "@google-cloud/bigquery";
import { STSClient, AssumeRoleWithWebIdentityCommand } from "@aws-sdk/client-sts";
import { readFileSync } from "fs";

class BigQueryService {

    constructor() {
        const nodeEnv = process.env.NODE_ENV;
        console.log("Initialize BigQueryService in environment: ", nodeEnv);
        this.clientPromise = this.initializeClient();
    }

    async initializeClient() {
        // if (process.env.AWS_WEB_IDENTITY_TOKEN_FILE && process.env.AWS_ROLE_ARN) {
        //     const token = readFileSync(process.env.AWS_WEB_IDENTITY_TOKEN_FILE, 'utf-8');
        //     const sts = new STSClient({ region: process.env.AWS_REGION || 'us-east-1' });
        //     const { Credentials } = await sts.send(new AssumeRoleWithWebIdentityCommand({
        //         RoleArn: process.env.AWS_ROLE_ARN,
        //         RoleSessionName: 'bq-sync',
        //         WebIdentityToken: token,
        //     }));
        //     process.env.AWS_ACCESS_KEY_ID = Credentials.AccessKeyId;
        //     process.env.AWS_SECRET_ACCESS_KEY = Credentials.SecretAccessKey;
        //     process.env.AWS_SESSION_TOKEN = Credentials.SessionToken;
        // }
        return new BigQuery();
    }

    async query() {
        const bigQueryClient = await this.clientPromise;
        
        const sqlQuery = `SELECT * FROM \`${process.env.GCP_PROJECT_ID}.Data_Views.installationAggregatedEvents\``;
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