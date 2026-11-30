[English README](README.md)

# Simple Note App

## アプリケーションの概要

AWSのマネージドサービスを利用したシンプルなメモ帳アプリケーションです。ユーザー認証、メモの登録・参照・更新・削除機能を提供します。このリポジトリはインフラストラクチャをプロビジョニングするためのAWS CloudFormationテンプレートも含まれています。

本アプリケーションはAWSサービス間の連携を学習するためのサンプルアプリケーションです。より詳細な設計や実装手順は以下の記事で解説しています。

[AWSでつくるメモ帳アプリ ～ Amplify+AppSync+DynamoDB+Cognito](https://zenn.dev/akitk/books/simple-note-app)

### 使用技術

| 技術                | 用途                         |
| ------------------- | ---------------------------- |
| React / TypeScript  | フロントエンド               |
| Vite                | ビルド・開発サーバー         |
| Amazon Cognito      | ユーザー認証                 |
| AWS AppSync         | GraphQL API                  |
| Amazon DynamoDB     | メモデータの保存             |
| AWS CloudFormation  | AWSリソースの構築            |
| AWS Amplify Hosting | フロントエンドのホスティング |

## 前提事項

以下の環境を用意します。

- AWSアカウント
- AWS CLI
- Git
- Node.js
- npm

※AWSリソースは東京リージョン（ap-northeast-1）に構築する前提とします。他のリージョンに構築する場合はソースファイルを必要に応じて修正します。

## 手順

### 1. リポジトリをクローン

```
git clone https://github.com/akitkc/simple-note-app.git
cd simple-note-app
```

### 2. AWSリソースをデプロイ

CloudFormationを使用してAWSリソースを構築します。

```
aws cloudformation deploy `
  --template-file infrastructure/template.yaml `
  --stack-name simple-note-app `
  --capabilities CAPABILITY_IAM `
  --region ap-northeast-1
```

### 3. 環境変数ファイルを作成

CloudFormationで作成したリソースの情報を取得します。

```
aws cloudformation describe-stacks `
  --stack-name simple-note-app `
  --query "Stacks[0].Outputs" `
  --output table `
  --region ap-northeast-1
```

`.env.local`ファイルを作成し、UserPoolId、UserPoolClientId、GraphQLApiUrlの値をそれぞれ以下のとおり設定します。

```
VITE_USER_POOL_ID=...
VITE_USER_POOL_CLIENT_ID=...
VITE_GRAPHQL_API_URL=...
```

### 4. 依存パッケージのインストール

依存パッケージをインストールします。

```
npm ci
```

### 5. Amplify Hostingへのデプロイ

本番公開する場合は、以下のコマンドでビルドします。

```
npm run build
```

生成された `dist` フォルダの中身を全選択してZIPファイルに圧縮し、AWSマネジメントコンソールからAWS Amplify Hostingに手動デプロイします。
