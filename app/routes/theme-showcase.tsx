import {
  Button,
  Card,
  Container,
  Grid,
  Group,
  Stack,
  Title,
  Text,
  Badge,
  Alert,
  TextInput,
  Select,
  Checkbox,
  Radio,
  Switch,
  Slider,
  Tabs,
  Paper,
  Avatar,
  Progress,
  Tooltip,
  ActionIcon,
  SegmentedControl,
  Chip,
  Divider,
  Timeline,
  Notification,
  Code,
  Blockquote,
  Table,
  Modal,
  Drawer,
  Menu,
  rem,
} from "@mantine/core";
import { useState } from "react";
import ThemeToggle from "../components/ui/ThemeToggle";
import { tokens } from "../theme/mantine-theme";
import { useColorScheme } from "../theme/ColorSchemeProvider";

export default function ThemeShowcase() {
  const [modalOpened, setModalOpened] = useState(false);
  const [drawerOpened, setDrawerOpened] = useState(false);
  const [sliderValue, setSliderValue] = useState(50);
  const [segmentedValue, setSegmentedValue] = useState("preview");
  const { colorScheme } = useColorScheme();

  const tableData = [
    { name: "John Doe", email: "john@example.com", role: "Admin" },
    { name: "Jane Smith", email: "jane@example.com", role: "User" },
    { name: "Bob Johnson", email: "bob@example.com", role: "Editor" },
  ];

  return (
    <Container size="xl" py="xl">
      {/* Header */}
      <Group justify="space-between" mb="xl">
        <div>
          <Title order={1} className="gradient-text">
            Mantine Theme Showcase
          </Title>
          <Text c="dimmed" size="lg" mt="xs">
            Explore your beautiful custom Mantine theme
          </Text>
        </div>
        <ThemeToggle />
      </Group>

      <Stack gap="xl">
        {/* Color Palette */}
        <Card shadow="sm" padding="lg" radius="md">
          <Title order={2} mb="md">
            Color Palette
          </Title>
          <Grid>
            <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
              <Stack gap="xs">
                <Text fw={500}>Primary Colors</Text>
                <Group gap="xs">
                  {[0, 2, 4, 6, 8].map((shade) => (
                    <Paper
                      key={shade}
                      w={40}
                      h={40}
                      bg={`primary.${shade}`}
                      radius="md"
                      style={{ border: "1px solid var(--color-border)" }}
                    />
                  ))}
                </Group>
              </Stack>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
              <Stack gap="xs">
                <Text fw={500}>Success Colors</Text>
                <Group gap="xs">
                  {[0, 2, 4, 6, 8].map((shade) => (
                    <Paper
                      key={shade}
                      w={40}
                      h={40}
                      bg={`success.${shade}`}
                      radius="md"
                      style={{ border: "1px solid var(--color-border)" }}
                    />
                  ))}
                </Group>
              </Stack>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
              <Stack gap="xs">
                <Text fw={500}>Danger Colors</Text>
                <Group gap="xs">
                  {[0, 2, 4, 6, 8].map((shade) => (
                    <Paper
                      key={shade}
                      w={40}
                      h={40}
                      bg={`danger.${shade}`}
                      radius="md"
                      style={{ border: "1px solid var(--color-border)" }}
                    />
                  ))}
                </Group>
              </Stack>
            </Grid.Col>
          </Grid>
        </Card>

        {/* Typography */}
        <Card shadow="sm" padding="lg" radius="md">
          <Title order={2} mb="md">
            Typography
          </Title>
          <Stack gap="sm">
            <Title order={1}>Heading 1 - Inter Font</Title>
            <Title order={2}>Heading 2 - Beautiful & Modern</Title>
            <Title order={3}>Heading 3 - Clean Design</Title>
            <Title order={4}>Heading 4 - Consistent Spacing</Title>
            <Title order={5}>Heading 5 - Readable Text</Title>
            <Title order={6}>Heading 6 - Smallest Heading</Title>
            <Text size="xl">Extra large text for emphasis</Text>
            <Text size="lg">Large text for subheadings</Text>
            <Text>Regular body text with optimal readability</Text>
            <Text size="sm" c="dimmed">
              Small text for captions and metadata
            </Text>
            <Text size="xs" c="dimmed">
              Extra small text for fine print
            </Text>
            <Code
              block
            >{`const theme = createTheme({ fontFamily: 'Inter' });`}</Code>
            <Blockquote cite="– Design System">
              A well-designed theme creates consistency and improves user
              experience
            </Blockquote>
          </Stack>
        </Card>

        {/* Buttons */}
        <Card shadow="sm" padding="lg" radius="md">
          <Title order={2} mb="md">
            Buttons & Actions
          </Title>
          <Stack gap="md">
            <Group>
              <Button>Primary Button</Button>
              <Button variant="light">Light Button</Button>
              <Button variant="outline">Outline Button</Button>
              <Button variant="subtle">Subtle Button</Button>
              <Button variant="filled" color="success">
                Success Button
              </Button>
              <Button variant="filled" color="danger">
                Danger Button
              </Button>
              <Button variant="filled" color="warning">
                Warning Button
              </Button>
            </Group>
            <Group>
              <Button size="xs">Extra Small</Button>
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
              <Button size="xl">Extra Large</Button>
            </Group>
            <Group>
              <Button loading>Loading...</Button>
              <Button disabled>Disabled</Button>
              <Button fullWidth style={{ maxWidth: 200 }}>
                Full Width
              </Button>
            </Group>
            <Group>
              <ActionIcon variant="filled" size="lg">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </ActionIcon>
              <ActionIcon variant="light" size="lg" color="success">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </ActionIcon>
              <ActionIcon variant="outline" size="lg" color="danger">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </ActionIcon>
            </Group>
          </Stack>
        </Card>

        {/* Form Elements */}
        <Card shadow="sm" padding="lg" radius="md">
          <Title order={2} mb="md">
            Form Elements
          </Title>
          <Grid>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Stack gap="md">
                <TextInput
                  label="Text Input"
                  placeholder="Enter some text..."
                  description="This is a helper text"
                />
                <Select
                  label="Select Input"
                  placeholder="Choose an option"
                  data={["React", "Vue", "Angular", "Svelte"]}
                />
                <Slider
                  label={`Slider: ${sliderValue}%`}
                  value={sliderValue}
                  onChange={setSliderValue}
                  marks={[
                    { value: 0, label: "0%" },
                    { value: 50, label: "50%" },
                    { value: 100, label: "100%" },
                  ]}
                />
              </Stack>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Stack gap="md">
                <Checkbox label="Checkbox option" defaultChecked />
                <Radio.Group label="Radio Group" defaultValue="1">
                  <Stack gap="xs" mt="xs">
                    <Radio value="1" label="Option 1" />
                    <Radio value="2" label="Option 2" />
                    <Radio value="3" label="Option 3" />
                  </Stack>
                </Radio.Group>
                <Switch label="Toggle switch" defaultChecked />
              </Stack>
            </Grid.Col>
          </Grid>
        </Card>

        {/* Badges & Chips */}
        <Card shadow="sm" padding="lg" radius="md">
          <Title order={2} mb="md">
            Badges & Chips
          </Title>
          <Stack gap="md">
            <Group>
              <Badge>Default</Badge>
              <Badge color="primary">Primary</Badge>
              <Badge color="success">Success</Badge>
              <Badge color="warning">Warning</Badge>
              <Badge color="danger">Danger</Badge>
              <Badge variant="light">Light</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge variant="dot">Dot Badge</Badge>
            </Group>
            <Group>
              <Chip defaultChecked>Chip 1</Chip>
              <Chip>Chip 2</Chip>
              <Chip>Chip 3</Chip>
              <Chip.Group>
                <Group>
                  <Chip value="1">React</Chip>
                  <Chip value="2">Vue</Chip>
                  <Chip value="3">Angular</Chip>
                </Group>
              </Chip.Group>
            </Group>
          </Stack>
        </Card>

        {/* Alerts & Notifications */}
        <Card shadow="sm" padding="lg" radius="md">
          <Title order={2} mb="md">
            Alerts & Notifications
          </Title>
          <Stack gap="md">
            <Alert title="Default Alert" color="blue">
              This is a default informational alert with primary color
            </Alert>
            <Alert title="Success!" color="success">
              Your operation completed successfully
            </Alert>
            <Alert title="Warning" color="warning">
              Please review this important information
            </Alert>
            <Alert title="Error" color="danger">
              Something went wrong. Please try again
            </Alert>
            <Notification
              title="Notification"
              withCloseButton={false}
              style={{ position: "relative" }}
            >
              This is a notification component
            </Notification>
          </Stack>
        </Card>

        {/* Navigation */}
        <Card shadow="sm" padding="lg" radius="md">
          <Title order={2} mb="md">
            Navigation Components
          </Title>
          <Stack gap="md">
            <Tabs defaultValue="preview">
              <Tabs.List>
                <Tabs.Tab value="preview">Preview</Tabs.Tab>
                <Tabs.Tab value="code">Code</Tabs.Tab>
                <Tabs.Tab value="docs">Documentation</Tabs.Tab>
              </Tabs.List>
              <Tabs.Panel value="preview" pt="md">
                <Text>Preview content goes here</Text>
              </Tabs.Panel>
              <Tabs.Panel value="code" pt="md">
                <Text>Code content goes here</Text>
              </Tabs.Panel>
              <Tabs.Panel value="docs" pt="md">
                <Text>Documentation content goes here</Text>
              </Tabs.Panel>
            </Tabs>

            <SegmentedControl
              value={segmentedValue}
              onChange={setSegmentedValue}
              data={[
                { label: "Preview", value: "preview" },
                { label: "Code", value: "code" },
                { label: "Docs", value: "docs" },
              ]}
            />

            <Menu shadow="md" width={200}>
              <Menu.Target>
                <Button variant="outline">Open Menu</Button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label>Application</Menu.Label>
                <Menu.Item>Settings</Menu.Item>
                <Menu.Item>Profile</Menu.Item>
                <Menu.Divider />
                <Menu.Label>Account</Menu.Label>
                <Menu.Item color="danger">Logout</Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Stack>
        </Card>

        {/* Data Display */}
        <Card shadow="sm" padding="lg" radius="md">
          <Title order={2} mb="md">
            Data Display
          </Title>
          <Stack gap="md">
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Name</Table.Th>
                  <Table.Th>Email</Table.Th>
                  <Table.Th>Role</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {tableData.map((row, index) => (
                  <Table.Tr key={index}>
                    <Table.Td>{row.name}</Table.Td>
                    <Table.Td>{row.email}</Table.Td>
                    <Table.Td>
                      <Badge>{row.role}</Badge>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>

            <Timeline active={1}>
              <Timeline.Item title="Project Started">
                <Text size="sm" c="dimmed">
                  Initial setup and configuration
                </Text>
              </Timeline.Item>
              <Timeline.Item title="Theme Created">
                <Text size="sm" c="dimmed">
                  Beautiful Mantine theme configured
                </Text>
              </Timeline.Item>
              <Timeline.Item title="Components Added">
                <Text size="sm" c="dimmed">
                  UI components implemented
                </Text>
              </Timeline.Item>
            </Timeline>

            <Progress value={65} size="lg" radius="md" />

            <Group>
              <Avatar radius="xl" size="lg">
                JD
              </Avatar>
              <Avatar radius="xl" size="lg" color="success">
                JS
              </Avatar>
              <Avatar radius="xl" size="lg" color="warning">
                BJ
              </Avatar>
            </Group>
          </Stack>
        </Card>

        {/* Cards & Papers */}
        <Card shadow="sm" padding="lg" radius="md">
          <Title order={2} mb="md">
            Cards & Surfaces
          </Title>
          <Grid>
            <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
              <Paper shadow="xs" p="md" radius="md">
                <Text fw={500} mb="xs">
                  Elevation XS
                </Text>
                <Text size="sm" c="dimmed">
                  Subtle shadow for minimal depth
                </Text>
              </Paper>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
              <Paper shadow="sm" p="md" radius="md">
                <Text fw={500} mb="xs">
                  Elevation SM
                </Text>
                <Text size="sm" c="dimmed">
                  Small shadow for cards
                </Text>
              </Paper>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
              <Paper shadow="md" p="md" radius="md">
                <Text fw={500} mb="xs">
                  Elevation MD
                </Text>
                <Text size="sm" c="dimmed">
                  Medium shadow for emphasis
                </Text>
              </Paper>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
              <Paper shadow="lg" p="md" radius="md">
                <Text fw={500} mb="xs">
                  Elevation LG
                </Text>
                <Text size="sm" c="dimmed">
                  Large shadow for modals
                </Text>
              </Paper>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
              <Paper shadow="xl" p="md" radius="md">
                <Text fw={500} mb="xs">
                  Elevation XL
                </Text>
                <Text size="sm" c="dimmed">
                  Extra large shadow
                </Text>
              </Paper>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
              <Paper
                p="md"
                radius="md"
                className="glass-morphism"
                style={{ background: "var(--color-surface-variant)" }}
              >
                <Text fw={500} mb="xs">
                  Glass Effect
                </Text>
                <Text size="sm" c="dimmed">
                  Modern glassmorphism
                </Text>
              </Paper>
            </Grid.Col>
          </Grid>
        </Card>

        {/* Modals & Overlays */}
        <Card shadow="sm" padding="lg" radius="md">
          <Title order={2} mb="md">
            Modals & Overlays
          </Title>
          <Group>
            <Button onClick={() => setModalOpened(true)}>Open Modal</Button>
            <Button variant="outline" onClick={() => setDrawerOpened(true)}>
              Open Drawer
            </Button>
            <Tooltip label="This is a tooltip">
              <Button variant="light">Hover for Tooltip</Button>
            </Tooltip>
          </Group>
        </Card>

        {/* Theme Info */}
        <Card shadow="sm" padding="lg" radius="md" className="gradient-primary">
          <Title order={2} mb="md" c="white">
            Theme Configuration
          </Title>
          <Grid>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Paper p="md" radius="md">
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
                  Font Family
                </Text>
                <Text fw={500}>Inter</Text>
              </Paper>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Paper p="md" radius="md">
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
                  Primary Color
                </Text>
                <Text fw={500}>{tokens.colors.primary}</Text>
              </Paper>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Paper p="md" radius="md">
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
                  Border Radius
                </Text>
                <Text fw={500}>6px (md)</Text>
              </Paper>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Paper p="md" radius="md">
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
                  Color Scheme
                </Text>
                <Text fw={500} tt="capitalize">
                  {colorScheme}
                </Text>
              </Paper>
            </Grid.Col>
          </Grid>
        </Card>
      </Stack>

      {/* Modal */}
      <Modal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        title="Example Modal"
        size="md"
        radius="md"
      >
        <Text>
          This is a beautifully styled modal using your custom Mantine theme.
          Notice the consistent spacing, typography, and colors.
        </Text>
        <Group justify="flex-end" mt="md">
          <Button variant="outline" onClick={() => setModalOpened(false)}>
            Cancel
          </Button>
          <Button onClick={() => setModalOpened(false)}>Confirm</Button>
        </Group>
      </Modal>

      {/* Drawer */}
      <Drawer
        opened={drawerOpened}
        onClose={() => setDrawerOpened(false)}
        title="Example Drawer"
        position="right"
        size="md"
      >
        <Stack>
          <Text>
            This drawer slides in from the right with smooth animations and
            proper theming.
          </Text>
          <TextInput label="Name" placeholder="Enter your name" />
          <TextInput label="Email" placeholder="Enter your email" />
          <Button fullWidth>Submit</Button>
        </Stack>
      </Drawer>
    </Container>
  );
}
