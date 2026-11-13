import { createGrpcClient, grpcRequest } from '../utils/request.js';

/*
 * 使用示例（PowerShell）：
 * $env:GRPC_PROTO = '.\\proto\\helloworld.proto'
 * $env:GRPC_HOST = 'localhost:50051'
 * $env:GRPC_METHOD = 'helloworld.Greeter/SayHello'
 * $env:GRPC_REQUEST = '{"name":"k6"}'
 * k6 run scripts/testGrpcDemo.js
 *
 * 如 proto 还 import 了其他 proto，可额外设置：
 * $env:GRPC_IMPORT_PATHS = '.\\proto,.\\third_party'
 *
 * 这只是调用模板，需按实际 proto 中的 service、方法和消息字段替换环境变量。
 */
const protoFile = __ENV.GRPC_PROTO;
const importPaths = __ENV.GRPC_IMPORT_PATHS
    ? __ENV.GRPC_IMPORT_PATHS.split(',').map((path) => path.trim()).filter(Boolean)
    : [];
const client = protoFile ? createGrpcClient(protoFile, importPaths) : null;
const requestBody = JSON.parse(__ENV.GRPC_REQUEST || '{"name":"k6"}');

export const options = {
    vus: 1,
    iterations: 1,
};

export default function () {
    if (!client) {
        throw new Error('请设置 GRPC_PROTO，例如 .\\proto\\helloworld.proto');
    }

    const host = __ENV.GRPC_HOST || 'localhost:50051';
    const method = __ENV.GRPC_METHOD || 'helloworld.Greeter/SayHello';
    const plaintext = __ENV.GRPC_PLAINTEXT !== 'false';

    client.connect(host, {
        plaintext,
        timeout: __ENV.GRPC_TIMEOUT || '10s',
    });

    try {
        const response = grpcRequest(client, method, requestBody);
        console.log(`gRPC status: ${response.status}`);
        console.log(`gRPC message: ${JSON.stringify(response.message)}`);
    } finally {
        client.close();
    }
}
