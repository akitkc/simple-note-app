[日本語版 README](README.ja.md)

# Simple Note App

## Overview

A simple note-taking application built with AWS managed services. It provides user authentication and features to create, view, update, and delete notes. This repository also includes AWS CloudFormation templates for provisioning the infrastructure.

This application is a sample project designed to help you learn how AWS services work together. For more detailed design information and implementation instructions, see the following article.

[AWS Note-Taking App with Amplify, AppSync, DynamoDB, and Cognito](https://zenn.dev/akitkc/books/simple-note-app)

### Technologies Used

| Technology | Purpose |
| --- | --- |
| React / TypeScript | Frontend |
| Vite | Build tool and development server |
| Amazon Cognito | User authentication |
| AWS AppSync | GraphQL API |
| Amazon DynamoDB | Note data storage |
| AWS CloudFormation | AWS resource management |
| AWS Amplify Hosting | Frontend hosting |

## Prerequisites

Make sure you have the following:

- An AWS account
- AWS CLI
- Git
- Node.js
- npm

*The CloudFormation template is configured for the Asia Pacific (Tokyo) Region. If you want to deploy the resources in another region, modify the source files as needed.*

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

### 3. Create the Environment Variables File

Retrieve the resource information created by CloudFormation.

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

Select all files in the generated `dist` folder and package them into a ZIP file. Then, manually deploy the ZIP file to AWS Amplify Hosting through the AWS Management Console.
