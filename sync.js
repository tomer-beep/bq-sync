  import dotenv from 'dotenv';
  dotenv.config();

  import BigQueryService from "./services/bigQueryService.js";
  import RDSService from "./services/rdsService.js";

  async function main() {
      const bigQuery = new BigQueryService();
      const rdsService = new RDSService();

      try {
          const data = await bigQuery.query();
          await rdsService.insertData(data, 'install_process');
          console.log(`Sync complete: ${data.length} rows`);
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