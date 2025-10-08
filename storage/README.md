# S3 Storage Service

A simple TypeScript service for reading, writing, and deleting objects from AWS S3.

## Configuration

The service uses AWS SDK v3 and can be configured in several ways:

1. **Environment Variables** (recommended for production):
   - `AWS_REGION` - AWS region (default: us-east-1)
   - `S3_ACCESS_KEY` - AWS access key ID
   - `S3_SECRET_ACCESS_KEY` - AWS secret access key

2. **IAM Role** - If running on EC2/ECS/Lambda without explicit credentials, the service will automatically use the IAM role

3. **Explicit Credentials** - Pass credentials directly to the constructor

## Usage

### Basic Example

```typescript
import { S3Service } from "./S3Service";

const s3 = new S3Service({
  region: "us-east-1",
});

// Write to S3
await s3.write("my-bucket", "path/to/file.txt", "Hello World!", "text/plain");

// Read from S3
const content = await s3.read("my-bucket", "path/to/file.txt");
console.log(content);

// Delete from S3
await s3.delete("my-bucket", "path/to/file.txt");

// Check if exists
const exists = await s3.exists("my-bucket", "path/to/file.txt");
```

### With Explicit Credentials

```typescript
const s3 = new S3Service({
  region: "us-west-2",
  credentials: {
    accessKeyId: "YOUR_ACCESS_KEY",
    secretAccessKey: "YOUR_SECRET_KEY",
  },
});
```

### Working with Binary Data

```typescript
// Write a buffer
const buffer = Buffer.from("binary data");
await s3.write("my-bucket", "image.png", buffer, "image/png");

// Read as buffer
const imageBuffer = await s3.readBuffer("my-bucket", "image.png");
```

## API Reference

### `write(bucket: string, key: string, data: string | Buffer, contentType?: string): Promise<void>`

Writes data to S3.

- `bucket` - S3 bucket name
- `key` - Object key (path in the bucket)
- `data` - Data to write (string or Buffer)
- `contentType` - Optional MIME type

### `read(bucket: string, key: string): Promise<string>`

Reads an object from S3 as a string.

- `bucket` - S3 bucket name
- `key` - Object key (path in the bucket)
- Returns: Object content as a string

### `readBuffer(bucket: string, key: string): Promise<Buffer>`

Reads an object from S3 as a Buffer.

- `bucket` - S3 bucket name
- `key` - Object key (path in the bucket)
- Returns: Object content as a Buffer

### `delete(bucket: string, key: string): Promise<void>`

Deletes an object from S3.

- `bucket` - S3 bucket name
- `key` - Object key (path in the bucket)

### `exists(bucket: string, key: string): Promise<boolean>`

Checks if an object exists in S3.

- `bucket` - S3 bucket name
- `key` - Object key (path in the bucket)
- Returns: `true` if the object exists, `false` otherwise

## Error Handling

All methods throw errors if the operation fails. Wrap calls in try-catch blocks:

```typescript
try {
  await s3.read("my-bucket", "nonexistent.txt");
} catch (error) {
  console.error("Failed to read from S3:", error);
}
```
