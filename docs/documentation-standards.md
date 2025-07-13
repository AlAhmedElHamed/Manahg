# Documentation Standards

This guide outlines the standards and best practices for creating and maintaining documentation in the CourseFunnels project. Following these standards ensures consistency, clarity, and maintainability across all documentation files.

## File Organization

Documentation files are organized into the following directories:

- **admin-guides/**: Documentation for school and platform administrators
- **user-guides/**: Documentation for end-users (students, teachers)
- **developer-docs/**: Documentation for developers
  - **api/**: API reference documentation
  - **architecture/**: System architecture documentation
  - **integrations/**: Integration guides and documentation
- **design/**: Design system and UI documentation
- **getting-started/**: Quick start guides and installation instructions
- **_server/**: Documentation server files

## File Naming Conventions

All documentation files should follow these naming conventions:

1. **Use kebab-case**: All file names should use lowercase letters with hyphens separating words (e.g., `file-name-example.md`).
2. **Be descriptive**: File names should clearly indicate the content of the file.
3. **Avoid special characters**: Do not use spaces, underscores, or special characters in file names.
4. **Use .md extension**: All documentation files should use the Markdown (.md) file extension.

Examples of correct file names:
- `mobile-api.md`
- `system-architecture.md`
- `lti-integration-guide.md`

Examples of incorrect file names:
- `MobileAPI.md` (uses PascalCase)
- `mobile_api.md` (uses snake_case)
- `mobile api.md` (contains spaces)

## Document Structure

Each documentation file should follow this structure:

1. **Title**: Start with a top-level heading (`# Title`)
2. **Overview/Introduction**: Brief description of the topic
3. **Main Content**: Organized into logical sections with appropriate headings
4. **Related Resources** (optional): Links to related documentation
5. **Appendices** (optional): Additional information that doesn't fit in the main content

## Markdown Formatting

### Headings

Use ATX-style headings with a space after the hash marks:

```markdown
# Top-level heading (H1)
## Second-level heading (H2)
### Third-level heading (H3)
```

### Lists

For unordered lists, use hyphens with a space after the hyphen:

```markdown
- Item 1
- Item 2
- Item 3
```

For ordered lists, use numbers followed by a period and a space:

```markdown
1. First item
2. Second item
3. Third item
```

### Code Blocks

Use triple backticks with the language specified for syntax highlighting:

````markdown
```javascript
function example() {
  console.log("Hello, world!");
}
```
````

For inline code, use single backticks:

```markdown
Use the `console.log()` function to output messages.
```

### Links

Use reference-style links for better readability:

```markdown
[Link text][reference]

[reference]: https://example.com
```

Or inline links for simpler cases:

```markdown
[Link text](https://example.com)
```

### Images

Include images with descriptive alt text:

```markdown
![Alt text](path/to/image.png "Optional title")
```

### Tables

Format tables with pipes and hyphens:

```markdown
| Header 1 | Header 2 |
|----------|----------|
| Cell 1   | Cell 2   |
| Cell 3   | Cell 4   |
```

## Content Guidelines

### Language

- Use clear, concise language
- Write in the present tense
- Use active voice
- Address the reader directly using "you"
- Avoid jargon and technical terms without explanation

### API Documentation

API documentation should include:

1. **Endpoint URL**: The full URL path
2. **Method**: HTTP method (GET, POST, PUT, DELETE)
3. **Parameters**: Required and optional parameters
4. **Request Example**: Sample request with headers and body
5. **Response Example**: Sample response with status code
6. **Error Codes**: Possible error responses

Example:

```markdown
## Get User Profile

```
GET /api/users/:userId
```

Retrieves a user's profile information.

### Parameters

| Name    | Type   | Required | Description       |
|---------|--------|----------|-------------------|
| userId  | string | Yes      | The user's ID     |

### Response

```json
{
  "id": "user-123",
  "name": "John Doe",
  "email": "john@example.com"
}
```
```

### Code Examples

Code examples should:

1. Be concise and focused on the specific concept
2. Include comments for complex operations
3. Follow the project's coding standards
4. Be tested to ensure they work as documented

## Version Control

When updating documentation:

1. Make atomic changes (one topic per commit)
2. Write clear commit messages
3. Reference related issues or tickets
4. Update the table of contents or index files if necessary

## Review Process

All documentation should be reviewed for:

1. Technical accuracy
2. Adherence to these standards
3. Clarity and readability
4. Spelling and grammar

## Maintenance

Documentation should be reviewed and updated:

1. When related features are modified
2. At least once per major release
3. When errors or inconsistencies are identified

## Accessibility

Ensure documentation is accessible by:

1. Using descriptive link text (not "click here")
2. Providing alt text for all images
3. Using sufficient color contrast
4. Structuring content with proper headings

## Internationalization

For projects supporting multiple languages:

1. Keep sentences short and clear
2. Avoid idioms and cultural references
3. Use consistent terminology
4. Provide context for translators
