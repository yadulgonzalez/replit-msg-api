# Guía de Inicio Rápido

## 📦 Instalación

Las dependencias ya están instaladas. Si necesitas reinstalar:

```bash
npm install
```

## 🚀 Ejecución

### Modo Desarrollo
```bash
npm run start:dev
```

### Modo Producción
```bash
npm run build
npm start
```

## 🧪 Testing

```bash
# Ejecutar todos los tests (61 tests)
npm test

# Modo watch (desarrollo continuo)
npm run test:watch

# Con reporte de cobertura
npm run test:cov
```

## 🐰 Configurar RabbitMQ

El servicio necesita RabbitMQ para funcionar. La forma más rápida es con Docker:

```bash
docker run -d --name rabbitmq \
  -p 5672:5672 \
  -p 15672:15672 \
  rabbitmq:3-management
```

📖 Para más opciones, consulta: [SETUP_RABBITMQ.md](./SETUP_RABBITMQ.md)

## 📨 Enviar Logs de Prueba

```bash
npx ts-node examples/send-log-example.ts
```

## 🔧 Configuración

Crea un archivo `.env` (opcional):

```env
RABBITMQ_URL=amqp://guest:guest@localhost:5672
QUEUE_NAME=logs_queue
```

## 📊 Estructura del Proyecto

```
src/
├── domain/          # Lógica de negocio
├── application/     # Casos de uso
└── infrastructure/  # Implementaciones técnicas
```

📖 Para más detalles: [ARCHITECTURE.md](./ARCHITECTURE.md)

## 🎯 Formato de Mensaje

Envía mensajes a RabbitMQ con este formato:

```json
{
  "level": "INFO",
  "service": "mi-servicio",
  "message": "Descripción del log",
  "metadata": {
    "userId": "123",
    "action": "login"
  }
}
```

### Niveles de Log Válidos
- `DEBUG`
- `INFO`
- `WARN`
- `ERROR`
- `FATAL`

## 🔍 Verificar Estado

### Ver RabbitMQ Management UI
```
http://localhost:15672
Usuario: guest
Contraseña: guest
```

### Ver Logs del Microservicio
Revisa la consola donde ejecutaste `npm run start:dev`

## 📚 Documentación Completa

- [README.md](./README.md) - Documentación general
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Detalles de arquitectura DDD
- [SETUP_RABBITMQ.md](./SETUP_RABBITMQ.md) - Instalación de RabbitMQ
- [replit.md](./replit.md) - Historial y decisiones del proyecto

## ✅ Checklist de Inicio

1. ✅ Dependencias instaladas
2. ⬜ RabbitMQ ejecutándose
3. ⬜ Tests pasando (`npm test`)
4. ⬜ Servicio iniciado (`npm run start:dev`)
5. ⬜ Logs de prueba enviados

## 🆘 Problemas Comunes

### "Connection refused" al iniciar
**Solución**: RabbitMQ no está ejecutándose. Sigue la guía en [SETUP_RABBITMQ.md](./SETUP_RABBITMQ.md)

### Los mensajes no se procesan
**Solución**: Verifica que:
- RabbitMQ está ejecutándose
- El patrón del mensaje es `log.save`
- El formato del mensaje es válido

### Tests fallan
**Solución**: 
```bash
npm install
npm test
```

## 🔜 Próximos Pasos

1. Integrar con PostgreSQL (en lugar de in-memory)
2. Agregar API REST para consultar logs
3. Implementar Dead Letter Queue
4. Agregar métricas y monitoring

---

**¿Necesitas ayuda?** Consulta la documentación completa o revisa los ejemplos en `/examples`
