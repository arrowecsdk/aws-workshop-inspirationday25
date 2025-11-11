# Lab 6 - Push to ECR and Deploy with App Runner

In this lab we will create an Amazon ECR repository, push our Docker image to it, and deploy the application using AWS App Runner.

## Create ECR Repository

Go to: __Amazon ECR__ (Elastic Container Registry)

In the left menu, ensure __Private repositories__ is selected

Click: __Create repository__

Repository name: __noteapp__

Image tag mutability: __Mutable__

Image scan settings: __Scan on push__ (optional)

Leave other settings as default

Click: __Create repository__

Click on the newly created __noteapp__ repository

Click: __View push commands__

Keep this window open - we'll use these commands in a moment

## Push Docker Image to ECR

Return to your SSH session on the EC2 instance from Lab 5

If you're not connected, reconnect:

```bash
ssh -i ~/Downloads/noteapp-key.pem ec2-user@YOUR_EC2_PUBLIC_IP
```

Make sure you're in the noteapp directory:

```bash
cd noteapp
```

### Authenticate Docker to ECR

Copy the first command from the "View push commands" window in the AWS Console.

It looks like this (replace YOUR_ACCOUNT_ID and YOUR_REGION):

```bash
aws ecr get-login-password --region eu-north-1 | docker login --username AWS --password-stdin YOUR_ACCOUNT_ID.dkr.ecr.eu-north-1.amazonaws.com
```

Run this command. You should see: __Login Succeeded__

### Tag the Docker Image

Copy the third command from the "View push commands" window.

It looks like this:

```bash
docker tag noteapp:latest YOUR_ACCOUNT_ID.dkr.ecr.eu-north-1.amazonaws.com/noteapp:latest
```

Run this command to tag your local image.

### Push the Image to ECR

Copy the fourth command from the "View push commands" window.

It looks like this:

```bash
docker push YOUR_ACCOUNT_ID.dkr.ecr.eu-north-1.amazonaws.com/noteapp:latest
```

Run this command. This will take a few minutes to upload the image.

### Verify the Image

Go back to the AWS Console

Refresh the ECR repository page

You should see an image with tag __latest__ and a size of approximately 100-150 MB

Copy the __Image URI__ - it looks like:

```
YOUR_ACCOUNT_ID.dkr.ecr.eu-north-1.amazonaws.com/noteapp:latest
```

Save this URI in your notepad - you'll need it for App Runner

## Create IAM Role for App Runner

Go to: __IAM__

In the left menu, click: __Roles__

Click: __Create role__

Trusted entity type: __AWS Service__

Use case:

- Service or use case: __App Runner__
- Select: __App Runner - Build and ECR access__

Click: __Next__

The policy __AWSAppRunnerServicePolicyForECRAccess__ should already be attached

Click: __Next__

Role name: __AppRunnerECRAccessRole__

Click: __Create role__

## Create App Runner Service

Go to: __App Runner__

Click: __Create service__

### Source and deployment

Repository type: __Container registry__

Provider: __Amazon ECR__

Container image URI: Click __Browse__

Select your repository: __noteapp__

Select Image tag: __latest__

Click: __Continue__

Deployment settings:

- Deployment trigger: __Manual__
- ECR access role: __AppRunnerECRAccessRole__

Click: __Next__

### Configure service

Service name: __noteapp-service__

Virtual CPU: __1 vCPU__

Virtual memory: __2 GB__

Port: __3000__

### Environment variables

Click: __Add environment variable__

Key: __API_GATEWAY_URL__

Value: Paste your API Gateway Invoke URL from Lab 4 (e.g., `https://abc123xyz.execute-api.eu-north-1.amazonaws.com`)

Make sure to include the full URL without `/notes` at the end

Click: __Next__

### Configure health check (optional)

Health check protocol: __HTTP__

Health check path: __/__

Interval: __20__ seconds

Timeout: __5__ seconds

Healthy threshold: __1__

Unhealthy threshold: __5__

Click: __Next__

### Security (optional)

You can configure custom domain and auto-scaling here, but we'll skip for this workshop.

Click: __Next__

### Review and create

Review your settings:

- Source: ECR repository (noteapp:latest)
- Service name: noteapp-service
- CPU/Memory: 1 vCPU / 2 GB
- Port: 3000
- Environment variable: API_GATEWAY_URL set

Click: __Create & deploy__

Wait for the service to deploy. This will take 3-5 minutes.

Status will change from:
- __Operation in progress__ → __Running__

## Access Your Application

Once the service status is __Running__:

Find the __Default domain__ - it looks like:

```
https://xxxxxxxxxx.eu-north-1.awsapprunner.com
```

Click on the URL or copy it to your browser

You should see your Note App!

## Test Your Application

1. The page should load with the title "Simple Note App"
2. Try adding a note in the text box and click "Add Note"
3. The note should appear in the list below
4. Click on a note to edit it inline
5. Click the "Delete" button to remove a note

All CRUD operations should work through your Lambda functions and DynamoDB!

## View Logs

In the App Runner console:

Click on your service: __noteapp-service__

Click on the __Logs__ tab

Click: __Application logs__

You can see the logs from your Node.js application here

## Update Your Application (optional)

If you need to make changes to your application:

1. Update your code on the EC2 instance
2. Rebuild the Docker image: `docker build -t noteapp:latest .`
3. Tag the image: `docker tag noteapp:latest YOUR_ACCOUNT_ID.dkr.ecr.eu-north-1.amazonaws.com/noteapp:latest`
4. Push to ECR: `docker push YOUR_ACCOUNT_ID.dkr.ecr.eu-north-1.amazonaws.com/noteapp:latest`
5. In App Runner, go to your service
6. Click: __Deploy__ → __Deploy latest image__
7. Wait for the deployment to complete

## Clean Up (optional)

To avoid charges after the workshop:

### Delete App Runner Service

1. Go to __App Runner__
2. Select your service: __noteapp-service__
3. Click: __Actions__ → __Delete__
4. Type: __delete__
5. Click: __Delete__

### Delete ECR Repository

1. Go to __Amazon ECR__
2. Select: __noteapp__ repository
3. Click: __Delete__
4. Type: __delete__
5. Click: __Delete__

### Delete EC2 Instance

1. Go to __EC2__
2. Select: __noteapp-builder__ instance
3. Click: __Instance state__ → __Terminate instance__
4. Click: __Terminate__

### Delete Lambda Functions

1. Go to __Lambda__
2. Delete each function: noteapp-get-notes, noteapp-create-note, noteapp-update-note, noteapp-delete-note

### Delete API Gateway

1. Go to __API Gateway__
2. Select: __noteapp-api__
3. Click: __Actions__ → __Delete__
4. Type the API name to confirm
5. Click: __Delete__

### Delete DynamoDB Table

1. Go to __DynamoDB__
2. Select: __noteapp-table__
3. Click: __Delete__
4. Type: __delete__
5. Click: __Delete__

### Delete IAM Resources

1. Go to __IAM__ → __Roles__
2. Delete: __noteapp-lambda-role__, __AppRunnerECRAccessRole__
3. Go to __Policies__
4. Delete: __noteapp-table-Policy__

### Delete VPC (if created)

1. Go to __VPC__
2. Select: __noteapp-vpc__
3. Click: __Actions__ → __Delete VPC__
4. Type: __delete__
5. Click: __Delete__

## Summary

Congratulations! You have successfully:

1. Created an ECR repository
2. Pushed a Docker image to ECR from an EC2 instance
3. Created an IAM role for App Runner to access ECR
4. Deployed a containerized application using AWS App Runner
5. Configured environment variables in App Runner
6. Connected your frontend to the Lambda/API Gateway backend

Your application is now running on a fully managed, auto-scaling platform!

**Architecture Summary:**

- **Frontend**: React-like SPA served by Express (App Runner)
- **API Layer**: API Gateway HTTP API
- **Compute**: Lambda Functions (Python 3.12)
- **Database**: DynamoDB (serverless NoSQL)
- **Container**: Docker image in ECR
- **Hosting**: AWS App Runner (managed containers)

You have successfully built a modern serverless application on AWS!
