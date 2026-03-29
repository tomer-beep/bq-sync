  import dotenv from 'dotenv';
  dotenv.config();

  import BigQueryService from "./services/bigQueryService.js";
  import RDSService from "./services/rdsService.js";
  import { INSTALLATION_PROCESS_VIEW, INSTALLATION_PROCESS_TABLE, AGENTS_LIFECYCLE_TABLE,AGENTS_LIFECYCLE_VIEW, BROWSERS_AGGREGATION_TABLE, BROWSERS_AGGREGATION_VIEW} from "./constants.js";

  async function main() {
      const bigQuery = new BigQueryService();
      const rdsService = new RDSService();

      try {
        const installationPromise = bigQuery.queryView(INSTALLATION_PROCESS_VIEW);
        const agentsLifecyclePromise = bigQuery.queryView(AGENTS_LIFECYCLE_VIEW);
        const browsersAggregationPromise = bigQuery.queryView(BROWSERS_AGGREGATION_VIEW);

        const [installationData, agentsLifecycleData, browsersAggregationData] = await Promise.all([
          installationPromise,
          agentsLifecyclePromise,
          browsersAggregationPromise
        ]);

        await rdsService.insertData(installationData, INSTALLATION_PROCESS_TABLE);
        console.log(`Installation process sync complete: ${installationData.length} rows`);

        await rdsService.insertData(agentsLifecycleData, AGENTS_LIFECYCLE_TABLE);
        console.log(`Agents lifecycle sync complete: ${agentsLifecycleData.length} rows`);

        await rdsService.insertData(browsersAggregationData, BROWSERS_AGGREGATION_TABLE);
        console.log(`Sync complete: ${browsersAggregationData.length} rows`);
      } finally {
          await rdsService.close();
      }
  }

  main()
      .then(() => process.exit(0))
      .catch((err) => {
          console.error("Sync failed:", err);
          process.exit(1);
      });