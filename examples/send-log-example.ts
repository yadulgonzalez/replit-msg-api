import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';

async function sendLogExample() {
  const client: ClientProxy = ClientProxyFactory.create({
    transport: Transport.RMQ,
    options: {
      urls: ['amqp://guest:guest@localhost:5672'],
      queue: 'logs_queue',
      queueOptions: {
        durable: true,
      },
    },
  });

  await client.connect();

  console.log('Enviando log INFO...');
  client.emit('log.save', {
    level: 'INFO',
    service: 'auth-service',
    message: 'Usuario autenticado correctamente',
    metadata: {
      userId: '12345',
      username: 'john.doe',
      ip: '192.168.1.100',
    },
  });

  console.log('Enviando log ERROR...');
  client.emit('log.save', {
    level: 'ERROR',
    service: 'payment-service',
    message: 'Pago rechazado por tarjeta inválida',
    metadata: {
      orderId: '789',
      amount: 150.50,
      currency: 'USD',
    },
  });

  console.log('Enviando log WARN...');
  client.emit('log.save', {
    level: 'WARN',
    service: 'api-gateway',
    message: 'Rate limit casi alcanzado',
    metadata: {
      remainingRequests: 5,
      resetTime: new Date().toISOString(),
    },
  });

  setTimeout(() => {
    client.close();
    console.log('Ejemplo completado. Logs enviados a RabbitMQ.');
  }, 1000);
}

sendLogExample().catch(console.error);
