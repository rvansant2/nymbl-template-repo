import type { Route } from "./+types/view-files";
import { useNavigate, useFetcher, Link } from "react-router";
import { getCustomerById } from "../../../auth/customerService";
import { S3Service } from "../../../storage/S3Service";
import { useState, useEffect } from "react";
import {
  Stack,
  Title,
  Text,
  Button,
  Paper,
  Group,
  Container,
  Anchor,
  Box,
  Loader,
  Center,
  ActionIcon,
  Badge,
} from "@mantine/core";
import {
  FaArrowLeft,
  FaDownload,
  FaTrash,
  FaFilePdf,
  FaFileWord,
  FaFileExcel,
  FaImage,
  FaPaperclip,
} from "react-icons/fa6";

interface FileInfo {
  key: string;
  name: string;
  size: number;
  lastModified: Date;
  url: string;
}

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

  // Get list of files from S3
  const s3 = new S3Service();
  const bucket = process.env.S3_BUCKET_NAME || "nymbl-customer-files";
  const prefix = `customers/${customerId}/`;

  try {
    const files = await s3.list(bucket, prefix);

    // Get file metadata
    const fileInfos: FileInfo[] = [];
    for (const fileKey of files) {
      const fileName = fileKey.split("/").pop() || fileKey;
      // Extract timestamp and original filename
      const match = fileName.match(/^(\d+)-(.+)$/);
      const displayName = match ? match[2] : fileName;
      const timestamp = match ? parseInt(match[1], 10) : Date.now();

      fileInfos.push({
        key: fileKey,
        name: displayName,
        size: 0,
        lastModified: new Date(timestamp),
        url: "",
      });
    }

    // Sort by creation date descending (newest first)
    fileInfos.sort(
      (a, b) => b.lastModified.getTime() - a.lastModified.getTime()
    );

    return { customer, files: fileInfos, bucket, customerId };
  } catch (error) {
    console.error("Error fetching files:", error);
    return { customer, files: [], bucket, customerId };
  }
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const fileKey = formData.get("fileKey") as string;
  const customerId = formData.get("customerId") as string;

  if (!fileKey) {
    return { error: "File key is required" };
  }

  try {
    const s3 = new S3Service();
    const bucket = process.env.S3_BUCKET_NAME || "nymbl-customer-files";

    // Delete the file from S3
    await s3.delete(bucket, fileKey);

    return { success: true, deletedFile: fileKey };
  } catch (error) {
    console.error("Error deleting file from S3:", error);
    return { error: "Failed to delete file" };
  }
}

export default function ViewFilesPage({ loaderData }: Route.ComponentProps) {
  const { customer, files, bucket, customerId } = loaderData;
  const navigate = useNavigate();
  const fetcher = useFetcher();
  const [selectedFile, setSelectedFile] = useState<FileInfo | null>(
    files[0] || null
  );
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [localFiles, setLocalFiles] = useState<FileInfo[]>(files);

  const handleBack = () => {
    navigate(`/customer-management/view?customerId=${customer.id}`);
  };

  const handleDelete = (fileKey: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this file? This action cannot be undone."
      )
    ) {
      return;
    }

    fetcher.submit({ fileKey, customerId }, { method: "post" });
  };

  // Update local files when deletion succeeds
  useEffect(() => {
    if (fetcher.data?.success) {
      const deletedFileKey = fetcher.data.deletedFile;
      const updatedFiles = localFiles.filter((f) => f.key !== deletedFileKey);
      setLocalFiles(updatedFiles);

      // If the deleted file was selected, select the first remaining file
      if (selectedFile?.key === deletedFileKey) {
        setSelectedFile(updatedFiles[0] || null);
        setFileContent(null);
      }
    }
  }, [fetcher.data]);

  // Load file content when selection changes
  useEffect(() => {
    if (!selectedFile) return;

    let cancelled = false;
    let objectUrl: string | null = null;

    const loadFile = async () => {
      setIsLoading(true);
      setFileContent(null); // Clear previous content

      // Only fetch if it's a file type we can preview (images and PDFs)
      const canPreview =
        isImageFile(selectedFile.name) || isPdfFile(selectedFile.name);

      if (!canPreview) {
        setIsLoading(false);
        return;
      }

      try {
        // Fetch the file content using the preview API
        const response = await fetch(
          `/customer-management/api/preview-file?fileKey=${encodeURIComponent(selectedFile.key)}`
        );

        if (cancelled) return;

        if (response.ok) {
          const blob = await response.blob();

          if (cancelled) return;

          objectUrl = URL.createObjectURL(blob);
          setFileContent(objectUrl);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Error loading file:", error);
          setFileContent(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadFile();

    // Cleanup URL when component unmounts or file changes
    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
      if (fileContent) {
        URL.revokeObjectURL(fileContent);
      }
    };
  }, [selectedFile]);

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "pdf":
        return <FaFilePdf size={28} color="var(--mantine-color-red-6)" />;
      case "doc":
      case "docx":
        return <FaFileWord size={28} color="var(--mantine-color-blue-6)" />;
      case "xls":
      case "xlsx":
        return <FaFileExcel size={28} color="var(--mantine-color-green-6)" />;
      case "png":
      case "jpg":
      case "jpeg":
        return <FaImage size={28} color="var(--mantine-color-cyan-6)" />;
      default:
        return <FaPaperclip size={28} color="var(--mantine-color-gray-6)" />;
    }
  };

  const getFileType = (fileName: string) => {
    const ext = fileName.split(".").pop()?.toLowerCase();
    return ext?.toUpperCase() || "FILE";
  };

  const isImageFile = (fileName: string) => {
    const ext = fileName.split(".").pop()?.toLowerCase();
    return ["png", "jpg", "jpeg", "gif", "webp"].includes(ext || "");
  };

  const isPdfFile = (fileName: string) => {
    const ext = fileName.split(".").pop()?.toLowerCase();
    return ext === "pdf";
  };

  return (
    <Container size="xl">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={2}>Attached Files</Title>
            <Text c="dimmed">
              {customer.name} - {files.length} file
              {files.length !== 1 ? "s" : ""}
            </Text>
          </div>
          <Anchor onClick={handleBack} size="sm">
            <Group gap="xs">
              <FaArrowLeft size={12} />
              Back to Customer
            </Group>
          </Anchor>
        </Group>

        {localFiles.length === 0 ? (
          <Paper shadow="sm" p="xl" withBorder>
            <Center>
              <Stack align="center" gap="md">
                <FaPaperclip size={64} color="var(--mantine-color-gray-4)" />
                <Title order={3}>No files attached</Title>
                <Text c="dimmed">
                  This customer doesn't have any files attached yet.
                </Text>
                <Button
                  component={Link}
                  to={`/customer-management/view/attach-files?customerId=${customerId}`}
                  mt="md"
                >
                  Attach Files
                </Button>
              </Stack>
            </Center>
          </Paper>
        ) : (
          <Paper shadow="sm" withBorder style={{ overflow: "hidden" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "300px 1fr",
                height: "calc(100vh - 250px)",
              }}
            >
              {/* Left sidebar - File list */}
              <Box
                style={{
                  borderRight: "1px solid var(--mantine-color-gray-3)",
                  overflowY: "auto",
                }}
              >
                <Box
                  p="md"
                  style={{
                    borderBottom: "1px solid var(--mantine-color-gray-3)",
                  }}
                  bg="var(--mantine-color-default)"
                >
                  <Text fw={600} size="sm">
                    All Files ({localFiles.length})
                  </Text>
                </Box>
                <Stack gap={0}>
                  {localFiles.map((file) => (
                    <Box
                      key={file.key}
                      component="button"
                      onClick={() => setSelectedFile(file)}
                      p="md"
                      style={{
                        width: "100%",
                        textAlign: "left",
                        border: "none",
                        borderBottom: "1px solid var(--mantine-color-gray-2)",
                        borderLeft:
                          selectedFile?.key === file.key
                            ? "4px solid var(--mantine-color-primary-6)"
                            : "4px solid transparent",
                        backgroundColor:
                          selectedFile?.key === file.key
                            ? "var(--mantine-color-primary-0)"
                            : "transparent",
                        cursor: "pointer",
                        transition: "all 150ms ease",
                      }}
                      __vars={{
                        "--button-hover": "var(--mantine-color-default-hover)",
                      }}
                      onMouseEnter={(e) => {
                        if (selectedFile?.key !== file.key) {
                          e.currentTarget.style.backgroundColor =
                            "var(--button-hover)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (selectedFile?.key !== file.key) {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }
                      }}
                    >
                      <Group gap="sm" wrap="nowrap">
                        <div style={{ flexShrink: 0 }}>
                          {getFileIcon(file.name)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Text size="sm" fw={500} truncate>
                            {file.name}
                          </Text>
                          <Badge size="xs" variant="light" mt={4}>
                            {getFileType(file.name)}
                          </Badge>
                        </div>
                      </Group>
                    </Box>
                  ))}
                </Stack>
              </Box>

              {/* Right panel - File preview */}
              <Box
                style={{
                  overflowY: "auto",
                }}
                bg="var(--mantine-color-default-hover)"
              >
                {selectedFile ? (
                  <Box
                    style={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    {/* Preview header */}
                    <Paper
                      p="md"
                      shadow="xs"
                      radius={0}
                      style={{
                        borderBottom: "1px solid var(--mantine-color-gray-3)",
                      }}
                    >
                      <Group justify="space-between">
                        <Group gap="sm">
                          {getFileIcon(selectedFile.name)}
                          <div>
                            <Text fw={600} size="sm">
                              {selectedFile.name}
                            </Text>
                            <Badge size="xs" variant="light">
                              {getFileType(selectedFile.name)}
                            </Badge>
                          </div>
                        </Group>
                        <Group gap="xs">
                          <Button
                            component="a"
                            href={`/customer-management/api/download-file?fileKey=${encodeURIComponent(selectedFile.key)}`}
                            variant="default"
                            size="sm"
                            leftSection={<FaDownload size={14} />}
                          >
                            Download
                          </Button>
                          <Button
                            onClick={() => handleDelete(selectedFile.key)}
                            color="red"
                            size="sm"
                            leftSection={<FaTrash size={14} />}
                            loading={fetcher.state === "submitting"}
                          >
                            Delete
                          </Button>
                        </Group>
                      </Group>
                    </Paper>

                    {/* Preview content */}
                    <Box p="md" style={{ flex: 1, overflow: "auto" }}>
                      {isLoading ? (
                        <Center style={{ height: "100%" }}>
                          <Stack align="center" gap="md">
                            <Loader size="lg" />
                            <Text c="dimmed">Loading preview...</Text>
                          </Stack>
                        </Center>
                      ) : fileContent && isImageFile(selectedFile.name) ? (
                        <Center style={{ height: "100%" }}>
                          <img
                            src={fileContent}
                            alt={selectedFile.name}
                            style={{
                              maxWidth: "100%",
                              maxHeight: "100%",
                              objectFit: "contain",
                              borderRadius: "var(--mantine-radius-md)",
                              boxShadow: "var(--mantine-shadow-lg)",
                            }}
                          />
                        </Center>
                      ) : fileContent && isPdfFile(selectedFile.name) ? (
                        <iframe
                          src={fileContent}
                          style={{
                            width: "100%",
                            height: "100%",
                            border: "none",
                            borderRadius: "var(--mantine-radius-md)",
                            boxShadow: "var(--mantine-shadow-lg)",
                          }}
                          title={selectedFile.name}
                        />
                      ) : (
                        <Center style={{ height: "100%" }}>
                          <Stack
                            align="center"
                            gap="md"
                            style={{ maxWidth: 400 }}
                          >
                            <div style={{ fontSize: 64 }}>
                              {getFileIcon(selectedFile.name)}
                            </div>
                            <Title order={3}>Preview not available</Title>
                            <Text c="dimmed" ta="center">
                              This file type cannot be previewed in the browser.
                              You can download it to view on your device.
                            </Text>
                            <Button
                              component="a"
                              href={`/customer-management/api/download-file?fileKey=${encodeURIComponent(selectedFile.key)}`}
                              leftSection={<FaDownload size={16} />}
                              mt="md"
                            >
                              Download File
                            </Button>
                          </Stack>
                        </Center>
                      )}
                    </Box>
                  </Box>
                ) : (
                  <Center style={{ height: "100%" }}>
                    <Text c="dimmed">Select a file to preview</Text>
                  </Center>
                )}
              </Box>
            </div>
          </Paper>
        )}
      </Stack>
    </Container>
  );
}
