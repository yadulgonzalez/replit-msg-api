# Log Microservice - NestJS con DDD y TDD

Microservicio de logging construido con NestJS que implementa arquitectura Domain-Driven Design (DDD) y Test-Driven Development (TDD). Consume mensajes de RabbitMQ de otros microservicios para almacenar logs.

## Arquitectura

El proyecto sigue los principios de DDD con una estructura de capas clara:

```
src/
├── domain/              # Capa de Dominio (Lógica de negocio pura)
│   └── logs/
│       ├── log.entity.ts           # Entidad Log
│       ├── log-id.value-object.ts  # Value Object para ID
│       ├── log-level.value-object.ts # Value Object para nivel
│       └── log.repository.interface.ts # Interfaz del repositorio
│
├── application/         # Capa de Aplicación (Casos de uso)
│   └── logs/
│       ├── dto/
│       │   └── create-log.dto.ts   # DTO para validación
│       └── use-cases/
│           └── save-log.use-case.ts # Caso de uso: guardar log
│
└── infrastructure/      # Capa de Infraestructura (Detalles técnicos)
    └── logs/
        ├── repositories/
        │   └── in-memory-log.repository.ts # Implementación en memoria
        └── rabbitmq/
            └── log.consumer.ts     # Consumer de RabbitMQ
```

## Características

- ✅ **DDD**: Separación clara de capas (Domain, Application, Infrastructure)
- ✅ **TDD**: 39 tests unitarios con 100% de cobertura en lógica de negocio
- ✅ **Value Objects**: LogId y LogLevel inmutables
- ✅ **Repository Pattern**: Abstracción de persistencia
- ✅ **RabbitMQ Consumer**: Consumidor de mensajes asíncrono
- ✅ **Validación**: DTOs con class-validator
- ✅ **TypeScript**: Tipado fuerte en todo el proyecto

## Requisitos

- Node.js 20+
- RabbitMQ (local o remoto)

## Instalación

```bash
npm install
```

## Configuración

Crea un archivo `.env` basado en `.env.example`:

```env
RABBITMQ_URL=amqp://guest:guest@localhost:5672
QUEUE_NAME=logs_queue
```

## Ejecución

### Desarrollo
```bash
npm run start:dev
```

### Producción
```bash
npm run build
npm start
```

## Testing

```bash
# Ejecutar todos los tests
npm test

# Modo watch
npm run test:watch

# Con cobertura
npm run test:cov
```

## Uso

### Enviar logs desde otro microservicio

El microservicio escucha mensajes en RabbitMQ con el patrón `log.save`. Ejemplo de mensaje:

```json
{
  "level": "INFO",
  "service": "auth-service",
  "message": "Usuario autenticado correctamente",
  "metadata": {
    "userId": "12345",
    "ip": "192.168.1.1"
  }
}
```

### Niveles de log soportados

- `DEBUG`: Información de depuración
- `INFO`: Información general
- `WARN`: Advertencias
- `ERROR`: Errores
- `FATAL`: Errores críticos

### Ejemplo con NestJS Client

```typescript
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';

const client: ClientProxy = ClientProxyFactory.create({
  transport: Transport.RMQ,
  options: {
    urls: ['amqp://guest:guest@localhost:5672'],
    queue: 'logs_queue',
  },
});

// Enviar log
client.emit('log.save', {
  level: 'ERROR',
  service: 'payment-service',
  message: 'Pago rechazado',
  metadata: { orderId: '789', amount: 150.00 }
});
```

## Próximas Mejoras

- [ ] Integración con PostgreSQL para persistencia real
- [ ] API REST para consultar logs almacenados
- [ ] Agregados y Eventos de Dominio (DDD avanzado)
- [ ] Dead Letter Queue para mensajes fallidos
- [ ] Sistema de búsqueda y filtrado de logs
- [ ] Métricas y monitoring

## Estructura de Tests

Los tests cubren todas las capas:

- **Domain Tests**: Value Objects y Entidades
- **Application Tests**: Casos de uso
- **Infrastructure Tests**: Repositorios

Todos los tests siguen principios de TDD y están ubicados junto a sus archivos de implementación (`.spec.ts`).
