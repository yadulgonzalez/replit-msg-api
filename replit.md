# Log Microservice - NestJS DDD/TDD

## Descripción General

Microservicio de logging desarrollado con NestJS que implementa arquitectura Domain-Driven Design (DDD) y Test-Driven Development (TDD). El servicio consume mensajes de RabbitMQ de otros microservicios para almacenar logs de manera centralizada.

**Estado del Proyecto**: MVP Funcional
**Fecha de Última Actualización**: 23 de Octubre, 2025

## Arquitectura

### Estructura DDD (Domain-Driven Design)

El proyecto está organizado en tres capas principales:

#### 1. **Capa de Dominio** (`src/domain/`)
Contiene la lógica de negocio pura sin dependencias externas:
- **Entidad Log**: Representa un log con identificador único, timestamp, nivel, servicio y mensaje
- **Value Objects**:
  - `LogId`: Identificador inmutable generado con UUID
  - `LogLevel`: Nivel de log (DEBUG, INFO, WARN, ERROR, FATAL)
- **Interfaz de Repositorio**: Define el contrato para persistencia de logs

#### 2. **Capa de Aplicación** (`src/application/`)
Contiene casos de uso y orquestación de la lógica de negocio:
- **SaveLogUseCase**: Caso de uso para guardar logs
- **DTOs**: Validación de datos de entrada con class-validator

#### 3. **Capa de Infraestructura** (`src/infrastructure/`)
Implementaciones técnicas y detalles de framework:
- **InMemoryLogRepository**: Almacenamiento en memoria (MVP)
- **LogConsumer**: Consumer de RabbitMQ que procesa mensajes

### Diagrama de Flujo

```
RabbitMQ → LogConsumer → SaveLogUseCase → Log Entity → InMemoryRepository
```

## Test-Driven Development (TDD)

El proyecto fue desarrollado siguiendo TDD:
- **61 tests unitarios** con Jest
- Cobertura completa de:
  - Value Objects (LogId, LogLevel)
  - Entidad Log
  - Casos de uso (SaveLogUseCase)
  - Repositorios (InMemoryLogRepository)
  - Consumer de RabbitMQ (manejo de errores y acknowledgments)
  - DTOs y validaciones

### Ejecutar Tests
```bash
npm test              # Ejecutar todos los tests
npm run test:watch    # Modo watch
npm run test:cov      # Con cobertura
```

## Tecnologías

- **NestJS**: Framework de Node.js para microservicios
- **TypeScript**: Tipado estático
- **RabbitMQ**: Sistema de mensajería (amqplib)
- **Jest**: Framework de testing
- **class-validator**: Validación de DTOs

## Configuración

### Variables de Entorno
- `RABBITMQ_URL`: URL de conexión a RabbitMQ (default: `amqp://guest:guest@localhost:5672`)
- `QUEUE_NAME`: Nombre de la cola (default: `logs_queue`)

### Mensaje de Log Esperado

```json
{
  "level": "INFO",
  "service": "nombre-del-servicio",
  "message": "Mensaje descriptivo del log",
  "metadata": {
    "campo1": "valor1",
    "campo2": "valor2"
  }
}
```

## Decisiones Arquitectónicas

### 1. Value Objects Inmutables
Se utilizan Value Objects para `LogId` y `LogLevel` garantizando inmutabilidad y validación en el dominio.

### 2. Dependency Inversion
La capa de dominio define interfaces que son implementadas por la infraestructura, permitiendo fácil cambio de implementaciones.

### 3. Almacenamiento In-Memory (MVP)
Para el MVP se usa almacenamiento en memoria. En producción se debe cambiar a PostgreSQL.

### 4. Validación en Capas
- **Dominio**: Validación de reglas de negocio
- **Aplicación**: Validación de DTOs con decoradores

### 5. Acknowledgment Manual y Manejo de Errores
El consumer usa `noAck: false` para garantizar que los mensajes solo se eliminan tras procesamiento exitoso. Implementa lógica para diferenciar entre:
- **Errores no recuperables** (ValidationError, niveles de log inválidos): Se descartan (nack sin requeue)
- **Errores recuperables** (timeouts, fallos transitorios): Se reenvían a la cola (nack con requeue)

## Cambios Recientes

### 23 de Octubre, 2025
- ✅ Creada estructura DDD completa con separación de capas
- ✅ Implementadas entidades y value objects inmutables
- ✅ Configurado RabbitMQ consumer con retry logic
- ✅ Repositorio in-memory funcional
- ✅ 61 tests unitarios pasando (100% de cobertura en lógica de negocio)
- ✅ Validaciones completas de DTOs
- ✅ Manejo inteligente de errores recuperables vs no recuperables
- ✅ Workflow configurado y funcionando
- ✅ Documentación completa y ejemplos de uso

## Próximos Pasos

### Fase 2 - Base de Datos
- [ ] Integrar PostgreSQL con Replit Database
- [ ] Migración de esquema con ORM (TypeORM o Prisma)
- [ ] Actualizar repositorio a implementación con BD

### Fase 3 - API REST
- [ ] Endpoint GET para consultar logs
- [ ] Filtrado por servicio, nivel y fecha
- [ ] Paginación de resultados

### Fase 4 - DDD Avanzado
- [ ] Implementar Agregados
- [ ] Domain Events para notificaciones
- [ ] Event Sourcing opcional

### Fase 5 - Mejoras Operacionales
- [ ] Dead Letter Queue para mensajes fallidos
- [ ] Retry logic con backoff exponencial
- [ ] Métricas y monitoring
- [ ] Health checks

## Preferencias del Usuario

- Stack: NestJS con TypeScript
- Arquitectura: DDD (Domain-Driven Design)
- Enfoque: TDD (Test-Driven Development)
- Idioma: Español para documentación

## Notas Importantes

1. **RabbitMQ requerido**: El servicio necesita un servidor RabbitMQ funcionando. En desarrollo local, usar Docker:
   ```bash
   docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
   ```

2. **Almacenamiento temporal**: Los logs en memoria se pierden al reiniciar el servicio. Usar PostgreSQL en producción.

3. **Tests primero**: Al agregar nuevas features, escribir tests primero siguiendo TDD.

4. **Separación de capas**: Mantener estricta separación entre domain, application e infrastructure.
