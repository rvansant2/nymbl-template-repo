import { S3Service } from "./S3Service";

async function main() {
  // Initialize the S3 service
  // It will use credentials from S3_ACCESS_KEY and S3_SECRET_ACCESS_KEY env vars
  // or from IAM role if environment variables are not set
  const s3 = new S3Service({
    region: "us-east-1",
    // Optionally provide credentials explicitly:
    // credentials: {
    //   accessKeyId: 'YOUR_ACCESS_KEY',
    //   secretAccessKey: 'YOUR_SECRET_KEY',
    // },
  });

  const bucket = "your-bucket-name";
  const key = "test/example.txt";

  try {
    // Write a file to S3
    console.log("Writing to S3...");
    await s3.write(bucket, key, "Hello from S3 Service!", "text/plain");
    console.log("✓ Write successful");

    // Check if file exists
    console.log("\nChecking if file exists...");
    const exists = await s3.exists(bucket, key);
    console.log(`✓ File exists: ${exists}`);

    // Read the file back
    console.log("\nReading from S3...");
    const content = await s3.read(bucket, key);
    console.log("✓ Read successful");
    console.log(`Content: ${content}`);

    // Delete the file
    console.log("\nDeleting from S3...");
    await s3.delete(bucket, key);
    console.log("✓ Delete successful");

    // Verify deletion
    const stillExists = await s3.exists(bucket, key);
    console.log(`✓ File still exists: ${stillExists}`);
  } catch (error) {
    console.error("Error:", error);
  }
}

// Run the example
main();
