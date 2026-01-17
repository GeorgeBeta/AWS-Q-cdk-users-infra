const AWS = require('aws-sdk');
const cognito = new AWS.CognitoIdentityServiceProvider();

const USER_POOL_ID = process.env.USER_POOL_ID;

exports.handler = async (event) => {
    console.log('Event:', JSON.stringify(event, null, 2));
    
    const { httpMethod, pathParameters, body } = event;
    const userId = pathParameters?.userId;
    
    try {
        switch (httpMethod) {
            case 'POST':
                return await createUser(JSON.parse(body));
            case 'GET':
                return await getUser(userId);
            case 'PATCH':
                return await updateUser(userId, JSON.parse(body));
            case 'DELETE':
                return await deleteUser(userId);
            default:
                return {
                    statusCode: 405,
                    headers: {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*',
                    },
                    body: JSON.stringify({ message: 'Method not allowed' }),
                };
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({ 
                message: 'Internal server error',
                error: error.message 
            }),
        };
    }
};

async function createUser(userData) {
    const { Nombre, Email, Rol, Phone } = userData;
    
    if (!Nombre || !Email || !Rol) {
        return {
            statusCode: 400,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({ message: 'Nombre, Email y Rol son requeridos' }),
        };
    }

    if (!['SuperAdmin', 'Admin', 'User'].includes(Rol)) {
        return {
            statusCode: 400,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({ message: 'Rol debe ser SuperAdmin, Admin o User' }),
        };
    }

    const params = {
        UserPoolId: USER_POOL_ID,
        Username: Email,
        UserAttributes: [
            { Name: 'email', Value: Email },
            { Name: 'given_name', Value: Nombre },
            { Name: 'custom:role', Value: Rol },
            { Name: 'email_verified', Value: 'true' },
        ],
        MessageAction: 'SUPPRESS',
        TemporaryPassword: generateTemporaryPassword(),
    };

    if (Phone) {
        params.UserAttributes.push({ Name: 'phone_number', Value: Phone });
    }

    const result = await cognito.adminCreateUser(params).promise();
    
    return {
        statusCode: 201,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
            message: 'Usuario creado exitosamente',
            userId: result.User.Username,
            user: {
                Username: result.User.Username,
                Attributes: result.User.Attributes,
                UserStatus: result.User.UserStatus,
            },
        }),
    };
}

async function getUser(userId) {
    if (!userId) {
        return {
            statusCode: 400,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({ message: 'UserId es requerido' }),
        };
    }

    const params = {
        UserPoolId: USER_POOL_ID,
        Username: userId,
    };

    const result = await cognito.adminGetUser(params).promise();
    
    const userAttributes = {};
    result.UserAttributes.forEach(attr => {
        userAttributes[attr.Name] = attr.Value;
    });

    return {
        statusCode: 200,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
            userId: result.Username,
            userStatus: result.UserStatus,
            attributes: userAttributes,
        }),
    };
}

async function updateUser(userId, updateData) {
    if (!userId) {
        return {
            statusCode: 400,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({ message: 'UserId es requerido' }),
        };
    }

    const userAttributes = [];
    
    if (updateData.Nombre) {
        userAttributes.push({ Name: 'given_name', Value: updateData.Nombre });
    }
    
    if (updateData.Email) {
        userAttributes.push({ Name: 'email', Value: updateData.Email });
    }
    
    if (updateData.Phone) {
        userAttributes.push({ Name: 'phone_number', Value: updateData.Phone });
    }
    
    if (updateData.Rol && ['SuperAdmin', 'Admin', 'User'].includes(updateData.Rol)) {
        userAttributes.push({ Name: 'custom:role', Value: updateData.Rol });
    }

    if (userAttributes.length === 0) {
        return {
            statusCode: 400,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({ message: 'No hay datos válidos para actualizar' }),
        };
    }

    const params = {
        UserPoolId: USER_POOL_ID,
        Username: userId,
        UserAttributes: userAttributes,
    };

    await cognito.adminUpdateUserAttributes(params).promise();

    return {
        statusCode: 200,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
            message: 'Usuario actualizado exitosamente',
            userId: userId,
        }),
    };
}

async function deleteUser(userId) {
    if (!userId) {
        return {
            statusCode: 400,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({ message: 'UserId es requerido' }),
        };
    }

    const params = {
        UserPoolId: USER_POOL_ID,
        Username: userId,
    };

    await cognito.adminDeleteUser(params).promise();

    return {
        statusCode: 200,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
            message: 'Usuario eliminado exitosamente',
            userId: userId,
        }),
    };
}

function generateTemporaryPassword() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 12; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password + '!';
}