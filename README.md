# Simple Note App

## Overview

A simple note-taking application built using AWS managed services. It provides user authentication and features for creating, viewing, updating, and deleting notes. This repository includes the infrastructure implementation using AWS CloudFormation.

### Technologies Used

| Technology | Purpose |
| --- | --- |
| React / TypeScript | Frontend |
| Vite | Build tool and development server |
| Amazon Cognito | User authentication |
| AWS AppSync | GraphQL API |
| Amazon DynamoDB | Note data storage |
| AWS CloudFormation | AWS resource provisioning |
| AWS Amplify Hosting | Frontend hosting |

## Prerequisites

Prepare the following:

- An AWS account
- AWS CLI
- Git
- Node.js
- npm

*The AWS resources are configured to be deployed in the Tokyo Region (`ap-northeast-1`). If you want to deploy them in another region, modify the source files as needed.*

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/akitkc/simple-note-app.git
cd simple-note-app
```

### 2. Deploy AWS Resources

Use CloudFormation to provision the AWS resources.

```powershell
aws cloudformation deploy `
  --template-file infrastructure/template.yaml `
  --stack-name simple-note-app `
  --capabilities CAPABILITY_IAM `
  --region ap-northeast-1
```

### 3. Create the Environment Variable File

Retrieve the information for the resources created by CloudFormation.

```powershell
aws cloudformation describe-stacks `
  --stack-name simple-note-app `
  --query "Stacks[0].Outputs" `
  --output table `
  --region ap-northeast-1
```

Create a `.env.local` file and set the values of `UserPoolId`, `UserPoolClientId`, and `GraphQLApiUrl` as follows:

```dotenv
VITE_USER_POOL_ID=...
VITE_USER_POOL_CLIENT_ID=...
VITE_GRAPHQL_API_URL=...
```

### 4. Install Dependencies

Install the required packages.

```bash
npm ci
```

### 5. Deploy to Amplify Hosting

To publish the application, build it using the following command:

```bash
npm run build
```

Select all files inside the generated `dist` folder and compress them into a ZIP file. Then, manually deploy the ZIP file to AWS Amplify Hosting through the AWS Management Console.
