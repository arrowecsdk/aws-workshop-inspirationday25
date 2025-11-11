# Lab 4 - API Gateway

In this lab we will create an HTTP API in API Gateway to expose our Lambda functions as REST endpoints.

## Create HTTP API

Go to: __API Gateway__

Click: __Create API__

Find the __HTTP API__ section (not REST API or WebSocket API)

Click: __Build__

### Integrations

Click: __Add integration__

Integration type: __Lambda__

AWS Region: __eu-north-1__

Lambda function: __noteapp-get-notes__

Integration name: __noteapp-get-notes__ (auto-filled)

Click: __Add integration__ again

Integration type: __Lambda__

AWS Region: __eu-north-1__

Lambda function: __noteapp-create-note__

Integration name: __noteapp-create-note__ (auto-filled)

Click: __Add integration__ again

Integration type: __Lambda__

AWS Region: __eu-north-1__

Lambda function: __noteapp-update-note__

Integration name: __noteapp-update-note__ (auto-filled)

Click: __Add integration__ again

Integration type: __Lambda__

AWS Region: __eu-north-1__

Lambda function: __noteapp-delete-note__

Integration name: __noteapp-delete-note__ (auto-filled)

You should now have 4 integrations listed

API name: __noteapp-api__

Click: __Next__

## Configure Routes

Now we will configure the routes for our API

You should see 4 routes already created (these are defaults - we need to modify them)

### Route 1 - Get All Notes

Find the route with __Method: ANY__ and __Resource path: /noteapp-get-notes__

Click on it to edit

Change:
- Method: __GET__
- Resource path: __/notes__

Integration target: __noteapp-get-notes__ (should already be selected)

### Route 2 - Create Note

Find the route with __Method: ANY__ and __Resource path: /noteapp-create-note__

Click on it to edit

Change:
- Method: __POST__
- Resource path: __/notes__

Integration target: __noteapp-create-note__ (should already be selected)

### Route 3 - Update Note

Find the route with __Method: ANY__ and __Resource path: /noteapp-update-note__

Click on it to edit

Change:
- Method: __PUT__
- Resource path: __/notes/{id}__

Integration target: __noteapp-update-note__ (should already be selected)

### Route 4 - Delete Note

Find the route with __Method: ANY__ and __Resource path: /noteapp-delete-note__

Click on it to edit

Change:
- Method: __DELETE__
- Resource path: __/notes/{id}__

Integration target: __noteapp-delete-note__ (should already be selected)

Click: __Next__

## Configure Stages

Stage name: __$default__ (should be pre-filled)

Auto-deploy: __Enabled__ (should be checked)

Click: __Next__

## Review and Create

Review your settings:

- API name: noteapp-api
- 4 integrations with Lambda functions
- 4 routes:
  - GET /notes
  - POST /notes
  - PUT /notes/{id}
  - DELETE /notes/{id}

Click: __Create__

## Get API URL

After creation, you will see your API details

Find the __Invoke URL__ - it looks like:

```
https://xxxxxxxxxx.execute-api.eu-north-1.amazonaws.com
```

Copy this URL and save it in a notepad - you will need it for Lab 5

## Test the API

You can test your API using the __Test__ tab in API Gateway, or use curl:

```bash
# Get all notes
curl https://YOUR_API_URL/notes

# Create a note
curl -X POST https://YOUR_API_URL/notes \
  -H "Content-Type: application/json" \
  -d '{"content":"My first note"}'

# Update a note (replace NOTE_ID with actual ID)
curl -X PUT https://YOUR_API_URL/notes/NOTE_ID \
  -H "Content-Type: application/json" \
  -d '{"content":"Updated note"}'

# Delete a note (replace NOTE_ID with actual ID)
curl -X DELETE https://YOUR_API_URL/notes/NOTE_ID
```

## Enable CORS (if needed)

CORS is automatically handled by the Lambda functions through the headers we added.

If you need to configure CORS at the API Gateway level:

1. Go to your API in __API Gateway__
2. Click on __CORS__
3. Click __Configure__
4. Add allowed origins: __*__
5. Click __Save__

## Summary

You have now created an HTTP API with 4 routes:

- __GET /notes__ - Retrieve all notes
- __POST /notes__ - Create a new note
- __PUT /notes/{id}__ - Update a note
- __DELETE /notes/{id}__ - Delete a note

Your API is now ready to be used by a frontend application!

[Go to Lab 5](lab5.md)
