import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";

export interface S3ServiceConfig {
  region?: string;
  credentials?: {
    accessKeyId: string;
    secretAccessKey: string;
  };
}

export class S3Service {
  private client: S3Client;

  constructor(config: S3ServiceConfig = {}) {
    // Use credentials from config, or fall back to environment variables
    const credentials =
      config.credentials ||
      (process.env.S3_ACCESS_KEY && process.env.S3_SECRET_ACCESS_KEY
        ? {
            accessKeyId: process.env.S3_ACCESS_KEY,
            secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
          }
        : undefined);

    this.client = new S3Client({
      region: config.region || process.env.AWS_REGION || "us-east-1",
      ...(credentials && { credentials }),
    });
  }

  /**
   * Write data to S3
   * @param bucket - S3 bucket name
   * @param key - Object key (path)
   * @param data - Data to write (string or Buffer)
   * @param contentType - Optional content type
   */
  async write(
    bucket: string,
    key: string,
    data: string | Buffer,
    contentType?: string
  ): Promise<void> {
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: data,
      ContentType: contentType,
    });

    await this.client.send(command);
  }

  /**
   * Read data from S3
   * @param bucket - S3 bucket name
   * @param key - Object key (path)
   * @returns The object data as a string
   */
  async read(bucket: string, key: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    const response = await this.client.send(command);

    if (!response.Body) {
      throw new Error(`No data found for key: ${key}`);
    }

    // Convert stream to string
    const bodyContents = await response.Body.transformToString();
    return bodyContents;
  }

  /**
   * Read data from S3 as a Buffer
   * @param bucket - S3 bucket name
   * @param key - Object key (path)
   * @returns The object data as a Buffer
   */
  async readBuffer(bucket: string, key: string): Promise<Buffer> {
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    const response = await this.client.send(command);

    if (!response.Body) {
      throw new Error(`No data found for key: ${key}`);
    }

    // Convert stream to Buffer
    const bodyContents = await response.Body.transformToByteArray();
    return Buffer.from(bodyContents);
  }

  /**
   * Delete an object from S3
   * @param bucket - S3 bucket name
   * @param key - Object key (path)
   */
  async delete(bucket: string, key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    await this.client.send(command);
  }

  /**
   * Check if an object exists in S3
   * @param bucket - S3 bucket name
   * @param key - Object key (path)
   * @returns True if the object exists, false otherwise
   */
  async exists(bucket: string, key: string): Promise<boolean> {
    try {
      const command = new HeadObjectCommand({
        Bucket: bucket,
        Key: key,
      });
      await this.client.send(command);
      return true;
    } catch (error: any) {
      if (
        error.name === "NotFound" ||
        error.$metadata?.httpStatusCode === 404
      ) {
        return false;
      }
      throw error;
    }
  }

  /**
   * List objects in S3 with a given prefix
   * @param bucket - S3 bucket name
   * @param prefix - Prefix to filter objects (e.g., "customers/123/")
   * @returns Array of object keys
   */
  async list(bucket: string, prefix: string): Promise<string[]> {
    const command = new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: prefix,
    });

    const response = await this.client.send(command);

    if (!response.Contents || response.Contents.length === 0) {
      return [];
    }

    return response.Contents.map((item) => item.Key).filter(
      (key): key is string => key !== undefined
    );
  }
}
