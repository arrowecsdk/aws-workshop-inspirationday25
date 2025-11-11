# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Purpose

This is an AWS Workshop for Inspiration Day 2024. The workshop teaches participants how to build a Node.js note-taking web application using AWS services including DynamoDB, Lambda, API Gateway, and App Runner.

## Workshop Structure

The workshop is organized into 5 labs that guide students through:
- **Lab 1**: Getting started with AWS Console and selecting the Stockholm region (eu-north-1)
- **Lab 2**: Creating DynamoDB table, IAM policies, and roles
- **Lab 3**: Lambda functions (incomplete in repository)
- **Lab 4**: API Gateway setup (incomplete in repository)
- **Lab 5**: App Runner deployment (incomplete in repository)

Each lab is documented in markdown files (lab1.md through lab5.md).

## Application Architecture

The noteapp is a simple CRUD application with the following architecture:

### Backend Stack
- **Express.js server** ([noteapp/server.js](noteapp/server.js)) - Exposes REST API endpoints
- **DynamoDB** - NoSQL database using table name `noteapp-table` with partition key `id` (String)
- **AWS Region** - Hardcoded to `eu-north-1` (Stockholm)

### API Endpoints
All endpoints are prefixed with `/api/notes`:
- `GET /api/notes` - Retrieve all notes (DynamoDB scan operation)
- `POST /api/notes` - Create new note with auto-generated timestamp ID
- `PUT /api/notes/:id` - Update existing note content
- `DELETE /api/notes/:id` - Delete note by ID

### Frontend
- Single-page application in [noteapp/public/index.html](noteapp/public/index.html)
- Uses Bootstrap 5.3.2 for styling
- Vanilla JavaScript for API interactions (no framework)
- Supports inline editing by clicking on note content

## AWS Configuration

### DynamoDB Table
- **Name**: `noteapp-table`
- **Partition Key**: `id` (String)
- **Capacity Mode**: On-Demand
- **Table Class**: DynamoDB Standard

### IAM Configuration
- **Policy Name**: `noteapp-table-Policy`
- **Required Actions**: `dynamodb:PutItem`, `GetItem`, `UpdateItem`, `DeleteItem`, `Scan`
- **Role Name**: `noteapp-ec2`
- **Trusted Entity**: EC2 service
- **Additional Policy**: `AmazonSSMManagedInstanceCore` (for Systems Manager access)

## Development Setup

### Running the Application Locally

No package.json exists, so dependencies must be installed manually:

```bash
cd noteapp
npm install express aws-sdk body-parser
node server.js
```

The server runs on port 3000 by default.

### AWS Credentials

The application uses the AWS SDK with default credential resolution. Ensure AWS credentials are configured via:
- Environment variables (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`)
- AWS credentials file (`~/.aws/credentials`)
- IAM role (when running on EC2)

## Workshop Administration

The [PREPARE_CLASS.md](PREPARE_CLASS.md) file contains a bash script for instructors to create multiple AWS Organization accounts and IAM Identity Center users for workshop participants. This script:
- Creates AWS accounts with email aliases
- Sets up users in the IAM Identity Center (SSO)
- Requires `IDENTITY_STORE_ID` from `aws sso-admin list-instances`

## Important Notes

- The region is hardcoded to `eu-north-1` throughout the workshop
- Labs 3-5 are placeholders with minimal content
- The application has no authentication or authorization mechanisms
- DynamoDB table ARN must be manually replaced in IAM policy JSON during lab setup
