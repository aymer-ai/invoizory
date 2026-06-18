# Sync Postman Collection Skill

**Description:** This skill automates syncing the local Express backend endpoints to the Postman Cloud workspace (Invoizory) using the `postman-mcp-server`. 

## Instructions for the AI:

Whenever the user asks you to "execute the Postman sync skill", follow these precise steps:

1. **Scan Backend Routes & Schemas:**
   - Use `grep_search` to find all route definitions (e.g., `\.get\(`, `\.post\(`, `\.patch\(`, `\.delete\(`) in `c:\Users\Lapnotek\Invoizory\backend\src`.
   - Read the corresponding Zod schemas (e.g., `*.schema.ts`) to understand the required request body, query parameters, and responses.

2. **Format Category-Wise Requests:**
   - Structure the endpoints into logical categories/folders (e.g., Auth, Users, Invoices, Contact Support) based on their modules.
   - For endpoints requiring a body, construct a sample JSON payload matching the Zod schema.
   - Ensure the request URLs use the environment variable `{{baseUrl}}` (e.g., `{{baseUrl}}/api/v1/auth/login`).

3. **Update the Postman Collection via MCP:**
   - Connect to the `postman-mcp-server`.
   - Call the `getWorkspaces` tool to locate the "Invoizory" workspace ID.
   - Call the `getCollections` tool to see if the "Invoizory API" collection already exists.
   - Compile your structured items into the Postman v2.1.0 Collection format.
   - Use the `putCollection` (or `updateCollection` / `createCollection`) tool from the `postman-mcp-server` to update the collection structure on the cloud. Ensure to overwrite or clean up old endpoints that no longer exist locally.

4. **Verify Environment Configuration:**
   - Confirm that the `baseUrl` in the Postman environment points to the current active port in `backend/.env` (typically `http://localhost:5001`).

5. **Final Verification:**
   - Provide a summary to the user outlining the endpoints that were created, updated, or deleted.
   - Wait for the user to manually verify the changes in their Postman application before closing the task.

6. **Update API Documentation:**
   - Always update the `c:\Users\Lapnotek\Invoizory\api_documentation.md` file whenever routes are added, changed, or deleted, explaining status codes, payloads, scenarios, and potential errors.

