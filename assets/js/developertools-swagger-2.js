document.addEventListener('DOMContentLoaded', function () {
            const input      = document.getElementById('spec-input');
            const status     = document.getElementById('status');
            const formatBtn  = document.getElementById('format-btn');
            const sampleBtn  = document.getElementById('sample-btn');
            const uploadBtn  = document.getElementById('upload-btn');
            const downloadBtn= document.getElementById('download-btn');
            const copyBtn    = document.getElementById('copy-btn');
            const clearBtn   = document.getElementById('clear-btn');
            const fileInput  = document.getElementById('file-input');

            const SAMPLE = `openapi: 3.0.0
info:
  title: Sample User Management API
  version: 1.0.0
  description: >-
    A sample OpenAPI definition demonstrating GET, POST, PUT and DELETE.
    Replace it with your own spec.
servers:
  - url: https://api.example.com/v2
    description: Production
tags:
  - name: Users
    description: Create, read, update and delete user records
paths:
  /users:
    get:
      tags: [Users]
      summary: List users
      description: Retrieve a paginated list of users.
      parameters:
        - name: limit
          in: query
          description: Maximum number of results to return.
          required: false
          schema:
            type: integer
            default: 20
      responses:
        '200':
          description: A list of users
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/User'
    post:
      tags: [Users]
      summary: Create a user
      description: Create a new user record.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UserInput'
      responses:
        '201':
          description: User created
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '400':
          description: Invalid input
  /users/{userId}:
    get:
      tags: [Users]
      summary: Retrieve a user
      description: Get a single user by their identifier.
      parameters:
        - name: userId
          in: path
          description: Unique identifier of the user.
          required: true
          schema:
            type: string
      responses:
        '200':
          description: OK
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '404':
          description: User not found
    put:
      tags: [Users]
      summary: Update a user
      description: Replace an existing user with new values.
      parameters:
        - name: userId
          in: path
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UserInput'
      responses:
        '200':
          description: User updated
        '404':
          description: User not found
    delete:
      tags: [Users]
      summary: Delete a user
      description: Permanently remove a user.
      parameters:
        - name: userId
          in: path
          required: true
          schema:
            type: string
      responses:
        '204':
          description: User deleted
        '404':
          description: User not found
components:
  schemas:
    User:
      type: object
      properties:
        id:
          type: string
          example: USR-00123
        name:
          type: string
          example: Priya Sharma
        email:
          type: string
          format: email
          example: priya.sharma@example.com
        role:
          type: string
          enum: [admin, member, viewer]
          example: member
        active:
          type: boolean
          example: true
    UserInput:
      type: object
      required: [name, email]
      properties:
        name:
          type: string
          example: Priya Sharma
        email:
          type: string
          format: email
          example: priya.sharma@example.com
        role:
          type: string
          enum: [admin, member, viewer]
          example: member
`;

            let ui = null;

            function setStatus(ok, msg) {
                status.className = 'status-bar ' + (ok ? 'status-ok' : 'status-err');
                status.innerHTML = '<i class="fas fa-' + (ok ? 'check-circle' : 'exclamation-triangle') + '"></i> ' + safeText(msg);
            }

            function parseSpec(text) { return jsyaml.load(text); }

            function render() {
                const text = input.value.trim();
                if (!text) {
                    setStatus(true, 'Editor is empty');
                    document.getElementById('swagger-ui').innerHTML = '';
                    return;
                }
                let spec;
                try {
                    spec = parseSpec(text);
                } catch (e) {
                    setStatus(false, 'Parse error: ' + (e.reason || e.message));
                    return;
                }
                if (!spec || typeof spec !== 'object') {
                    setStatus(false, 'Spec must be a YAML/JSON object');
                    return;
                }
                try {
                    ui = SwaggerUIBundle({
                        dom_id: '#swagger-ui',
                        spec: spec,
                        presets: [SwaggerUIBundle.presets.apis],
                        docExpansion: 'list',
                        defaultModelsExpandDepth: 1,
                        tryItOutEnabled: false,
                        // Client edition: never send requests from the docs view
                        supportedSubmitMethods: [],
                        validatorUrl: null
                    });
                    const version = spec.openapi ? ('OpenAPI ' + spec.openapi)
                                  : spec.swagger ? ('Swagger ' + spec.swagger)
                                  : 'Valid document';
                    setStatus(true, version + ' — rendered');
                } catch (e) {
                    setStatus(false, 'Render error: ' + e.message);
                }
            }

            let timer = null;
            input.addEventListener('input', function () {
                clearTimeout(timer);
                timer = setTimeout(render, 400);
            });

            formatBtn.addEventListener('click', function () {
                const text = input.value.trim();
                if (!text) return;
                try {
                    const obj = parseSpec(text);
                    input.value = jsyaml.dump(obj, { indent: 2, lineWidth: 100, noRefs: true });
                    render();
                } catch (e) {
                    setStatus(false, 'Cannot format: ' + (e.reason || e.message));
                }
            });

            sampleBtn.addEventListener('click', function () { input.value = SAMPLE; render(); });

            uploadBtn.addEventListener('click', function () { fileInput.click(); });
            fileInput.addEventListener('change', function (e) {
                const file = e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = function (ev) { input.value = ev.target.result; render(); };
                reader.readAsText(file);
                fileInput.value = '';
            });

            downloadBtn.addEventListener('click', function () {
                const text = input.value;
                if (!text.trim()) return;
                let ext = 'yaml';
                try { JSON.parse(text); ext = 'json'; } catch (_) {}
                const blob = new Blob([text], { type: 'text/plain' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'openapi.' + ext;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(a.href);
            });

            copyBtn.addEventListener('click', function () {
                navigator.clipboard.writeText(input.value).then(function () {
                    const original = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
                    setTimeout(function () { copyBtn.innerHTML = original; }, 1500);
                });
            });

            clearBtn.addEventListener('click', function () {
                input.value = '';
                document.getElementById('swagger-ui').innerHTML = '';
                setStatus(true, 'Cleared');
            });

            input.value = SAMPLE;
            render();
        });
