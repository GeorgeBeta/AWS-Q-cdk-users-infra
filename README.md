# CDK Users Infrastructure

Infraestructura serverless para gestión de usuarios con AWS CDK, Cognito, Lambda y API Gateway.

## Arquitectura

- **AWS Cognito**: Gestión y almacenamiento de usuarios
- **AWS Lambda**: Lógica de negocio para CRUD de usuarios
- **AWS API Gateway**: Endpoints REST para la API

## Roles de Usuario

- **SuperAdmin**: Gestión completa de usuarios Admin y User
- **Admin**: Gestión de usuarios User
- **User**: Solo acceso a su propio perfil

## Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | /prod/usuarios | Crear usuario |
| GET | /prod/usuarios/{userId} | Obtener usuario |
| PATCH | /prod/usuarios/{userId} | Actualizar usuario |
| DELETE | /prod/usuarios/{userId} | Eliminar usuario |

## Instalación

```bash
npm install
```

## Despliegue

```bash
# Compilar TypeScript
npm run build

# Configurar perfil AWS
$env:AWS_PROFILE = "serverless_framework"

# Desplegar
cdk deploy --all
```

## Comandos Útiles

```bash
# Síntesis
cdk synth

# Ver diferencias
cdk diff

# Listar stacks
cdk list

# Destruir infraestructura
cdk destroy --all
```

## Variables de Entorno

- `CDK_DEFAULT_ACCOUNT`: 970547341504
- `CDK_DEFAULT_REGION`: us-east-1
- `ENVIRONMENT`: dev

## Usuario SuperAdmin Inicial

- **Username**: host
- **Password**: Carla470998
- **Email**: host@example.com

## Estructura del Proyecto

```
cdk-users-infra/
├── bin/
│   └── mgmt-users-infra.ts
├── lib/
│   ├── backend-stack.ts
│   └── cognito-stack.ts
└── lambdas/
    └── usuarios.js
```
