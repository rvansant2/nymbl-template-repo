import type { Route } from "./+types/attach-files";
import { redirect, useNavigate } from "react-router";
import { getCustomerById } from "../../../auth/customerService";
import { S3Service } from "../../../storage/S3Service";
import { Dropzone, MIME_TYPES } from "@mantine/dropzone";
import { useState } from "react";
import {
  Modal,
  Stack,
  Title,
  Text,
  Button,
  Group,
  Alert,
  Textarea,
  Box,
  ActionIcon,
} from "@mantine/core";
import {
  FaUpload,
  FaXmark,
  FaFileLines,
  FaCloudArrowUp,
} from "react-icons/fa6";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const customerId = url.searchParams.get("customerId");

  if (!customerId) {
    throw new Response("Customer ID is required", { status: 400 });
  }

  const customer = await getCustomerById(customerId);

  if (!customer) {
    throw new Response("Customer not found", { status: 404 });
  }

  return { customer };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const customerId = formData.get("customerId") as string;
  const description = formData.get("description") as string;

  if (!customerId) {
    return {
      error: "Customer ID is required",
    };
  }

  // Get all files from formData
  const files = formData.getAll("files") as File[];

  if (!files || files.length === 0 || files[0].size === 0) {
    return {
      error: "Please select at least one file to upload",
    };
  }

  // Validate file sizes (max 10MB each)
  const maxSize = 10 * 1024 * 1024; // 10MB in bytes
  for (const file of files) {
    if (file.size > maxSize) {
      return {
        error: `File "${file.name}" exceeds the maximum size of 10MB`,
      };
    }
  }

  try {
    // Initialize S3 service (uses S3_ACCESS_KEY and S3_SECRET_ACCESS_KEY from env)
    const s3 = new S3Service();

    const bucket = process.env.S3_BUCKET_NAME || "nymbl-customer-files";
    const uploadedFiles: string[] = [];

    // Upload each file to S3
    for (const file of files) {
      // Convert File to Buffer
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // Create a unique key for the file
      const timestamp = Date.now();
      const sanitizedFilename = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
      const key = `customers/${customerId}/${timestamp}-${sanitizedFilename}`;

      // Upload to S3
      await s3.write(bucket, key, buffer, file.type);

      uploadedFiles.push(key);
    }

    // TODO: Store file metadata in database
    // This could include: customerId, fileKeys, description, uploadedAt, etc.

    console.log(
      `Successfully uploaded ${uploadedFiles.length} file(s) for customer ${customerId}`
    );
    if (description) {
      console.log(`Description: ${description}`);
    }

    // Redirect to view files page
    return redirect(`/customer-management/view-files?customerId=${customerId}`);
  } catch (error) {
    console.error("Error uploading files to S3:", error);
    return {
      error: "Failed to upload files. Please try again.",
    };
  }
}

export default function AttachFilesModal({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { customer } = loaderData;
  const navigate = useNavigate();
  const [files, setFiles] = useState<File[]>([]);

  const handleCancel = () => {
    navigate(-1); // Go back to previous page
  };

  const handleDrop = (droppedFiles: File[]) => {
    setFiles((prev) => [...prev, ...droppedFiles]);
  };

  const handleRemoveFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    // Add all files to formData
    files.forEach((file) => {
      formData.append("files", file);
    });

    // Submit the form
    const response = await fetch(form.action, {
      method: form.method,
      body: formData,
    });

    if (response.redirected) {
      window.location.href = response.url;
    } else {
      // Handle errors - the page will reload with actionData
      window.location.reload();
    }
  };

  return (
    <Modal
      opened={true}
      onClose={handleCancel}
      title="Attach Files to Customer"
      centered
      size="lg"
    >
      <form method="post" encType="multipart/form-data" onSubmit={handleSubmit}>
        <Stack gap="md">
          {/* Customer Info */}
          <Alert color="gray" title="Customer Details">
            <Stack gap="xs">
              <Group justify="space-between">
                <Text size="sm" fw={500}>
                  Name:
                </Text>
                <Text size="sm">{customer.name}</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm" fw={500}>
                  Email:
                </Text>
                <Text size="sm">{customer.email}</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm" fw={500}>
                  Customer ID:
                </Text>
                <Text size="xs" ff="monospace">
                  {customer.id}
                </Text>
              </Group>
            </Stack>
          </Alert>

          {/* Error Message */}
          {actionData?.error && (
            <Alert color="red" title="Error">
              {actionData.error}
            </Alert>
          )}

          <input type="hidden" name="customerId" value={customer.id} />

          {/* File Upload Area */}
          <Box>
            <Text size="sm" fw={500} mb="xs">
              Select Files
            </Text>
            <Dropzone
              onDrop={handleDrop}
              maxSize={10 * 1024 * 1024}
              accept={[
                MIME_TYPES.pdf,
                MIME_TYPES.doc,
                MIME_TYPES.docx,
                MIME_TYPES.xls,
                MIME_TYPES.xlsx,
                MIME_TYPES.png,
                MIME_TYPES.jpeg,
                "image/jpg",
              ]}
            >
              <Group
                justify="center"
                gap="xl"
                mih={100}
                style={{ pointerEvents: "none" }}
              >
                <Dropzone.Accept>
                  <FaCloudArrowUp
                    size={48}
                    color="var(--mantine-color-green-6)"
                  />
                </Dropzone.Accept>
                <Dropzone.Reject>
                  <FaXmark size={48} color="var(--mantine-color-red-6)" />
                </Dropzone.Reject>
                <Dropzone.Idle>
                  <FaUpload size={48} color="var(--mantine-color-dimmed)" />
                </Dropzone.Idle>

                <div>
                  <Text size="lg" inline>
                    Drag files here or click to select
                  </Text>
                  <Text size="sm" c="dimmed" inline mt={7}>
                    PDF, DOC, DOCX, XLS, XLSX, PNG, JPG (max 10MB each)
                  </Text>
                </div>
              </Group>
            </Dropzone>

            {/* Selected Files List */}
            {files.length > 0 && (
              <Stack gap="xs" mt="md">
                <Text size="sm" fw={500}>
                  Selected Files ({files.length}):
                </Text>
                {files.map((file, index) => (
                  <Group
                    key={`${file.name}-${index}`}
                    justify="space-between"
                    p="sm"
                    style={{
                      backgroundColor: "var(--mantine-color-gray-0)",
                      borderRadius: "var(--mantine-radius-md)",
                    }}
                  >
                    <Group gap="sm" style={{ flex: 1, minWidth: 0 }}>
                      <FaFileLines
                        size={24}
                        color="var(--mantine-color-blue-6)"
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Text size="sm" fw={500} truncate>
                          {file.name}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </Text>
                      </div>
                    </Group>
                    <ActionIcon
                      color="red"
                      variant="subtle"
                      onClick={() => handleRemoveFile(index)}
                      aria-label="Remove file"
                    >
                      <FaXmark size={18} />
                    </ActionIcon>
                  </Group>
                ))}
              </Stack>
            )}
          </Box>

          {/* Description */}
          <Textarea
            label="Description (Optional)"
            name="description"
            rows={3}
            placeholder="Add a note about these files..."
          />

          {/* Actions */}
          <Group gap="sm" grow mt="md">
            <Button
              type="submit"
              leftSection={<FaUpload size={16} />}
              disabled={files.length === 0}
            >
              Upload{" "}
              {files.length > 0
                ? `${files.length} File${files.length > 1 ? "s" : ""}`
                : "Files"}
            </Button>
            <Button type="button" onClick={handleCancel} variant="default">
              Cancel
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
