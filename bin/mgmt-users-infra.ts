#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { CognitoStack } from '../lib/cognito-stack';
import { BackendStack } from '../lib/backend-stack';

const app = new cdk.App();

const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT || '970547341504',
  region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
};

const cognitoStack = new CognitoStack(app, 'CognitoStack', { env });

new BackendStack(app, 'BackendStack', {
  env,
  userPool: cognitoStack.userPool,
  userPoolClient: cognitoStack.userPoolClient,
});
