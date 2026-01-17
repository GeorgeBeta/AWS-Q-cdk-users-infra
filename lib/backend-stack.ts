import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

interface BackendStackProps extends cdk.StackProps {
  userPool: cognito.UserPool;
  userPoolClient: cognito.UserPoolClient;
}

export class BackendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: BackendStackProps) {
    super(scope, id, props);

    // Lambda function
    const usersLambda = new lambda.Function(this, 'UsrCognitoCdkBackendFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'usuarios.handler',
      code: lambda.Code.fromAsset('lambdas'),
      environment: {
        USER_POOL_ID: props.userPool.userPoolId,
        USER_POOL_CLIENT_ID: props.userPoolClient.userPoolClientId,
        ENVIRONMENT: process.env.ENVIRONMENT || 'dev',
      },
      timeout: cdk.Duration.seconds(30),
    });

    // IAM permissions for Lambda to access Cognito
    usersLambda.addToRolePolicy(new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: [
        'cognito-idp:AdminCreateUser',
        'cognito-idp:AdminDeleteUser',
        'cognito-idp:AdminUpdateUserAttributes',
        'cognito-idp:AdminGetUser',
        'cognito-idp:ListUsers',
        'cognito-idp:AdminSetUserPassword',
      ],
      resources: [props.userPool.userPoolArn],
    }));

    // API Gateway
    const api = new apigateway.RestApi(this, 'UsrCognitoCdkAPIGateway', {
      restApiName: 'Users Management API',
      description: 'API for managing users with Cognito',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'X-Amz-Date', 'Authorization', 'X-Api-Key'],
      },
      deployOptions: {
        stageName: 'prod',
      },
    });

    // API Gateway integration
    const lambdaIntegration = new apigateway.LambdaIntegration(usersLambda, {
      requestTemplates: { 'application/json': '{ "statusCode": "200" }' },
    });

    // API Routes
    const usuarios = api.root.addResource('usuarios');
    
    // POST /prod/usuarios - Create user
    usuarios.addMethod('POST', lambdaIntegration);
    
    // GET /prod/usuarios/{userId} - Get user
    const usuarioById = usuarios.addResource('{userId}');
    usuarioById.addMethod('GET', lambdaIntegration);
    
    // PATCH /prod/usuarios/{userId} - Update user
    usuarioById.addMethod('PATCH', lambdaIntegration);
    
    // DELETE /prod/usuarios/{userId} - Delete user
    usuarioById.addMethod('DELETE', lambdaIntegration);

    // Outputs
    new cdk.CfnOutput(this, 'ApiGatewayUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });

    new cdk.CfnOutput(this, 'LambdaFunctionName', {
      value: usersLambda.functionName,
      description: 'Lambda Function Name',
    });
  }
}